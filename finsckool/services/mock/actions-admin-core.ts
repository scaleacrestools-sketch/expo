'use client';
// Admin core mutations that are not part of the shared action set (refunds, training progress).
// Like the other demo actions these are browser-side stand-ins for audited production endpoints.
import type { Enrollment } from '@/types';
import { mutate } from './store';
import { audit, type Actor } from './actions';
import { refreshStudent } from './lifecycle';

const nowIso = () => new Date().toISOString();

/** Marks a captured payment as refunded. A reason is mandatory and is written to the audit log. */
export function markRefunded(paymentId: string, reason: string, actor: Actor): { ok: boolean; reason?: string } {
  const text = reason.trim();
  if (text.length < 10) return { ok: false, reason: 'Enter a reason of at least 10 characters.' };
  let out: { ok: boolean; reason?: string } = { ok: false, reason: 'Payment not found.' };
  mutate((d) => {
    const p = d.payments.find((x) => x.id === paymentId);
    if (!p) return;
    if (p.status !== 'CAPTURED') { out = { ok: false, reason: 'Only captured payments can be refunded.' }; return; }
    p.status = 'REFUNDED'; p.refundedAt = nowIso(); p.refundReason = text;
    const s = d.students.find((x) => x.id === p.studentId);
    if (s && p.purpose === 'ASSESSMENT') {
      s.paymentStatus = 'REFUNDED';
      // Unused access is withdrawn with the refund. A completed attempt and its result are left untouched.
      if (s.assessmentStatus === 'AVAILABLE' || s.assessmentStatus === 'EXPIRED' || s.assessmentStatus === 'NOT_AVAILABLE') { s.assessmentStatus = 'NOT_AVAILABLE'; s.access = undefined; }
      s.lastActivityAt = nowIso();
      // Reminders that are still queued for this candidate are no longer relevant.
      d.notifications.filter((n) => n.studentId === s.id && n.status === 'QUEUED' && n.category === 'REMINDER').forEach((n) => { n.status = 'CANCELLED'; n.error = 'Cancelled: payment refunded'; });
      refreshStudent(d, s.id, actor.name, 'Payment refunded');
    }
    audit(d, actor, 'REFUND_PROCESSED', 'refunds', p.studentId, `${p.gatewayPaymentId ?? p.orderId}: ${text}`);
    out = { ok: true };
  });
  return out;
}

/** Updates training status or progress for an enrollment. */
export function updateEnrollment(enrollmentId: string, patch: Partial<Pick<Enrollment, 'status' | 'progressPct'>>, actor: Actor) {
  mutate((d) => {
    const e = d.enrollments.find((x) => x.id === enrollmentId); if (!e) return;
    if (patch.progressPct != null) e.progressPct = Math.max(0, Math.min(100, Math.round(patch.progressPct)));
    if (patch.status) e.status = patch.status;
    if (e.status === 'COMPLETED') e.progressPct = 100;
    const s = d.students.find((x) => x.id === e.studentId);
    if (s) { s.lastActivityAt = nowIso(); refreshStudent(d, s.id, actor.name, `Training ${e.status.toLowerCase().replace('_', ' ')}`); }
    audit(d, actor, 'ENROLLMENT_UPDATED', 'program_enrollments', e.studentId, `${e.status}, ${e.progressPct}% complete`);
  });
}

/** Campaign budget, spend to date and target cost per lead are configurable by admins. Amounts are in paise. */
export function updateCampaign(campaignId: string, patch: { budgetPaise: number; spendPaise: number; targetCplPaise: number; leads: number }, actor: Actor) {
  mutate((d) => {
    const c = d.campaigns.find((x) => x.id === campaignId); if (!c) return;
    c.budgetPaise = Math.max(0, Math.round(patch.budgetPaise)); c.spendPaise = Math.max(0, Math.round(patch.spendPaise));
    c.targetCplPaise = Math.max(0, Math.round(patch.targetCplPaise)); c.leads = Math.max(0, Math.round(patch.leads));
    audit(d, actor, 'CAMPAIGN_UPDATED', 'campaigns', c.id, `${c.name}: budget, spend or targets changed`);
  });
}
