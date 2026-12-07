'use client';
// Demo data service actions for organisation-level records: companies, job openings, staff users,
// website content and system settings. Browser-side stand-ins for the production endpoints
// under /api/placements and /api/settings (see docs/API.md).
import type { AccessLog, AutomationRule, Company, Job, NotificationLog, NotificationTemplate, PermAction, PermMatrix, PermModule, Role, RoleDef, Settings, StaffUser, Team } from '@/types';
import { uid } from '@/lib/utils';
import { baseVars, render } from '@/features/automation/engine';
import { mutate } from './store';
import { audit, type Actor } from './actions';

export function saveCompany(input: Omit<Company, 'id' | 'sample'> & { id?: string }, actor: Actor): string {
  const id = input.id ?? uid('co');
  mutate((d) => {
    const existing = d.companies.find((c) => c.id === id);
    if (existing) Object.assign(existing, input, { id });
    else d.companies.unshift({ ...input, id, sample: false });
    audit(d, actor, existing ? 'COMPANY_UPDATED' : 'COMPANY_CREATED', 'companies', id, input.name);
  });
  return id;
}

export function saveJob(input: Omit<Job, 'id'> & { id?: string }, actor: Actor): string {
  const id = input.id ?? uid('job');
  mutate((d) => {
    const existing = d.jobs.find((j) => j.id === id);
    if (existing) Object.assign(existing, input, { id });
    else d.jobs.unshift({ ...input, id });
    audit(d, actor, existing ? 'JOB_UPDATED' : 'JOB_CREATED', 'job_openings', id, input.title);
  });
  return id;
}

export function setJobStatus(jobId: string, status: Job['status'], actor: Actor) {
  mutate((d) => {
    const j = d.jobs.find((x) => x.id === jobId); if (!j || j.status === status) return;
    j.status = status;
    audit(d, actor, 'JOB_STATUS_CHANGED', 'job_openings', jobId, `${j.title}: ${status}`);
  });
}

export function saveBranding(branding: Settings['branding'], actor: Actor) {
  mutate((d) => { d.settings.branding = branding; audit(d, actor, 'BRANDING_UPDATED', 'system_settings', 'branding', 'Branding updated'); });
}

export function savePaymentSettings(patch: Partial<Settings['payment']>, actor: Actor) {
  mutate((d) => {
    const before = d.settings.payment;
    d.settings.payment = { ...before, ...patch };
    const changes = (Object.keys(patch) as (keyof Settings['payment'])[]).filter((k) => before[k] !== patch[k]).map((k) => `${k}: ${before[k] ?? 'not set'} to ${patch[k] ?? 'not set'}`);
    audit(d, actor, 'PAYMENT_SETTINGS_UPDATED', 'system_settings', 'payment', changes.join('; ') || 'No change');
  });
}

export function savePrivacySettings(privacy: Partial<Settings['privacy']>, proctoringRetentionDays: number | undefined, actor: Actor) {
  mutate((d) => {
    d.settings.privacy = { ...d.settings.privacy, ...privacy };
    if (proctoringRetentionDays != null) d.settings.proctoring.retentionDays = proctoringRetentionDays;
    audit(d, actor, 'PRIVACY_SETTINGS_UPDATED', 'system_settings', 'privacy', `Evidence ${d.settings.privacy.evidenceRetentionDays} days; reports ${d.settings.privacy.reportRetentionDays} days`);
  });
}

type Result = { ok: boolean; reason?: string };
const nowIso = () => new Date().toISOString();
const activeSupers = (staff: StaffUser[]) => staff.filter((x) => x.role === 'SUPER_ADMIN' && x.active).length;
function access(d: { accessLogs: AccessLog[] }, actor: string, role: string, event: AccessLog['event'], detail: string) {
  d.accessLogs.unshift({ id: uid('al'), at: nowIso(), actor, role, event, detail }); if (d.accessLogs.length > 300) d.accessLogs.length = 300;
}

export interface StaffInput { id?: string; name: string; email: string; role: Role; mfa: boolean; roleId?: string; teamId?: string; restrictToAssigned?: boolean; invited?: boolean }
export function saveStaff(input: StaffInput, actor: Actor): Result {
  let result: Result = { ok: true };
  mutate((d) => {
    const email = input.email.trim().toLowerCase();
    if (d.staff.some((s) => s.email.toLowerCase() === email && s.id !== input.id)) { result = { ok: false, reason: 'A user with this email already exists.' }; return; }
    const custom = input.roleId ? d.roles.find((r) => r.id === input.roleId && !r.builtIn) : undefined;
    const role = custom ? custom.base : input.role;
    const existing = input.id ? d.staff.find((s) => s.id === input.id) : undefined;
    const setTeam = (userId: string) => {
      d.teams.forEach((t) => { t.memberIds = t.memberIds.filter((m) => m !== userId); if (t.leadId === userId && t.id !== input.teamId) t.leadId = undefined; });
      const team = d.teams.find((t) => t.id === input.teamId); if (team) team.memberIds.push(userId);
    };
    if (existing) {
      const before = existing.role;
      if (before === 'SUPER_ADMIN' && role !== 'SUPER_ADMIN' && existing.active && activeSupers(d.staff) <= 1) { result = { ok: false, reason: 'At least one active Super Admin is required.' }; return; }
      Object.assign(existing, { name: input.name.trim(), email, role, mfa: input.mfa, roleId: custom?.id, teamId: input.teamId || undefined, restrictToAssigned: !!input.restrictToAssigned });
      setTeam(existing.id);
      audit(d, actor, before !== role ? 'USER_ROLE_CHANGED' : 'USER_UPDATED', 'users', existing.id, before !== role ? `${existing.email}: ${before} to ${role}` : existing.email);
    } else {
      const user: StaffUser = { id: uid('staff'), name: input.name.trim(), email, role, active: true, mfa: input.mfa, roleId: custom?.id, teamId: input.teamId || undefined, restrictToAssigned: !!input.restrictToAssigned, invited: input.invited ?? true };
      d.staff.push(user); setTeam(user.id);
      audit(d, actor, user.invited ? 'USER_INVITED' : 'USER_CREATED', 'users', user.id, `${email} as ${custom?.name ?? role}`);
    }
  });
  return result;
}

export function setStaffActive(id: string, active: boolean, actor: Actor): { ok: boolean; reason?: string } {
  let result: Result = { ok: true };
  mutate((d) => {
    const u = d.staff.find((s) => s.id === id); if (!u) return;
    if (!active && u.role === 'SUPER_ADMIN' && activeSupers(d.staff) <= 1) { result = { ok: false, reason: 'At least one active Super Admin is required.' }; return; }
    u.active = active; if (!active) u.sessions = [];
    audit(d, actor, active ? 'USER_REACTIVATED' : 'USER_DEACTIVATED', 'users', id, u.email);
  });
  return result;
}

export function resendInvite(id: string, actor: Actor) {
  mutate((d) => { const u = d.staff.find((s) => s.id === id); if (!u) return; u.invited = true; audit(d, actor, 'USER_INVITE_RESENT', 'users', id, u.email); });
}
export function setStaffMfa(id: string, mfa: boolean, actor: Actor) {
  mutate((d) => { const u = d.staff.find((s) => s.id === id); if (!u || u.mfa === mfa) return; u.mfa = mfa; audit(d, actor, mfa ? 'USER_MFA_REQUIRED' : 'USER_MFA_RESET', 'users', id, u.email); });
}
/** Ends every signed-in session of a user. In production this deletes the server-side session records. */
export function revokeSessions(id: string, actor: Actor): number {
  let n = 0;
  mutate((d) => {
    const u = d.staff.find((s) => s.id === id); if (!u) return;
    n = u.sessions?.length ?? 0; u.sessions = [];
    audit(d, actor, 'USER_SESSIONS_REVOKED', 'users', id, `${u.email}: ${n} session(s)`);
    access(d, u.name, u.role, 'SESSION_REVOKED', `Revoked by ${actor.name}`);
  });
  return n;
}
export function assignCandidatesToStaff(id: string, studentIds: string[], actor: Actor) {
  mutate((d) => {
    const u = d.staff.find((s) => s.id === id); if (!u) return;
    u.assignedStudentIds = [...new Set(studentIds)];
    // A counsellor's assignment is also the candidate's counsellor of record.
    if (u.role === 'COUNSELLOR' && d.counsellors.some((c) => c.id === u.id)) {
      d.students.forEach((s) => { if (u.assignedStudentIds!.includes(s.id)) s.counsellorId = u.id; else if (s.counsellorId === u.id) s.counsellorId = undefined; });
    }
    audit(d, actor, 'USER_CANDIDATES_ASSIGNED', 'users', id, `${u.email}: ${u.assignedStudentIds.length} candidate(s)`);
  });
}
export function recordDenied(actor: Actor, detail: string) {
  mutate((d) => access(d, actor.name, actor.role, 'PERMISSION_DENIED', detail));
}

// ---- Roles and permissions ----
export function saveRole(input: { id?: string; name: string; description: string; base: Role; copyFrom?: string }, actor: Actor): Result & { id?: string } {
  let result: Result & { id?: string } = { ok: true };
  mutate((d) => {
    const name = input.name.trim();
    if (!name) { result = { ok: false, reason: 'Enter a role name.' }; return; }
    if (d.roles.some((r) => r.name.toLowerCase() === name.toLowerCase() && r.id !== input.id)) { result = { ok: false, reason: 'A role with this name already exists.' }; return; }
    const existing = input.id ? d.roles.find((r) => r.id === input.id) : undefined;
    if (existing) {
      if (existing.builtIn) { result = { ok: false, reason: 'Built-in roles cannot be edited.' }; return; }
      Object.assign(existing, { name, description: input.description.trim() });
      audit(d, actor, 'ROLE_UPDATED', 'roles', existing.id, name); result.id = existing.id;
    } else {
      if (input.base === 'SUPER_ADMIN') { result = { ok: false, reason: 'Custom roles cannot be based on Super Admin.' }; return; }
      const src = d.roles.find((r) => r.id === input.copyFrom) ?? d.roles.find((r) => r.builtIn && r.base === input.base);
      const role: RoleDef = { id: uid('role'), name, description: input.description.trim(), builtIn: false, base: input.base, permissions: structuredClone(src?.permissions ?? {}) };
      d.roles.push(role); result.id = role.id;
      audit(d, actor, 'ROLE_CREATED', 'roles', role.id, `${name} (portal access as ${input.base})`);
    }
  });
  return result;
}
export function deleteRole(id: string, actor: Actor): Result {
  let result: Result = { ok: true };
  mutate((d) => {
    const r = d.roles.find((x) => x.id === id); if (!r) return;
    if (r.builtIn) { result = { ok: false, reason: 'Built-in roles cannot be deleted.' }; return; }
    const users = d.staff.filter((s) => s.roleId === id).length;
    if (users) { result = { ok: false, reason: `${users} user(s) still hold this role. Reassign them first.` }; return; }
    d.roles = d.roles.filter((x) => x.id !== id);
    audit(d, actor, 'ROLE_DELETED', 'roles', id, r.name);
  });
  return result;
}
export function setRolePermissions(id: string, permissions: PermMatrix, actor: Actor): Result {
  let result: Result = { ok: true };
  mutate((d) => {
    const r = d.roles.find((x) => x.id === id); if (!r) return;
    if (r.builtIn) { result = { ok: false, reason: 'Built-in roles cannot be edited.' }; return; }
    const count = (m: PermMatrix) => Object.values(m).reduce((n, a) => n + (a?.length ?? 0), 0);
    const before = count(r.permissions);
    const clean: PermMatrix = {};
    (Object.keys(permissions) as PermModule[]).forEach((m) => { const a = permissions[m] as PermAction[] | undefined; if (a?.length) clean[m] = [...new Set(a)]; });
    r.permissions = clean;
    audit(d, actor, 'ROLE_PERMISSIONS_CHANGED', 'roles', id, `${r.name}: ${before} to ${count(clean)} permissions`);
  });
  return result;
}

// ---- Teams and counsellors ----
export function saveTeam(input: { id?: string; name: string; purpose: string; leadId?: string; memberIds: string[] }, actor: Actor): Result {
  let result: Result = { ok: true };
  mutate((d) => {
    const name = input.name.trim();
    if (!name) { result = { ok: false, reason: 'Enter a team name.' }; return; }
    if (d.teams.some((t) => t.name.toLowerCase() === name.toLowerCase() && t.id !== input.id)) { result = { ok: false, reason: 'A team with this name already exists.' }; return; }
    const members = [...new Set(input.memberIds)];
    const lead = input.leadId && members.includes(input.leadId) ? input.leadId : undefined;
    let team: Team | undefined = input.id ? d.teams.find((t) => t.id === input.id) : undefined;
    if (team) Object.assign(team, { name, purpose: input.purpose.trim(), leadId: lead, memberIds: members });
    else { team = { id: uid('team'), name, purpose: input.purpose.trim(), leadId: lead, memberIds: members }; d.teams.push(team); }
    const tid = team.id;
    // A person belongs to one team.
    d.teams.forEach((t) => { if (t.id !== tid) { t.memberIds = t.memberIds.filter((m) => !members.includes(m)); if (t.leadId && members.includes(t.leadId)) t.leadId = undefined; } });
    d.staff.forEach((s) => { if (members.includes(s.id)) s.teamId = tid; else if (s.teamId === tid) s.teamId = undefined; });
    audit(d, actor, input.id ? 'TEAM_UPDATED' : 'TEAM_CREATED', 'teams', tid, `${name}: ${members.length} member(s)`);
  });
  return result;
}
export function deleteTeam(id: string, actor: Actor) {
  mutate((d) => {
    const t = d.teams.find((x) => x.id === id); if (!t) return;
    d.teams = d.teams.filter((x) => x.id !== id);
    d.staff.forEach((s) => { if (s.teamId === id) s.teamId = undefined; });
    audit(d, actor, 'TEAM_DELETED', 'teams', id, t.name);
  });
}
export function saveCounsellor(input: { id?: string; name: string; email: string; active: boolean }, actor: Actor): Result {
  let result: Result = { ok: true };
  mutate((d) => {
    const email = input.email.trim().toLowerCase(); const name = input.name.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) { result = { ok: false, reason: 'Enter a name and a valid email address.' }; return; }
    if (d.counsellors.some((c) => c.email.toLowerCase() === email && c.id !== input.id)) { result = { ok: false, reason: 'A counsellor with this email already exists.' }; return; }
    const c = input.id ? d.counsellors.find((x) => x.id === input.id) : undefined;
    if (c) { Object.assign(c, { name, email, active: input.active }); audit(d, actor, 'COUNSELLOR_UPDATED', 'counsellors', c.id, email); }
    else { const id = uid('c'); d.counsellors.push({ id, name, email, active: input.active }); audit(d, actor, 'COUNSELLOR_ADDED', 'counsellors', id, email); }
  });
  return result;
}

// ---- Automation rules and templates ----
export type RuleInput = Omit<AutomationRule, 'id'> & { id?: string };
export function saveAutomationRule(input: RuleInput, actor: Actor): Result {
  let result: Result = { ok: true };
  mutate((d) => {
    const name = input.name.trim();
    if (!name) { result = { ok: false, reason: 'Enter a rule name.' }; return; }
    if (!input.channels.length) { result = { ok: false, reason: 'Choose at least one channel.' }; return; }
    // Rules store the base key; each channel has its own template (wa_<key>, em_<key>).
    const missing = input.channels.filter((c) => !d.templates.some((t) => t.key === `${c === 'WHATSAPP' ? 'wa' : 'em'}_${input.templateKey}`));
    if (missing.length) { result = { ok: false, reason: `No ${missing.map((c) => (c === 'WHATSAPP' ? 'WhatsApp' : 'email')).join(' or ')} template exists for the chosen message.` }; return; }
    const clean: Omit<AutomationRule, 'id'> = {
      name, trigger: input.trigger, templateKey: input.templateKey, cancelWhen: input.cancelWhen, channels: [...new Set(input.channels)],
      delayMinutes: Math.max(0, Math.min(60 * 24 * 30, Math.round(input.delayMinutes || 0))), enabled: input.enabled, quietHours: input.quietHours,
      conditions: input.conditions?.trim() || undefined, recipient: input.recipient ?? 'CANDIDATE',
      retry: { attempts: Math.max(0, Math.min(5, Math.round(input.retry?.attempts ?? 2))), backoffMinutes: Math.max(1, Math.min(1440, Math.round(input.retry?.backoffMinutes ?? 15))) },
    };
    const existing = input.id ? d.rules.find((r) => r.id === input.id) : undefined;
    if (existing) { Object.assign(existing, clean); audit(d, actor, 'AUTOMATION_RULE_UPDATED', 'automation_rules', existing.id, name); }
    else { const id = uid('r'); d.rules.push({ id, ...clean }); audit(d, actor, 'AUTOMATION_RULE_CREATED', 'automation_rules', id, name); }
  });
  return result;
}
export function setRuleEnabled(id: string, enabled: boolean, actor: Actor) {
  mutate((d) => { const r = d.rules.find((x) => x.id === id); if (!r || r.enabled === enabled) return; r.enabled = enabled; audit(d, actor, enabled ? 'AUTOMATION_RULE_ENABLED' : 'AUTOMATION_RULE_PAUSED', 'automation_rules', id, r.name); });
}
export function deleteAutomationRule(id: string, actor: Actor) {
  mutate((d) => { const r = d.rules.find((x) => x.id === id); if (!r) return; d.rules = d.rules.filter((x) => x.id !== id); audit(d, actor, 'AUTOMATION_RULE_DELETED', 'automation_rules', id, r.name); });
}
export function saveMessageTemplate(key: string, channel: NotificationTemplate['channel'], patch: Partial<Pick<NotificationTemplate, 'name' | 'subject' | 'body' | 'buttonLabel'>>, actor: Actor) {
  mutate((d) => {
    const t = d.templates.find((x) => x.key === key && x.channel === channel); if (!t) return;
    const bodyChanged = patch.body != null && patch.body !== t.body;
    Object.assign(t, patch, { updatedAt: nowIso() });
    // An edited WhatsApp template must be approved again by the provider before it can be sent for real.
    if (t.channel === 'WHATSAPP' && bodyChanged) t.approved = false;
    audit(d, actor, 'TEMPLATE_UPDATED', 'notification_templates', `${key}:${channel}`, bodyChanged && t.channel === 'WHATSAPP' ? 'Body changed; provider approval needed again' : t.name);
  });
}
/** Writes a clearly simulated test message to the outbox. Nothing leaves the browser. */
export function sendTemplateTest(key: string, channel: NotificationTemplate['channel'], studentId: string, actor: Actor): Result {
  let result: Result = { ok: true };
  mutate((d) => {
    const t = d.templates.find((x) => x.key === key && x.channel === channel); const s = d.students.find((x) => x.id === studentId);
    if (!t || !s) { result = { ok: false, reason: 'Choose a sample candidate.' }; return; }
    const vars = { ...baseVars(d, s), session_datetime: 'the scheduled time', counsellor_name: 'your counsellor', company_name: 'the employer' };
    const log: NotificationLog = {
      id: uid('ntf'), studentId, channel: t.channel, template: t.key, to: t.channel === 'WHATSAPP' ? `+91 ${s.phone}` : s.email,
      subject: t.subject ? `[Test] ${render(t.subject, vars)}` : undefined, body: render(t.body, vars),
      button: t.buttonLabel ? { label: t.buttonLabel, url: '/student/dashboard' } : undefined,
      status: 'DELIVERED', queuedAt: nowIso(), scheduledFor: nowIso(), sentAt: nowIso(), attempts: 1, category: t.category, simulated: true,
    };
    d.notifications.push(log);
    audit(d, actor, 'TEMPLATE_TEST_SENT', 'notification_logs', log.id, `${t.key} (${t.channel}, simulated)`);
  });
  return result;
}
export function retryFailedNotifications(ids: string[], actor: Actor): number {
  let n = 0;
  mutate((d) => {
    d.notifications.forEach((x) => { if (ids.includes(x.id) && x.status === 'FAILED') { x.status = 'QUEUED'; x.scheduledFor = nowIso(); x.error = undefined; n++; } });
    if (n) audit(d, actor, 'NOTIFICATIONS_RETRIED', 'notification_logs', undefined, `${n} message(s) queued again`);
  });
  return n;
}

// ---- Organisation, application, flags and security settings ----
export function saveOrg(org: Settings['org'], actor: Actor) {
  mutate((d) => { d.settings.org = org; audit(d, actor, 'ORGANISATION_UPDATED', 'system_settings', 'org', org.name); });
}
export function setFeatureFlag(key: string, on: boolean, actor: Actor) {
  mutate((d) => { const f = d.settings.featureFlags[key]; if (!f || f.on === on) return; f.on = on; audit(d, actor, 'FEATURE_FLAG_CHANGED', 'system_settings', key, `${f.label}: ${on ? 'on' : 'off'}`); });
}
export function saveSecuritySettings(security: Settings['security'], actor: Actor) {
  mutate((d) => {
    const before = d.settings.security;
    const changes = (Object.keys(security) as (keyof Settings['security'])[]).filter((k) => before[k] !== security[k]).map((k) => `${k}: ${before[k] || 'not set'} to ${security[k] || 'not set'}`);
    d.settings.security = security;
    audit(d, actor, 'SECURITY_SETTINGS_UPDATED', 'system_settings', 'security', changes.join('; ') || 'No change');
  });
}
