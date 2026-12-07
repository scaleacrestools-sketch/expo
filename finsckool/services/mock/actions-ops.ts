'use client';
// Demo data service actions for the security, CRM, tagging and automation screens.
// Each function stands in for a production API call (see docs/API.md).
import type { AutomationRule, NotificationLog, NotificationTemplate, Severity, Tag } from '@/types';
import { CRM_STAGES } from '@/config/app';
import { DERIVED_TAGS } from '@/features/crm/tags';
import { baseVars, render } from '@/features/automation/engine';
import { uid } from '@/lib/utils';
import { getDB, mutate } from './store';
import { audit, moveStage, type Actor } from './actions';
import { refreshStudent } from './lifecycle';

const nowIso = () => new Date().toISOString();

// ---------------------------------------------------------------- security
/** Closes an appeal with a written resolution without changing the review decision. */
export function resolveAppeal(reviewId: string, resolution: string, actor: Actor) {
  mutate((d) => {
    const r = d.reviews.find((x) => x.id === reviewId); if (!r?.appeal) return;
    r.appeal.status = 'RESOLVED'; r.appeal.resolution = resolution;
    audit(d, actor, 'APPEAL_RESOLVED', 'security_reviews', r.id, resolution);
  });
}

/** Routes a submitted attempt to a human reviewer. It never changes the score or fails the candidate. */
export function requestManualReview(attemptId: string, actor: Actor): { ok: boolean; reason?: string } {
  let out: { ok: boolean; reason?: string } = { ok: false, reason: 'Attempt not found' };
  mutate((d) => {
    const a = d.attempts.find((x) => x.id === attemptId); if (!a) return;
    if (a.status !== 'SUBMITTED') { out = { ok: false, reason: 'Only submitted attempts can be sent for review.' }; return; }
    if (d.reviews.some((r) => r.attemptId === attemptId && r.status === 'PENDING')) { out = { ok: false, reason: 'A review is already open for this attempt.' }; return; }
    const s = d.students.find((x) => x.id === a.studentId); if (!s) return;
    d.reviews.unshift({ id: uid('rev'), attemptId, studentId: s.id, status: 'PENDING', openedAt: nowIso() });
    s.securityStatus = 'UNDER_REVIEW'; s.lastActivityAt = nowIso();
    audit(d, actor, 'MANUAL_REVIEW_REQUESTED', 'security_reviews', attemptId);
    refreshStudent(d, s.id, actor.name, 'Manual security review requested');
    out = { ok: true };
  });
  return out;
}

/** Asks for a second reviewer. The review stays pending and the report stays on hold. */
export function requestAdditionalReview(reviewId: string, note: string, actor: Actor) {
  mutate((d) => {
    const r = d.reviews.find((x) => x.id === reviewId); if (!r || r.status !== 'PENDING') return;
    r.escalation = { at: nowIso(), by: actor.name, note };
    audit(d, actor, 'ADDITIONAL_REVIEW_REQUESTED', 'security_reviews', r.id, note);
  });
}

export function setEventSeverity(type: string, severity: Severity, actor: Actor) {
  mutate((d) => { d.settings.proctoring.severity[type] = severity; audit(d, actor, 'PROCTORING_SEVERITY_CHANGED', 'proctoring_settings', type, severity); });
}
export function setProctoringThresholds(patch: { warnAfter?: number; flagAfter?: number }, actor: Actor) {
  mutate((d) => { Object.assign(d.settings.proctoring, patch); audit(d, actor, 'PROCTORING_THRESHOLDS_CHANGED', 'proctoring_settings', undefined, JSON.stringify(patch)); });
}

// ---------------------------------------------------------------- follow-ups and counsellors
export function addFollowUp(studentId: string, counsellorId: string, dueAt: string, note: string, actor: Actor) {
  mutate((d) => {
    const s = d.students.find((x) => x.id === studentId); if (!s) return;
    d.followUps.unshift({ id: uid('fu'), studentId, counsellorId, dueAt, note, done: false });
    if (!s.counsellorId) s.counsellorId = counsellorId;
    s.lastActivityAt = nowIso();
    audit(d, actor, 'FOLLOW_UP_SCHEDULED', 'crm_follow_ups', studentId, note);
  });
}
export function setFollowUpDone(id: string, done: boolean, actor: Actor) {
  mutate((d) => { const f = d.followUps.find((x) => x.id === id); if (!f) return; f.done = done; audit(d, actor, done ? 'FOLLOW_UP_COMPLETED' : 'FOLLOW_UP_REOPENED', 'crm_follow_ups', id); });
}
export function rescheduleFollowUp(id: string, dueAt: string, actor: Actor) {
  mutate((d) => { const f = d.followUps.find((x) => x.id === id); if (!f) return; f.dueAt = dueAt; f.done = false; audit(d, actor, 'FOLLOW_UP_RESCHEDULED', 'crm_follow_ups', id, dueAt); });
}
export function addCounsellor(name: string, email: string, actor: Actor) {
  mutate((d) => { const id = uid('c'); d.counsellors.push({ id, name, email, active: true }); audit(d, actor, 'COUNSELLOR_ADDED', 'counsellors', id, name); });
}
export function setCounsellorActive(id: string, active: boolean, actor: Actor) {
  mutate((d) => { const c = d.counsellors.find((x) => x.id === id); if (!c) return; c.active = active; audit(d, actor, active ? 'COUNSELLOR_ACTIVATED' : 'COUNSELLOR_DEACTIVATED', 'counsellors', id); });
}
export function assignCounsellor(studentIds: string[], counsellorId: string | undefined, actor: Actor) {
  mutate((d) => {
    for (const id of studentIds) { const s = d.students.find((x) => x.id === id); if (s) s.counsellorId = counsellorId; }
    audit(d, actor, 'COUNSELLOR_ASSIGNED', 'crm_leads', undefined, `${counsellorId ?? 'Unassigned'} x ${studentIds.length}`);
  });
}
export function setPriority(studentIds: string[], priority: 'LOW' | 'MEDIUM' | 'HIGH', actor: Actor) {
  mutate((d) => {
    for (const id of studentIds) { const s = d.students.find((x) => x.id === id); if (s) s.priority = priority; }
    audit(d, actor, 'LEAD_PRIORITY_CHANGED', 'crm_leads', undefined, `${priority} x ${studentIds.length}`);
  });
}

// ---------------------------------------------------------------- custom pipeline stages
export const isCoreStage = (stage: string) => CRM_STAGES.includes(stage);
/** Core stages mirror verified backend facts and are locked. Custom stages can be added between them. */
export function addCrmStage(name: string, after: string, actor: Actor): { ok: boolean; reason?: string } {
  const clean = name.trim().replace(/\s+/g, ' ');
  if (clean.length < 2 || clean.length > 40) return { ok: false, reason: 'Use a stage name of 2 to 40 characters.' };
  let out: { ok: boolean; reason?: string } = { ok: true };
  mutate((d) => {
    if (d.crmStages.some((s) => s.toLowerCase() === clean.toLowerCase())) { out = { ok: false, reason: 'A stage with this name already exists.' }; return; }
    const i = d.crmStages.indexOf(after);
    d.crmStages.splice(i < 0 ? d.crmStages.length : i + 1, 0, clean);
    audit(d, actor, 'CRM_STAGE_ADDED', 'crm_pipeline', clean, `After ${after}`);
  });
  return out;
}
export function removeCrmStage(name: string, actor: Actor): { ok: boolean; reason?: string } {
  if (isCoreStage(name)) return { ok: false, reason: 'Core stages are tied to verified payment and assessment states and cannot be removed.' };
  let out: { ok: boolean; reason?: string } = { ok: true };
  mutate((d) => {
    if (d.students.some((s) => s.crmStage === name)) { out = { ok: false, reason: 'Move the leads out of this stage before removing it.' }; return; }
    d.crmStages = d.crmStages.filter((s) => s !== name);
    audit(d, actor, 'CRM_STAGE_REMOVED', 'crm_pipeline', name);
  });
  return out;
}

// ---------------------------------------------------------------- tags
export const tagKeyFrom = (label: string) => label.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
export function createTag(input: { label: string; group: string; color: string }, actor: Actor): { ok: boolean; reason?: string; key?: string } {
  const key = tagKeyFrom(input.label);
  if (key.length < 2) return { ok: false, reason: 'Enter a tag name with at least two letters or digits.' };
  if (DERIVED_TAGS.has(key)) return { ok: false, reason: 'This name is reserved for an automatic lifecycle tag.' };
  let out: { ok: boolean; reason?: string; key?: string } = { ok: true, key };
  mutate((d) => {
    if (d.tags.some((t) => t.key === key)) { out = { ok: false, reason: 'A tag with this name already exists.' }; return; }
    const tag: Tag = { key, label: key.replace(/_/g, ' '), group: input.group.trim() || 'Custom', color: input.color, system: false };
    d.tags.push(tag);
    audit(d, actor, 'TAG_CREATED', 'tags', key, tag.group);
  });
  return out;
}
export function updateTag(key: string, patch: { group?: string; color?: string }, actor: Actor) {
  mutate((d) => { const t = d.tags.find((x) => x.key === key); if (!t || t.system) return; Object.assign(t, patch); audit(d, actor, 'TAG_UPDATED', 'tags', key); });
}
export function deleteTag(key: string, actor: Actor) {
  mutate((d) => {
    const t = d.tags.find((x) => x.key === key); if (!t || t.system) return;
    d.tags = d.tags.filter((x) => x.key !== key);
    for (const s of d.students) if (s.tags.includes(key)) {
      s.tags = s.tags.filter((x) => x !== key);
      d.tagHistory.push({ id: uid('th'), studentId: s.id, tag: key, action: 'REMOVED', by: actor.name, at: nowIso(), reason: 'Tag deleted' });
    }
    audit(d, actor, 'TAG_DELETED', 'tags', key);
  });
}

// ---------------------------------------------------------------- automation
export function updateRule(id: string, patch: Partial<Pick<AutomationRule, 'delayMinutes' | 'channels' | 'enabled' | 'quietHours' | 'name'>>, actor: Actor) {
  mutate((d) => {
    const r = d.rules.find((x) => x.id === id); if (!r) return;
    if (patch.delayMinutes != null) patch.delayMinutes = Math.max(0, Math.min(60 * 24 * 30, Math.round(patch.delayMinutes)));
    Object.assign(r, patch);
    audit(d, actor, 'AUTOMATION_RULE_UPDATED', 'automation_rules', id, Object.keys(patch).join(', '));
  });
}
export function saveTemplate(key: string, patch: Partial<Pick<NotificationTemplate, 'name' | 'subject' | 'body' | 'buttonLabel'>>, actor: Actor) {
  mutate((d) => {
    const t = d.templates.find((x) => x.key === key); if (!t) return;
    Object.assign(t, patch, { updatedAt: nowIso() });
    // An edited WhatsApp template must be approved again by the provider before it can be sent for real.
    if (t.channel === 'WHATSAPP' && patch.body != null) t.approved = false;
    audit(d, actor, 'TEMPLATE_UPDATED', 'notification_templates', key);
  });
}
/** Writes a clearly simulated test message to the outbox. Nothing leaves the browser. */
export function sendTestNotification(templateKey: string, studentId: string, actor: Actor) {
  mutate((d) => {
    const t = d.templates.find((x) => x.key === templateKey); const s = d.students.find((x) => x.id === studentId); if (!t || !s) return;
    const vars = { ...baseVars(d, s), session_datetime: 'the scheduled time', counsellor_name: 'your counsellor', company_name: 'the employer' };
    const log: NotificationLog = {
      id: uid('ntf'), studentId, channel: t.channel, template: t.key, to: t.channel === 'WHATSAPP' ? `+91 ${s.phone}` : s.email,
      subject: t.subject ? `[Test] ${render(t.subject, vars)}` : undefined, body: render(t.body, vars),
      button: t.buttonLabel ? { label: t.buttonLabel, url: '/student/dashboard' } : undefined,
      status: 'DELIVERED', queuedAt: nowIso(), scheduledFor: nowIso(), sentAt: nowIso(), attempts: 1, category: t.category, simulated: true,
    };
    d.notifications.push(log);
    audit(d, actor, 'TEMPLATE_TEST_SENT', 'notification_logs', log.id, t.key);
  });
}
export function retryNotifications(ids: string[], actor: Actor) {
  mutate((d) => {
    let n = 0;
    for (const x of d.notifications) if (ids.includes(x.id) && x.status === 'FAILED') { x.attempts += 1; x.status = 'DELIVERED'; x.sentAt = nowIso(); x.error = undefined; n++; }
    audit(d, actor, 'NOTIFICATIONS_RETRIED', 'notification_logs', undefined, `${n} message(s)`);
  });
}

// ---------------------------------------------------------------- CRM moves
/**
 * Moves a lead and reports where it actually ended up. Verified facts (payment, assessment, bookings,
 * enrollment, placement) set a minimum stage, so a manual move behind that point is corrected at once.
 */
export function moveLead(studentId: string, stage: string, actor: Actor): { ok: boolean; reason?: string; stage?: string; corrected?: boolean } {
  const r = moveStage(studentId, stage, actor);
  if (!r.ok) return r;
  const final = getDB().students.find((s) => s.id === studentId)?.crmStage ?? stage;
  return { ok: true, stage: final, corrected: final !== stage };
}
