// Notification automation (pure functions over the demo DB). In production the same rules
// drive BullMQ delayed jobs; here "sending" writes a clearly simulated record to the outbox.
import type { AutomationRule, DemoDB, NotificationLog, Student } from '@/types';
import { fmtDateTime, inr, uid } from '@/lib/utils';
import { SUPPORT_EMAIL } from '@/config/app';

export function render(body: string, vars: Record<string, string>) {
  return body.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
}

export function baseVars(db: DemoDB, s: Student): Record<string, string> {
  const pay = db.payments.find((p) => p.studentId === s.id && p.status === 'CAPTURED');
  return {
    student_name: s.name.split(' ')[0], candidate_id: s.id,
    amount: inr(pay?.amountPaise ?? db.settings.payment.assessmentFeePaise), payment_id: pay?.gatewayPaymentId ?? '—',
    test_duration: `${db.settings.assessment.durationMinutes} Minutes`,
    expiry_datetime: s.access ? fmtDateTime(s.access.expiry) : '—', support_email: db.settings.privacy.supportEmail || SUPPORT_EMAIL,
  };
}

const IST_OFFSET_MIN = 330;
/** Defers a reminder that would land between 21:00 and 08:00 IST to 08:00 IST. Transactional messages are never deferred. */
export function applyQuietHours(ts: number): number {
  const ist = new Date(ts + IST_OFFSET_MIN * 60_000);
  const h = ist.getUTCHours();
  if (h >= 8 && h < 21) return ts;
  const next = new Date(ist);
  if (h >= 21) next.setUTCDate(next.getUTCDate() + 1);
  next.setUTCHours(8, 0, 0, 0);
  return next.getTime() - IST_OFFSET_MIN * 60_000;
}

const BUTTON_URL: Record<string, string> = {
  'Start My Assessment': '/student/assessment', 'Complete Payment': '/checkout', 'Open Dashboard': '/student/dashboard', 'View My Report': '/student/career-report',
};

/** True when a queued reminder no longer makes sense for this candidate. */
export function isCancelled(rule: Pick<AutomationRule, 'cancelWhen'>, s: Student, now: number): boolean {
  switch (rule.cancelWhen) {
    case 'PAYMENT_SUCCESS': return s.paymentStatus === 'SUCCESS' || s.paymentStatus === 'REFUNDED';
    case 'TEST_STARTED': return s.assessmentStatus !== 'AVAILABLE' || (!!s.access && now >= Date.parse(s.access.expiry));
    default: return false;
  }
}

export function fire(db: DemoDB, trigger: string, s: Student, now: number, extra: Record<string, string> = {}, opts: { baseTime?: number } = {}) {
  const vars = { ...baseVars(db, s), ...extra };
  for (const rule of db.rules.filter((r) => r.enabled && r.trigger === trigger)) {
    for (const ch of rule.channels) {
      const tpl = db.templates.find((t) => t.key === `${ch === 'WHATSAPP' ? 'wa' : 'em'}_${rule.templateKey}`);
      if (!tpl) continue;
      if (tpl.category === 'MARKETING' && !s.consents.marketing) continue;     // consent-based marketing only
      let due = (opts.baseTime ?? now) + rule.delayMinutes * 60_000;
      if (rule.quietHours && rule.delayMinutes > 0) due = applyQuietHours(due);
      const immediate = due <= now;
      const fails = ch === 'WHATSAPP' && s.phone.endsWith('0000');           // deterministic failure sample
      const log: NotificationLog = {
        id: uid('ntf'), studentId: s.id, channel: ch, template: tpl.key, to: ch === 'WHATSAPP' ? `+91 ${s.phone}` : s.email,
        subject: tpl.subject ? render(tpl.subject, vars) : undefined, body: render(tpl.body, vars),
        button: tpl.buttonLabel ? { label: tpl.buttonLabel, url: BUTTON_URL[tpl.buttonLabel] ?? '/student/dashboard' } : undefined,
        status: immediate ? (fails ? 'FAILED' : 'DELIVERED') : 'QUEUED', queuedAt: new Date(now).toISOString(),
        scheduledFor: new Date(due).toISOString(), sentAt: immediate && !fails ? new Date(due).toISOString() : undefined,
        attempts: immediate ? (fails ? 3 : 1) : 0, error: immediate && fails ? 'Recipient number not reachable on WhatsApp (simulated failure after 3 retries)' : undefined,
        category: tpl.category, simulated: true,
      };
      (log as any).ruleId = rule.id;
      db.notifications.push(log);
    }
  }
}

/** Sends due messages and cancels those that are no longer relevant. Returns counts for tests. */
export function processQueue(db: DemoDB, now: number) {
  let sent = 0, cancelled = 0;
  for (const n of db.notifications) {
    if (n.status !== 'QUEUED') continue;
    const s = db.students.find((x) => x.id === n.studentId);
    const rule = db.rules.find((r) => r.id === (n as any).ruleId);
    if (!s || (rule && (isCancelled(rule, s, now) || !rule.enabled))) { n.status = 'CANCELLED'; n.error = 'No longer relevant'; cancelled++; continue; }
    if (n.scheduledFor && Date.parse(n.scheduledFor) <= now) {
      const fails = n.channel === 'WHATSAPP' && s.phone.endsWith('0000');
      n.status = fails ? 'FAILED' : 'DELIVERED'; n.attempts = fails ? 3 : 1; n.sentAt = fails ? undefined : n.scheduledFor;
      if (fails) n.error = 'Recipient number not reachable on WhatsApp (simulated failure after 3 retries)';
      sent++;
    }
  }
  return { sent, cancelled };
}
