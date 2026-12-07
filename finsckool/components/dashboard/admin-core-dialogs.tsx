'use client';
// Dialogs shared by the admin core pages: refund, access grant and attempt/report drill-down.
import * as React from 'react';
import Link from 'next/link';
import type { Attempt, DemoDB, Payment, Student } from '@/types';
import { Alert, Button, DemoBadge, Dialog, Field, Input, KeyValue, Select, StatusBadge, Tabs, Textarea, buttonClass, useToast } from '@/components/ui';
import { api, useActor } from '@/hooks/use-session';
import { applyAccessGrant } from '@/services/mock/actions';
import { markRefunded } from '@/services/mock/actions-admin-core';
import { EventList, OutcomesTable, ReportSummary } from './admin-core-shared';
import { fmtDateTime, fmtDuration, inr, titleCase } from '@/lib/utils';

export function RefundDialog({ db, payment, onClose }: { db: DemoDB; payment: Payment | null; onClose: () => void }) {
  const actor = useActor();
  const toast = useToast();
  const [reason, setReason] = React.useState('');
  React.useEffect(() => { if (payment) setReason(''); }, [payment]);
  const s = payment ? db.students.find((x) => x.id === payment.studentId) : undefined;
  const started = !!s && (s.assessmentStatus === 'IN_PROGRESS' || s.assessmentStatus === 'COMPLETED');
  const hours = payment?.capturedAt ? (Date.now() - Date.parse(payment.capturedAt)) / 3600_000 : 0;
  const outside = hours > db.settings.payment.refundWindowHours;
  const submit = () => {
    if (!payment) return;
    const r = markRefunded(payment.id, reason, actor);
    if (r.ok) { toast({ tone: 'success', title: 'Payment marked as refunded', description: 'The candidate status, tags and audit log have been updated.' }); onClose(); }
    else toast({ tone: 'error', title: 'Refund not recorded', description: r.reason });
  };
  return (
    <Dialog open={!!payment} onClose={onClose} title="Mark payment as refunded" description="Records the refund against the candidate. A reason is required and is written to the audit log."
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="danger" disabled={reason.trim().length < 10} onClick={submit}>Mark as refunded</Button></>}>
      {payment && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-ink-900">{s?.name ?? payment.studentId} · {inr(payment.amountPaise)}</p><DemoBadge label="Simulated payment" /></div>
          <KeyValue items={[['Payment reference', <span key="r" className="tabular">{payment.gatewayPaymentId ?? '—'}</span>], ['Captured', fmtDateTime(payment.capturedAt)], ['Assessment status', <StatusBadge key="a" status={s?.assessmentStatus} />], ['Refund window', `${db.settings.payment.refundWindowHours} hours from payment`]]} />
          {started && <Alert tone="warning" title="The assessment has already been started">The refund policy does not cover started assessments. Record a refund here only for an approved exception, such as a verified technical failure. The attempt and result are not changed.</Alert>}
          {!started && outside && <Alert tone="warning" title="Outside the standard refund window">This payment is older than the configured window. Proceed only if the case has been reviewed individually.</Alert>}
          {!started && !outside && <Alert tone="info">Unused assessment access is withdrawn when the refund is recorded.</Alert>}
          <Field label="Reason for refund" htmlFor="refund-reason" required hint="At least 10 characters."><Textarea id="refund-reason" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example: candidate requested a refund before starting the assessment." /></Field>
          <p className="text-[12px] leading-relaxed text-ink-400">In this preview no money moves. In production this action calls the payment gateway refund API from the server, and the status changes only after the gateway confirms the refund.</p>
        </div>
      )}
    </Dialog>
  );
}

export function AccessGrantDialog({ student, open, onClose }: { student: Student; open: boolean; onClose: () => void }) {
  const actor = useActor();
  const toast = useToast();
  const canExtend = student.paymentStatus === 'SUCCESS' && (student.assessmentStatus === 'AVAILABLE' || student.assessmentStatus === 'EXPIRED');
  const canRetest = student.paymentStatus === 'SUCCESS' && student.assessmentStatus === 'COMPLETED';
  const [kind, setKind] = React.useState<'EXTENSION' | 'REASSESSMENT'>('EXTENSION');
  const [hours, setHours] = React.useState('24');
  const [reason, setReason] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  React.useEffect(() => { if (open) { setKind(canExtend ? 'EXTENSION' : 'REASSESSMENT'); setHours('24'); setReason(''); setError(''); } }, [open, canExtend]);
  const h = Number(hours);
  const valid = Number.isFinite(h) && h >= 1 && h <= 168 && reason.trim().length >= 10 && (kind === 'EXTENSION' ? canExtend : canRetest);
  const submit = async () => {
    setBusy(true); setError('');
    // The server signs the new access window; the browser cannot mint one itself.
    const r = await api<{ token: string; start: string; expiry: string; kind: 'EXTENSION' | 'REASSESSMENT'; hours: number; reason: string }>('/api/assessment-access/extend', { candidateId: student.id, kind, hours: h, reason: reason.trim(), currentStart: kind === 'EXTENSION' ? student.access?.start : undefined });
    setBusy(false);
    if (!r.ok) { setError(r.message); return; }
    applyAccessGrant(student.id, r.data, actor);
    toast({ tone: 'success', title: kind === 'EXTENSION' ? 'Access extended' : 'Reassessment granted', description: `${student.name} can start the assessment until ${fmtDateTime(r.data.expiry)}.` });
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title="Grant assessment access" description="Extensions and reassessments are exceptions to the single-attempt, 24-hour rule. Each one is recorded with a reason."
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="dark" disabled={!valid} loading={busy} onClick={submit}>{kind === 'EXTENSION' ? 'Extend access' : 'Grant reassessment'}</Button></>}>
      {!canExtend && !canRetest ? (
        <Alert tone="warning" title="No access change is available">{student.paymentStatus !== 'SUCCESS' ? 'Access can only be granted after a verified payment.' : student.assessmentStatus === 'IN_PROGRESS' ? 'The assessment is in progress. Wait for it to be submitted.' : 'This candidate is not in a state where access can be changed.'}</Alert>
      ) : (
        <div className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          <Field label="Type" htmlFor="grant-kind">
            <Select id="grant-kind" value={kind} onChange={(e) => setKind(e.target.value as 'EXTENSION' | 'REASSESSMENT')}>
              <option value="EXTENSION" disabled={!canExtend}>Extension: more time to start the unused attempt</option>
              <option value="REASSESSMENT" disabled={!canRetest}>Reassessment: a fresh attempt after a completed one</option>
            </Select>
          </Field>
          <Field label="Access duration in hours, from now" htmlFor="grant-hours" required hint="Between 1 and 168 hours."><Input id="grant-hours" type="number" min={1} max={168} value={hours} onChange={(e) => setHours(e.target.value)} /></Field>
          <Field label="Reason" htmlFor="grant-reason" required hint="At least 10 characters. Shown in the access history and the audit log."><Textarea id="grant-reason" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={kind === 'EXTENSION' ? 'For example: candidate was travelling and requested one more day.' : 'For example: verified power failure during the first attempt.'} /></Field>
          {kind === 'REASSESSMENT' && <Alert tone="info">The earlier attempt and its result stay on record for audit. The candidate receives a new randomised paper.</Alert>}
        </div>
      )}
    </Dialog>
  );
}

const DEVICE_LABEL: Record<string, string> = { browser: 'Browser', os: 'Operating system', network: 'Internet', webcam: 'Webcam', microphone: 'Microphone', fullscreen: 'Full screen', identity: 'Identity', rules: 'Rules accepted', consent: 'Proctoring consent', secureBrowser: 'Secure browser' };
export function DeviceCheckList({ check }: { check?: Attempt['deviceCheck'] }) {
  if (!check || !Object.keys(check).length) return <p className="text-[13px] text-ink-500">No device verification record is stored for this attempt.</p>;
  return <div className="flex flex-wrap gap-2">{Object.entries(check).map(([k, v]) => <span key={k} className="inline-flex items-center gap-2 rounded-lg border border-line px-2.5 py-1.5 text-[12.5px] text-ink-700">{DEVICE_LABEL[k] ?? titleCase(k)}<StatusBadge status={v.toUpperCase()} /></span>)}</div>;
}

/** Drill-down for one attempt: summary, per-question outcomes (staff only), security events and device check. */
export function AttemptDialog({ db, attempt, onClose, initialTab = 'summary' }: { db: DemoDB; attempt: Attempt | null; onClose: () => void; initialTab?: 'summary' | 'questions' | 'security' }) {
  const [tab, setTab] = React.useState<string>(initialTab);
  React.useEffect(() => { if (attempt) setTab(initialTab); }, [attempt, initialTab]);
  const s = attempt ? db.students.find((x) => x.id === attempt.studentId) : undefined;
  const events = attempt ? db.events.filter((e) => e.attemptId === attempt.id) : [];
  const answered = attempt ? Object.values(attempt.answers).filter((a) => a.length).length : 0;
  return (
    <Dialog open={!!attempt} onClose={onClose} size="xl" title={s ? `${s.name} · attempt ${attempt?.id}` : 'Attempt'} description={attempt ? `Started ${fmtDateTime(attempt.startedAt)}` : undefined}
      footer={<>{s && <Link href={`/admin/candidates/${s.id}?tab=assessment`} className={buttonClass('outline', 'md')}>Open candidate</Link>}<Button variant="dark" onClick={onClose}>Close</Button></>}>
      {attempt && s && (
        <div>
          <Tabs value={tab} onChange={setTab} tabs={[{ value: 'summary', label: 'Result summary' }, { value: 'questions', label: 'Question outcomes', count: attempt.result?.outcomes.length }, { value: 'security', label: 'Security and device', count: events.filter((e) => e.severity !== 'INFO').length }]} />
          <div className="pt-4">
            {tab === 'summary' && (attempt.result ? <ReportSummary db={db} student={s} attempt={attempt} /> : (
              <div className="space-y-4">
                <Alert tone="info" title="Attempt in progress">The score is calculated on the server when the candidate submits or the timer ends.</Alert>
                <KeyValue cols={3} items={[['Status', <StatusBadge key="s" status={attempt.status} />], ['Deadline', fmtDateTime(attempt.deadline)], ['Answered so far', `${answered} of ${attempt.questions.length}`], ['Marked for review', attempt.marked.length], ['Last autosave', fmtDateTime(attempt.lastSavedAt)], ['Time allowed', fmtDuration((Date.parse(attempt.deadline) - Date.parse(attempt.startedAt)) / 1000)]]} />
              </div>
            ))}
            {tab === 'questions' && (attempt.result ? (
              <div className="space-y-3">
                <p className="text-[12.5px] text-ink-500">Staff-only view. Candidates never receive answer keys or per-question scoring during or after the assessment unless disclosure is enabled in settings. Each row references the exact question version that was served.</p>
                <OutcomesTable result={attempt.result} />
              </div>
            ) : <p className="text-[13px] text-ink-500">Question outcomes are available after the attempt is submitted and scored.</p>)}
            {tab === 'security' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[13px] font-semibold text-ink-900">Device verification</p><DemoBadge label="Browser-level signals" /></div>
                <DeviceCheckList check={attempt.deviceCheck} />
                <p className="pt-1 text-[13px] font-semibold text-ink-900">Security events</p>
                <EventList events={events} />
                <p className="text-[12px] leading-relaxed text-ink-400">Events are signals for a human reviewer. They are not proof of misconduct and never change the score or fail a candidate automatically.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
