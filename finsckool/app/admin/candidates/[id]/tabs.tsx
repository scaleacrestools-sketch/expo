'use client';
import * as React from 'react';
import Link from 'next/link';
import { Download, RefreshCw } from 'lucide-react';
import type { Application, Attempt, Booking, DemoDB, NotificationLog, Payment, Student } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, Checkbox, DemoBadge, Dialog, EmptyState, Field, Input, KeyValue, Progress, Select, StatusBadge, Textarea, buttonClass, useToast } from '@/components/ui';
import { useActor, useSession } from '@/hooks/use-session';
import { hasPermission } from '@/config/permissions';
import { bookCounselling, enrollStudent, retryNotification, setTags, updateBooking, updateStudent } from '@/services/mock/actions';
import { updateEnrollment } from '@/services/mock/actions-admin-core';
import { DERIVED_TAGS } from '@/features/crm/tags';
import { normalizeIndianPhone } from '@/features/students/validation';
import { downloadReceipt } from '@/features/payments/receipt';
import { INDIAN_STATES } from '@/config/app';
import { EventList, OutcomesTable, ReportSummary, SOURCE_LABEL, ScorePill, TYPE_LABEL, counsellorName, reportReleased, tagMeta, toneOf } from '@/components/dashboard/admin-core-shared';
import { AccessGrantDialog, AttemptDialog, DeviceCheckList, RefundDialog } from '@/components/dashboard/admin-core-dialogs';
import { fmtDate, fmtDateTime, fmtDuration, inr, lpa, relTime, titleCase } from '@/lib/utils';

interface P { db: DemoDB; s: Student }
const Th = ({ children, right }: { children?: React.ReactNode; right?: boolean }) => <th className={`th ${right ? 'text-right' : ''}`}>{children}</th>;
function Table({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  return <div className="scroll-thin overflow-x-auto"><table className="w-full min-w-max border-collapse"><thead><tr>{head}</tr></thead><tbody className="divide-y divide-line">{children}</tbody></table></div>;
}
const latestAttempt = (db: DemoDB, s: Student): Attempt | undefined => db.attempts.find((a) => a.id === s.attemptId) ?? db.attempts.filter((a) => a.studentId === s.id).sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))[0];

// ---------------------------------------------------------------- Personal information
export function PersonalTab({ db, s }: P) {
  const actor = useActor();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [f, setF] = React.useState({ name: '', phone: '', city: '', state: '', org: '', designation: '', currentCtc: '', expectedCtc: '', careerGoals: '' });
  const [err, setErr] = React.useState('');
  const pro = s.candidateType === 'WORKING_PROFESSIONAL';
  const edit = () => { setErr(''); setF({ name: s.name, phone: s.phone, city: s.city, state: s.state, org: (pro ? s.company : s.college) ?? '', designation: s.designation ?? '', currentCtc: s.currentCtc?.toString() ?? '', expectedCtc: s.expectedCtc?.toString() ?? '', careerGoals: s.careerGoals ?? '' }); setOpen(true); };
  const num = (v: string) => (v.trim() === '' ? undefined : Number(v));
  const save = () => {
    const phone = normalizeIndianPhone(f.phone);
    if (f.name.trim().length < 2) return setErr('Enter the candidate name.');
    if (!phone) return setErr('Enter a valid 10-digit Indian mobile number.');
    if (f.city.trim().length < 2) return setErr('Enter the city.');
    const c = num(f.currentCtc), e = num(f.expectedCtc);
    if ((c != null && (!Number.isFinite(c) || c < 0 || c > 500)) || (e != null && (!Number.isFinite(e) || e < 0 || e > 500))) return setErr('CTC values must be between 0 and 500 LPA.');
    updateStudent(s.id, { name: f.name.trim(), phone, city: f.city.trim(), state: f.state, ...(pro ? { company: f.org.trim() || undefined } : { college: f.org.trim() || undefined }), designation: f.designation.trim() || undefined, currentCtc: c, expectedCtc: e, careerGoals: f.careerGoals.trim() || undefined }, actor, 'STUDENT_PROFILE_EDITED');
    toast({ tone: 'success', title: 'Profile updated' }); setOpen(false);
  };
  const touch = (label: string, a?: Student['firstTouch']) => (
    <div className="rounded-lg border border-line p-3.5">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
      {a ? <KeyValue items={[['utm_source', a.utm_source ?? '—'], ['utm_medium', a.utm_medium ?? '—'], ['utm_campaign', a.utm_campaign ?? '—'], ['utm_content', a.utm_content ?? '—'], ['Click ID', a.fbclid ? 'fbclid captured' : a.gclid ? 'gclid captured' : a.gbraid || a.wbraid ? 'gbraid or wbraid captured' : '—'], ['Landing page', a.landingPage ?? '—'], ['Referrer', a.referrer || '—'], ['Captured', fmtDateTime(a.capturedAt)]]} /> : <p className="text-[13px] text-ink-500">No attribution was captured (direct visit).</p>}
    </div>
  );
  const consent = (label: string, v: boolean) => <li key={label} className="flex items-center justify-between gap-3 py-2 text-[13px]"><span className="text-ink-700">{label}</span><Badge tone={v ? 'green' : 'slate'}>{v ? 'Given' : 'Not given'}</Badge></li>;
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader title="Personal and professional details" action={<Button variant="outline" size="sm" onClick={edit}>Edit details</Button>} />
        <CardBody><KeyValue cols={3} items={[
          ['Full name', s.name], ['Email', s.email], ['WhatsApp number', `+91 ${s.phone}`], ['City', s.city], ['State', s.state], ['Candidate type', TYPE_LABEL[s.candidateType]],
          ['Highest qualification', s.qualification], ['College', s.college ?? '—'], ['Graduation year', s.graduationYear ?? '—'], ['Company', s.company ?? '—'], ['Designation', s.designation ?? '—'], ['Work experience', s.experienceYears != null ? `${s.experienceYears} years` : '—'],
          ['Current CTC', lpa(s.currentCtc)], ['Expected CTC', lpa(s.expectedCtc)], ['Preferred industry', s.preferredIndustry ?? '—'], ['Domains of interest', s.domains.join(', ') || '—'], ['Self-rated knowledge', s.knowledgeLevel ?? '—'], ['Previous training', s.previousTraining ?? '—'],
        ]} />
          <div className="mt-4 border-t border-line pt-4"><p className="text-xs text-ink-400">Career goal</p><p className="mt-0.5 text-sm text-ink-900">{s.careerGoals ?? '—'}</p></div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Consents" description={`Recorded ${fmtDateTime(s.consents.at)}`} />
        <CardBody><ul className="divide-y divide-line">{[consent('Terms and privacy policy', s.consents.terms), consent('Proctoring during the assessment', s.consents.proctoring), consent('Training recommendation disclosure', s.consents.trainingDisclosure), consent('Marketing messages', s.consents.marketing), consent('Share profile with employers', s.consents.employerSharing)]}</ul>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-400">Transactional messages are sent regardless of marketing consent. Profiles are shared with employers only when that consent is given.</p></CardBody>
      </Card>
      <Card className="lg:col-span-3">
        <CardHeader title="Marketing attribution" description={`Lead source: ${SOURCE_LABEL[s.leadSource]}. Only campaign parameters are stored; assessment data is never sent to advertising platforms.`} />
        <CardBody className="grid gap-4 md:grid-cols-2">{touch('First touch', s.firstTouch)}{touch('Last touch', s.lastTouch)}</CardBody>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Edit candidate details" description="Changes are recorded in the audit log." size="lg"
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button variant="dark" onClick={save}>Save changes</Button></>}>
        {err && <Alert tone="error" className="mb-4">{err}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="e-name" required><Input id="e-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="WhatsApp number" htmlFor="e-phone" required><Input id="e-phone" inputMode="numeric" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          <Field label="City" htmlFor="e-city" required><Input id="e-city" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
          <Field label="State" htmlFor="e-state"><Select id="e-state" value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })}>{INDIAN_STATES.map((x) => <option key={x}>{x}</option>)}</Select></Field>
          <Field label={pro ? 'Company' : 'College'} htmlFor="e-org"><Input id="e-org" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} /></Field>
          <Field label="Designation" htmlFor="e-des"><Input id="e-des" value={f.designation} onChange={(e) => setF({ ...f, designation: e.target.value })} /></Field>
          <Field label="Current CTC (LPA)" htmlFor="e-ctc"><Input id="e-ctc" type="number" min={0} step="0.1" value={f.currentCtc} onChange={(e) => setF({ ...f, currentCtc: e.target.value })} /></Field>
          <Field label="Expected CTC (LPA)" htmlFor="e-ectc"><Input id="e-ectc" type="number" min={0} step="0.1" value={f.expectedCtc} onChange={(e) => setF({ ...f, expectedCtc: e.target.value })} /></Field>
          <Field label="Career goal" htmlFor="e-goal" className="sm:col-span-2"><Textarea id="e-goal" rows={2} maxLength={400} value={f.careerGoals} onChange={(e) => setF({ ...f, careerGoals: e.target.value })} /></Field>
        </div>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------- Payments
export function PaymentsTab({ db, s }: P) {
  const [refund, setRefund] = React.useState<Payment | null>(null);
  const { session } = useSession();
  // Refunds are a Super Admin responsibility. The same rule is enforced by the server for the production refund endpoint.
  const canRefund = hasPermission(session?.role, 'refunds', 'approve');
  const rows = db.payments.filter((p) => p.studentId === s.id).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return (
    <Card className="overflow-hidden">
      <CardHeader title="Payments" description="Access is granted only after the server verifies a captured payment." action={<DemoBadge label="Simulated gateway" />} className="pb-4" />
      {rows.length === 0 ? <EmptyState title="No payment attempts yet" description="The candidate has registered but has not started checkout." /> : (
        <Table head={<><Th>Order</Th><Th>Payment reference</Th><Th>Purpose</Th><Th right>Amount</Th><Th>Method</Th><Th>Status</Th><Th>Created</Th><Th>Captured</Th><Th /></>}>
          {rows.map((p) => (
            <tr key={p.id}>
              <td className="td tabular text-ink-700">{p.orderId}</td><td className="td tabular text-ink-700">{p.gatewayPaymentId ?? '—'}</td><td className="td text-ink-700">{titleCase(p.purpose)}</td>
              <td className="td tabular text-right font-medium text-ink-900">{inr(p.amountPaise)}</td><td className="td text-ink-700">{p.method ?? '—'}</td>
              <td className="td"><StatusBadge status={p.status} />{p.refundReason && <span className="mt-1 block max-w-[240px] whitespace-normal text-[11.5px] text-ink-400">{p.refundReason}</span>}</td>
              <td className="td whitespace-nowrap text-ink-500">{fmtDateTime(p.createdAt)}</td><td className="td whitespace-nowrap text-ink-500">{fmtDateTime(p.capturedAt)}</td>
              <td className="td"><span className="flex justify-end gap-1.5">
                {(p.status === 'CAPTURED' || p.status === 'REFUNDED') && <Button variant="ghost" size="sm" onClick={() => downloadReceipt(s, p)}><Download className="h-3.5 w-3.5" />Receipt</Button>}
                {canRefund && p.status === 'CAPTURED' && <Button variant="outline" size="sm" onClick={() => setRefund(p)}>Mark refunded</Button>}
              </span></td>
            </tr>
          ))}
        </Table>
      )}
      {!canRefund && rows.length > 0 && <p className="border-t border-line px-4 py-2.5 text-[12.5px] text-ink-500">Refunds are processed by a Super Admin from the finance module.</p>}
      {canRefund && <RefundDialog db={db} payment={refund} onClose={() => setRefund(null)} />}
    </Card>
  );
}

// ---------------------------------------------------------------- Assessment history (access + attempts)
export function AssessmentTab({ db, s }: P) {
  const [grant, setGrant] = React.useState(false);
  const [view, setView] = React.useState<Attempt | null>(null);
  const attempts = db.attempts.filter((a) => a.studentId === s.id).sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
  const a = db.settings.assessment;
  const canChange = s.paymentStatus === 'SUCCESS' && s.assessmentStatus !== 'IN_PROGRESS' && s.assessmentStatus !== 'NOT_AVAILABLE';
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="Assessment access" description={`Access opens when payment is verified and lasts ${a.accessHours} hours. An attempt started before expiry gets the full ${a.durationMinutes} minutes.`}
          action={<Button variant="dark" size="sm" disabled={!canChange} onClick={() => setGrant(true)}>Extend or grant reassessment</Button>} />
        <CardBody>
          {s.access ? (
            <>
              <KeyValue cols={3} items={[['Status', <StatusBadge key="s" status={s.assessmentStatus} />], ['Access opened (payment capture time)', fmtDateTime(s.access.start)], ['Valid until', <span key="e">{fmtDateTime(s.access.expiry)} <span className="font-normal text-ink-400">({relTime(s.access.expiry)})</span></span>], ['Attempts used', `${attempts.filter((x) => !s.retestAllowed || Date.parse(x.startedAt) > Date.parse(s.retestAllowed.at)).length} of ${a.maxAttempts}`], ['Reassessment', s.retestAllowed ? `Granted by ${s.retestAllowed.by}` : 'Not granted'], ['Access token', s.access.token === 'sample' ? 'Sample record (issued on sign-in)' : 'Server-signed']]} />
              <div className="mt-5 border-t border-line pt-4">
                <p className="mb-2 text-[13px] font-semibold text-ink-900">Extensions and reassessments</p>
                {s.access.extensions.length === 0 ? <p className="text-[13px] text-ink-500">None recorded. The candidate has the standard access window.</p> : (
                  <ul className="space-y-2">{s.access.extensions.map((x, i) => <li key={i} className="rounded-lg border border-line px-3.5 py-2.5 text-[13px]"><span className="font-medium text-ink-900">{x.hours} hours</span><span className="text-ink-500"> · granted by {x.by} on {fmtDateTime(x.at)}</span><span className="mt-0.5 block text-ink-700">{x.reason}</span></li>)}</ul>
                )}
              </div>
            </>
          ) : <p className="text-[13px] text-ink-500">{s.paymentStatus === 'REFUNDED' ? 'The payment was refunded, so assessment access was withdrawn.' : 'No access has been granted. Access is created automatically when a payment is verified by the server.'}</p>}
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Attempts" description="Every attempt is kept on record, including attempts replaced by a reassessment." className="pb-4" />
        {attempts.length === 0 ? <EmptyState title="No attempts yet" description="The candidate has not started the assessment." /> : (
          <Table head={<><Th>Attempt</Th><Th>Started</Th><Th>Submitted</Th><Th>Time taken</Th><Th>Status</Th><Th right>Score</Th><Th right>Events</Th><Th /></>}>
            {attempts.map((x) => (
              <tr key={x.id}>
                <td className="td tabular text-ink-700">{x.id}{x.id === s.attemptId && <Badge tone="brand" className="ml-2">Current</Badge>}</td>
                <td className="td whitespace-nowrap text-ink-500">{fmtDateTime(x.startedAt)}</td><td className="td whitespace-nowrap text-ink-500">{fmtDateTime(x.result?.submittedAt)}</td>
                <td className="td tabular text-ink-700">{x.result ? fmtDuration(x.result.timeTakenSec) : '—'}{x.result?.autoSubmitted && <span className="ml-1 text-[11.5px] text-ink-400">auto</span>}</td>
                <td className="td"><StatusBadge status={x.status} /></td><td className="td text-right"><ScorePill pct={x.result?.scorePct} /></td>
                <td className="td tabular text-right text-ink-700">{db.events.filter((e) => e.attemptId === x.id && e.severity !== 'INFO').length}</td>
                <td className="td text-right"><Button variant="outline" size="sm" onClick={() => setView(x)}>View details</Button></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {attempts[0] && <Card><CardHeader title="Device verification" description="Recorded before the latest attempt started" /><CardBody><DeviceCheckList check={attempts[0].deviceCheck} /></CardBody></Card>}
      <AccessGrantDialog student={s} open={grant} onClose={() => setGrant(false)} />
      <AttemptDialog db={db} attempt={view} onClose={() => setView(null)} />
    </div>
  );
}

// ---------------------------------------------------------------- Question responses
export function ResponsesTab({ db, s }: P) {
  const attempt = latestAttempt(db, s);
  if (!attempt) return <Card><EmptyState title="No responses yet" description="Responses appear after the candidate starts the assessment." /></Card>;
  if (!attempt.result) {
    const answered = Object.values(attempt.answers).filter((x) => x.length).length;
    return (
      <Card><CardHeader title="Attempt in progress" description={`Deadline ${fmtDateTime(attempt.deadline)}`} /><CardBody>
        <KeyValue cols={3} items={[['Answered', `${answered} of ${attempt.questions.length}`], ['Marked for review', attempt.marked.length], ['Last autosave', fmtDateTime(attempt.lastSavedAt)]]} />
        <Progress className="mt-4" value={attempt.questions.length ? (answered / attempt.questions.length) * 100 : 0} tone="brand" label="Questions answered" />
        <p className="mt-3 text-[12.5px] text-ink-500">Correctness is not known to the browser. Outcomes are calculated on the server after submission.</p>
      </CardBody></Card>
    );
  }
  const r = attempt.result;
  return (
    <Card>
      <CardHeader title="Question responses" description={`Attempt ${attempt.id} · ${r.correct} correct, ${r.incorrect} incorrect, ${r.unanswered} unanswered`} action={<Badge tone="slate">Staff only</Badge>} />
      <CardBody className="space-y-3">
        <p className="text-[12.5px] text-ink-500">Each row references the exact question version that was served, so later edits to the question bank never alter this record. {db.settings.assessment.discloseAnswers ? 'Answer disclosure to candidates is enabled in settings.' : 'Candidates do not see answer keys or per-question outcomes.'}</p>
        <OutcomesTable result={r} />
      </CardBody>
    </Card>
  );
}

// ---------------------------------------------------------------- Career readiness report
export function ReportTab({ db, s }: P) {
  const attempt = latestAttempt(db, s);
  if (!attempt?.result) return <Card><EmptyState title="No report yet" description="The career readiness report is generated from the candidate's actual result after the assessment is submitted." /></Card>;
  return (
    <Card>
      <CardHeader title="Career readiness report" description="Generated from this candidate's measured performance and stated profile. Nothing is randomised or adjusted." action={<StatusBadge status={reportReleased(s) ? 'PUBLISHED' : s.securityStatus} label={reportReleased(s) ? 'Released to candidate' : undefined} />} />
      <CardBody><ReportSummary db={db} student={s} attempt={attempt} /></CardBody>
    </Card>
  );
}

// ---------------------------------------------------------------- Security events
export function SecurityTab({ db, s }: P) {
  const events = db.events.filter((e) => e.studentId === s.id);
  const reviews = db.reviews.filter((r) => r.studentId === s.id);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader title="Security events" description="Browser and system signals recorded during the assessment" action={<DemoBadge label="Browser-level monitoring" />} />
        <CardBody className="space-y-3">
          <EventList events={events} />
          <p className="text-[12px] leading-relaxed text-ink-400">Events marked as a sample AI signal are illustrative records, not output from a connected proctoring model. No event is treated as proof of misconduct, and no event changes a score or fails a candidate automatically.</p>
        </CardBody>
      </Card>
      <div className="space-y-5">
        <Card>
          <CardHeader title="Security status" />
          <CardBody><KeyValue cols={1} items={[['Status', <StatusBadge key="s" status={s.securityStatus} />], ['Events needing attention', events.filter((e) => e.severity === 'MEDIUM' || e.severity === 'HIGH' || e.severity === 'CRITICAL').length], ['Review threshold', `${db.settings.proctoring.flagAfter} medium events, or any high severity event`]]} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Manual reviews" action={<Link href="/admin/security-reviews" className={buttonClass('outline', 'sm')}>Review queue</Link>} />
          <CardBody>
            {reviews.length === 0 ? <p className="text-[13px] text-ink-500">This candidate has not been routed to a manual review.</p> : (
              <ul className="space-y-3">{reviews.map((r) => (
                <li key={r.id} className="rounded-lg border border-line p-3 text-[13px]">
                  <p className="flex items-center justify-between gap-2"><StatusBadge status={r.status} /><span className="text-[11.5px] text-ink-400">Opened {fmtDate(r.openedAt)}</span></p>
                  {r.decidedBy && <p className="mt-2 text-ink-700">Decided by {r.decidedBy} on {fmtDateTime(r.decidedAt)}</p>}
                  {r.notes && <p className="mt-1 text-ink-500">{r.notes}</p>}
                  {r.appeal && <div className="mt-2 rounded-md bg-warning-soft px-2.5 py-2 text-amber-900"><p className="text-[11.5px] font-semibold uppercase tracking-wide">Candidate appeal · {titleCase(r.appeal.status)}</p><p className="mt-0.5">{r.appeal.text}</p>{r.appeal.resolution && <p className="mt-1 text-[12px]">Resolution: {r.appeal.resolution}</p>}</div>}
                </li>
              ))}</ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Counselling history
const toLocalInput = (ms: number) => { const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000); return d.toISOString().slice(0, 16); };
export function CounsellingTab({ db, s }: P) {
  const actor = useActor();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({ at: '', mode: 'VIDEO' as Booking['mode'], counsellorId: '' });
  const [outcome, setOutcome] = React.useState<{ booking: Booking; status: Booking['status']; text: string } | null>(null);
  const bookings = db.bookings.filter((b) => b.studentId === s.id).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const followUps = db.followUps.filter((f) => f.studentId === s.id).sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
  const start = () => { setForm({ at: toLocalInput(Date.now() + 24 * 3600_000), mode: 'VIDEO', counsellorId: s.counsellorId ?? '' }); setOpen(true); };
  const atMs = form.at ? new Date(form.at).getTime() : NaN;
  const book = () => {
    bookCounselling(s.id, new Date(atMs).toISOString(), form.mode, actor, form.counsellorId || undefined);
    toast({ tone: 'success', title: 'Counselling session booked', description: 'A confirmation and a reminder were queued in the notification outbox.' }); setOpen(false);
  };
  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <CardHeader title="Counselling sessions" description={`Assigned counsellor: ${counsellorName(db, s.counsellorId) ?? 'not assigned'}`} action={<Button variant="dark" size="sm" onClick={start}>Book session</Button>} className="pb-4" />
        {!reportReleased(s) && <div className="px-5 pb-4"><Alert tone="info">The report has not been released to this candidate yet. Counselling is normally booked after the report is available.</Alert></div>}
        {bookings.length === 0 ? <EmptyState title="No counselling sessions" description="Book a session to review the report with the candidate." /> : (
          <Table head={<><Th>Session time</Th><Th>Mode</Th><Th>Counsellor</Th><Th>Status</Th><Th>Outcome and notes</Th><Th /></>}>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="td whitespace-nowrap text-ink-900">{fmtDateTime(b.at)}</td><td className="td text-ink-700">{titleCase(b.mode)}</td><td className="td text-ink-700">{counsellorName(db, b.counsellorId) ?? '—'}</td>
                <td className="td"><StatusBadge status={b.status} /></td>
                <td className="td max-w-[320px] whitespace-normal text-ink-500">{b.outcome ?? '—'}{b.notes && <span className="block text-[11.5px] text-ink-400">{b.notes}</span>}</td>
                <td className="td text-right">{b.status === 'BOOKED' && <span className="flex justify-end gap-1.5"><Button variant="outline" size="sm" onClick={() => setOutcome({ booking: b, status: 'COMPLETED', text: '' })}>Mark completed</Button><Button variant="ghost" size="sm" onClick={() => setOutcome({ booking: b, status: 'NO_SHOW', text: '' })}>No show</Button></span>}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Card>
        <CardHeader title="Follow-ups" action={<Link href="/admin/counselling?tab=followups" className={buttonClass('outline', 'sm')}>All follow-ups</Link>} />
        <CardBody>{followUps.length === 0 ? <p className="text-[13px] text-ink-500">No follow-ups are scheduled for this candidate.</p> : (
          <ul className="space-y-2">{followUps.map((f) => <li key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line px-3.5 py-2.5 text-[13px]"><Badge tone={f.done ? 'green' : Date.parse(f.dueAt) < Date.now() ? 'red' : 'amber'}>{f.done ? 'Done' : Date.parse(f.dueAt) < Date.now() ? 'Overdue' : 'Due'}</Badge><span className="min-w-0 flex-1 text-ink-700">{f.note}</span><span className="text-ink-400">{fmtDateTime(f.dueAt)} · {counsellorName(db, f.counsellorId) ?? '—'}</span></li>)}</ul>
        )}</CardBody>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Book counselling session" size="sm" description="Replaces any session that is currently booked."
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button variant="dark" disabled={!Number.isFinite(atMs) || atMs < Date.now()} onClick={book}>Book session</Button></>}>
        <div className="space-y-4">
          <Field label="Date and time" htmlFor="bk-at" required hint="In your local time zone. Shown to the candidate in IST."><Input id="bk-at" type="datetime-local" value={form.at} min={toLocalInput(Date.now())} onChange={(e) => setForm({ ...form, at: e.target.value })} /></Field>
          <Field label="Mode" htmlFor="bk-mode"><Select id="bk-mode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as Booking['mode'] })}><option value="VIDEO">Video call</option><option value="PHONE">Phone call</option></Select></Field>
          <Field label="Counsellor" htmlFor="bk-c" hint="Leave on automatic to assign the counsellor with the lightest load."><Select id="bk-c" value={form.counsellorId} onChange={(e) => setForm({ ...form, counsellorId: e.target.value })}><option value="">Automatic</option>{db.counsellors.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
        </div>
      </Dialog>
      <Dialog open={!!outcome} onClose={() => setOutcome(null)} size="sm" title={outcome?.status === 'COMPLETED' ? 'Mark session completed' : 'Mark as no show'}
        footer={<><Button variant="outline" onClick={() => setOutcome(null)}>Cancel</Button><Button variant="dark" disabled={outcome?.status === 'COMPLETED' && (outcome?.text.trim().length ?? 0) < 5} onClick={() => { if (!outcome) return; updateBooking(outcome.booking.id, outcome.status, outcome.text.trim() || undefined, actor); toast({ tone: 'success', title: 'Session updated' }); setOutcome(null); }}>Save</Button></>}>
        <Field label="Outcome" htmlFor="bk-out" required={outcome?.status === 'COMPLETED'} hint="Record what was discussed. Do not promise interviews, jobs or salaries."><Textarea id="bk-out" rows={3} maxLength={500} value={outcome?.text ?? ''} onChange={(e) => outcome && setOutcome({ ...outcome, text: e.target.value })} /></Field>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------- Communication history
export function CommunicationTab({ db, s }: P) {
  const actor = useActor();
  const toast = useToast();
  const [view, setView] = React.useState<NotificationLog | null>(null);
  const rows = db.notifications.filter((n) => n.studentId === s.id).sort((a, b) => Date.parse(b.scheduledFor ?? b.queuedAt) - Date.parse(a.scheduledFor ?? a.queuedAt));
  return (
    <Card className="overflow-hidden">
      <CardHeader title="Communication history" description="WhatsApp and email messages generated by the automation rules" action={<DemoBadge label="Simulated delivery" />} className="pb-4" />
      {rows.length === 0 ? <EmptyState title="No messages yet" description="Messages appear here when automation rules fire for this candidate." /> : (
        <Table head={<><Th>Channel</Th><Th>Template</Th><Th>Category</Th><Th>Status</Th><Th>Scheduled or queued</Th><Th>Sent</Th><Th /></>}>
          {rows.map((n) => (
            <tr key={n.id}>
              <td className="td"><Badge tone={n.channel === 'WHATSAPP' ? 'green' : 'blue'}>{n.channel === 'WHATSAPP' ? 'WhatsApp' : 'Email'}</Badge></td>
              <td className="td text-ink-900">{db.templates.find((t) => t.key === n.template)?.name ?? n.template}</td><td className="td text-ink-500">{titleCase(n.category)}</td>
              <td className="td"><StatusBadge status={n.status} />{n.error && <span className="mt-1 block max-w-[220px] whitespace-normal text-[11.5px] text-ink-400">{n.error}</span>}</td>
              <td className="td whitespace-nowrap text-ink-500">{fmtDateTime(n.scheduledFor ?? n.queuedAt)}</td><td className="td whitespace-nowrap text-ink-500">{fmtDateTime(n.sentAt)}</td>
              <td className="td"><span className="flex justify-end gap-1.5">
                {n.status === 'FAILED' && <Button variant="outline" size="sm" onClick={() => { retryNotification(n.id, actor); toast({ tone: 'success', title: 'Message resent', description: 'Simulated delivery succeeded on retry.' }); }}><RefreshCw className="h-3.5 w-3.5" />Retry</Button>}
                <Button variant="ghost" size="sm" onClick={() => setView(n)}>Preview</Button>
              </span></td>
            </tr>
          ))}
        </Table>
      )}
      <Dialog open={!!view} onClose={() => setView(null)} title={view?.channel === 'WHATSAPP' ? 'WhatsApp message' : 'Email message'} description={view ? `To ${view.to} · ${titleCase(view.status)}` : undefined} footer={<Button variant="dark" onClick={() => setView(null)}>Close</Button>}>
        {view && <div>{view.subject && <p className="mb-2 text-[13px] font-semibold text-ink-900">{view.subject}</p>}<pre className="scroll-thin max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-surface p-3 font-sans text-[13px] leading-relaxed text-ink-700">{view.body}</pre>{view.button && <span className="mt-3 inline-flex rounded-md border border-line px-2.5 py-1 text-[12px] font-medium text-ink-700">Button: {view.button.label}</span>}<p className="mt-3 text-[12px] text-ink-400">Simulated in this preview. Nothing was sent to the candidate.</p></div>}
      </Dialog>
    </Card>
  );
}

// ---------------------------------------------------------------- Tags
export function TagsTab({ db, s }: P) {
  const actor = useActor();
  const toast = useToast();
  const [add, setAdd] = React.useState('');
  const history = db.tagHistory.filter((h) => h.studentId === s.id).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const derived = s.tags.filter((t) => DERIVED_TAGS.has(t));
  const manual = s.tags.filter((t) => !DERIVED_TAGS.has(t));
  const addable = db.tags.filter((t) => !DERIVED_TAGS.has(t.key) && !s.tags.includes(t.key));
  const chip = (t: string, removable: boolean) => { const m = tagMeta(db, t); return (
    <span key={t} className="inline-flex items-center gap-1"><Badge tone={toneOf(m.color)}>{m.label}</Badge>{removable && <button aria-label={`Remove tag ${m.label}`} className="rounded px-1 text-[11px] text-ink-400 hover:bg-surface hover:text-danger" onClick={() => { setTags([s.id], t, false, actor, 'Removed from the candidate profile'); toast({ tone: 'success', title: 'Tag removed' }); }}>Remove</button>}</span>
  ); };
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5">
        <Card>
          <CardHeader title="Lifecycle tags" description="Derived automatically from verified payment, assessment, security, counselling, training and placement records. They cannot be edited by hand." />
          <CardBody><div className="flex flex-wrap gap-1.5">{derived.length ? derived.map((t) => chip(t, false)) : <p className="text-[13px] text-ink-500">None.</p>}</div></CardBody>
        </Card>
        <Card>
          <CardHeader title="Manual and custom tags" />
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-x-3 gap-y-2">{manual.length ? manual.map((t) => chip(t, true)) : <p className="text-[13px] text-ink-500">No manual tags.</p>}</div>
            <div className="flex gap-2"><Select aria-label="Tag to add" value={add} onChange={(e) => setAdd(e.target.value)}><option value="">Select a tag to add</option>{addable.map((t) => <option key={t.key} value={t.key}>{t.label} ({t.group})</option>)}</Select><Button variant="dark" disabled={!add} onClick={() => { setTags([s.id], add, true, actor, 'Added from the candidate profile'); toast({ tone: 'success', title: 'Tag added' }); setAdd(''); }}>Add</Button></div>
          </CardBody>
        </Card>
      </div>
      <Card className="overflow-hidden lg:col-span-2">
        <CardHeader title="Tag history" description="Every change with who made it and why" className="pb-4" />
        {history.length === 0 ? <EmptyState title="No tag changes recorded" /> : (
          <div className="scroll-thin max-h-[520px] overflow-auto"><Table head={<><Th>When</Th><Th>Tag</Th><Th>Change</Th><Th>By</Th><Th>Reason</Th></>}>
            {history.map((h) => { const m = tagMeta(db, h.tag); return (
              <tr key={h.id}><td className="td whitespace-nowrap text-ink-500">{fmtDateTime(h.at)}</td><td className="td"><Badge tone={toneOf(m.color)}>{m.label}</Badge></td><td className="td"><Badge tone={h.action === 'ADDED' ? 'green' : 'slate'}>{titleCase(h.action)}</Badge></td><td className="td text-ink-700">{h.by}</td><td className="td text-ink-500">{h.reason}</td></tr>
            ); })}
          </Table></div>
        )}
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Training enrollment
export function TrainingTab({ db, s }: P) {
  const actor = useActor();
  const toast = useToast();
  const [confirm, setConfirm] = React.useState(false);
  const [agreed, setAgreed] = React.useState(false);
  const rows = db.enrollments.filter((e) => e.studentId === s.id);
  const active = rows.find((e) => e.status !== 'WITHDRAWN');
  const projects = db.projects.filter((p) => p.studentId === s.id);
  const fee = db.settings.payment.trainingFeePaise;
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="Training enrollment" description="90-Day Finance Career Accelerator. Enrollment is optional and is never required to receive the report."
          action={!active && <Button variant="dark" size="sm" disabled={!reportReleased(s)} onClick={() => { setAgreed(false); setConfirm(true); }}>Enrol candidate</Button>} />
        <CardBody>
          {rows.length === 0 ? <p className="text-[13px] text-ink-500">{reportReleased(s) ? 'This candidate is not enrolled in a training programme.' : 'Enrollment becomes available after the career readiness report is released.'}</p> : (
            <ul className="space-y-3">{rows.map((e) => (
              <li key={e.id} className="rounded-lg border border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-ink-900">{e.program}</p><StatusBadge status={e.status} /></div>
                <div className="mt-3"><KeyValue cols={3} items={[['Enrolled on', fmtDate(e.startedAt)], ['Programme fee', fee == null ? 'Not configured' : inr(e.feePaise)], ['Fee received', fee == null ? 'Not applicable' : inr(e.paidPaise)], ['Progress', `${e.progressPct}%`], ['LMS sync', e.lmsSynced ? 'Synced' : 'Not connected']]} /></div>
                <Progress className="mt-3" value={e.progressPct} tone="brand" label="Training progress" />
                {e.status !== 'WITHDRAWN' && e.status !== 'COMPLETED' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {e.status === 'ENROLLED' && <Button variant="outline" size="sm" onClick={() => updateEnrollment(e.id, { status: 'IN_PROGRESS' }, actor)}>Mark training started</Button>}
                    {e.status === 'IN_PROGRESS' && <><Button variant="outline" size="sm" onClick={() => updateEnrollment(e.id, { progressPct: e.progressPct + 10 }, actor)}>Add 10% progress</Button><Button variant="outline" size="sm" onClick={() => updateEnrollment(e.id, { status: 'COMPLETED' }, actor)}>Mark completed</Button></>}
                    <Button variant="ghost" size="sm" onClick={() => updateEnrollment(e.id, { status: 'WITHDRAWN' }, actor)}>Withdraw</Button>
                  </div>
                )}
              </li>
            ))}</ul>
          )}
          {fee == null && <p className="mt-3 text-[12px] text-ink-400">No training fee has been approved, so no fee is shown or charged. Set it under Settings, Payment when it is finalised.</p>}
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Projects" description="Practical assignments from the training programme" className="pb-4" />
        {projects.length === 0 ? <EmptyState title="No projects assigned" /> : (
          <Table head={<><Th>Project</Th><Th>Type</Th><Th>Due</Th><Th>Status</Th><Th right>Score</Th></>}>
            {projects.map((p) => <tr key={p.id}><td className="td text-ink-900">{p.title}</td><td className="td text-ink-500">{p.type}</td><td className="td whitespace-nowrap text-ink-500">{fmtDate(p.dueAt)}</td><td className="td"><StatusBadge status={p.status} /></td><td className="td tabular text-right text-ink-700">{p.score ?? '—'}</td></tr>)}
          </Table>
        )}
      </Card>
      <Dialog open={confirm} onClose={() => setConfirm(false)} size="sm" title="Enrol in the Career Accelerator" description={`${s.name} · score ${s.scorePct?.toFixed(1) ?? '—'}%`}
        footer={<><Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button><Button variant="dark" disabled={!agreed} onClick={() => { enrollStudent(s.id, actor); toast({ tone: 'success', title: 'Candidate enrolled', description: 'An enrollment confirmation was queued in the notification outbox.' }); setConfirm(false); }}>Confirm enrollment</Button></>}>
        <label className="flex items-start gap-2.5 text-[13px] text-ink-700"><Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" /><span>The candidate has chosen to enrol after reviewing their report. No interview, placement or salary outcome was promised.</span></label>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------- Placement history
const STAGE_ORDER: Application['stage'][] = ['APPLIED', 'SHORTLISTED', 'TECHNICAL', 'HR', 'OFFER', 'JOINED'];
export function PlacementTab({ db, s }: P) {
  const actor = useActor();
  const apps = db.applications.filter((a) => a.studentId === s.id).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="Employer sharing consent" description="A profile is shown to an employer only when the candidate has agreed." action={<Badge tone={s.consents.employerSharing ? 'green' : 'slate'}>{s.consents.employerSharing ? 'Consent given' : 'Consent not given'}</Badge>} />
        <CardBody className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <p className="max-w-2xl text-[13px] text-ink-500">Change this only on the candidate's instruction. Placement support means preparation and introductions where openings exist. It is not a guarantee of interviews, employment or salary.</p>
          <Button variant="outline" size="sm" onClick={() => updateStudent(s.id, { consents: { ...s.consents, employerSharing: !s.consents.employerSharing } }, actor, s.consents.employerSharing ? 'EMPLOYER_CONSENT_WITHDRAWN' : 'EMPLOYER_CONSENT_RECORDED')}>{s.consents.employerSharing ? 'Record consent withdrawal' : 'Record candidate consent'}</Button>
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Applications" action={<Link href="/admin/placements" className={buttonClass('outline', 'sm')}>Placement management</Link>} className="pb-4" />
        {apps.length === 0 ? <EmptyState title="No applications yet" description="Applications are created from Placement Management once the candidate is placement ready." /> : (
          <Table head={<><Th>Role</Th><Th>Company</Th><Th>Stage</Th><Th>Progress</Th><Th>Feedback</Th><Th right>Final CTC</Th><Th>Updated</Th></>}>
            {apps.map((a) => { const job = db.jobs.find((j) => j.id === a.jobId); const co = db.companies.find((c) => c.id === job?.companyId); const i = STAGE_ORDER.indexOf(a.stage); return (
              <tr key={a.id}>
                <td className="td text-ink-900">{job?.title ?? a.jobId}<span className="block text-[11.5px] text-ink-400">{job?.location}</span></td>
                <td className="td text-ink-700">{co?.name ?? '—'}{co?.sample && <span className="block text-[11.5px] text-ink-400">Sample company</span>}</td>
                <td className="td"><StatusBadge status={a.stage} /></td>
                <td className="td"><span className="flex gap-1" aria-label={`Stage ${Math.max(i, 0) + 1} of ${STAGE_ORDER.length}`}>{STAGE_ORDER.map((st, k) => <span key={st} className={`h-1.5 w-5 rounded-full ${a.stage === 'REJECTED' ? 'bg-line' : k <= i ? 'bg-ink' : 'bg-line'}`} />)}</span></td>
                <td className="td max-w-[260px] whitespace-normal text-ink-500">{a.feedback ?? '—'}</td><td className="td tabular text-right text-ink-700">{a.finalCtc != null ? lpa(a.finalCtc) : '—'}</td><td className="td whitespace-nowrap text-ink-500">{relTime(a.updatedAt)}</td>
              </tr>
            ); })}
          </Table>
        )}
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Activity timeline
export function TimelineTab({ db, s }: P) {
  const [filter, setFilter] = React.useState('ALL');
  const items = React.useMemo(() => {
    const out: { at: string; kind: string; title: string; detail?: string; by?: string }[] = [];
    out.push({ at: s.createdAt, kind: 'PROFILE', title: 'Registered for the assessment', detail: `Lead source: ${SOURCE_LABEL[s.leadSource]}` });
    const payIds = new Set<string>(), attIds = new Set<string>(), revIds = new Set<string>();
    db.payments.filter((p) => p.studentId === s.id).forEach((p) => {
      payIds.add(p.id);
      out.push({ at: p.createdAt, kind: 'PAYMENT', title: 'Payment order created', detail: `${p.orderId} · ${inr(p.amountPaise)}` });
      if (p.capturedAt) out.push({ at: p.capturedAt, kind: 'PAYMENT', title: 'Payment captured and verified', detail: p.gatewayPaymentId });
      if (p.status === 'FAILED') out.push({ at: p.createdAt, kind: 'PAYMENT', title: 'Payment failed', detail: p.orderId });
      if (p.refundedAt) out.push({ at: p.refundedAt, kind: 'PAYMENT', title: 'Payment refunded', detail: p.refundReason });
    });
    s.access?.extensions.forEach((x) => out.push({ at: x.at, kind: 'ASSESSMENT', title: `Access granted for ${x.hours} hours`, detail: x.reason, by: x.by }));
    db.attempts.filter((a) => a.studentId === s.id).forEach((a) => {
      attIds.add(a.id);
      out.push({ at: a.startedAt, kind: 'ASSESSMENT', title: 'Assessment started', detail: a.id });
      if (a.result) out.push({ at: a.result.submittedAt, kind: 'ASSESSMENT', title: `Assessment submitted, scored ${a.result.scorePct.toFixed(1)}%`, detail: a.result.autoSubmitted ? 'Auto-submitted when time ran out' : a.result.category.label });
    });
    db.events.filter((e) => e.studentId === s.id && e.severity !== 'INFO').forEach((e) => out.push({ at: e.at, kind: 'SECURITY', title: `Security event: ${titleCase(e.type)}`, detail: e.detail }));
    db.reviews.filter((r) => r.studentId === s.id).forEach((r) => {
      revIds.add(r.id);
      out.push({ at: r.openedAt, kind: 'SECURITY', title: 'Routed to manual security review' });
      if (r.appeal) out.push({ at: r.appeal.at, kind: 'SECURITY', title: 'Candidate submitted an appeal', detail: r.appeal.text });
      if (r.decidedAt) out.push({ at: r.decidedAt, kind: 'SECURITY', title: `Review decision: ${titleCase(r.status)}`, detail: r.notes, by: r.decidedBy });
    });
    db.bookings.filter((b) => b.studentId === s.id).forEach((b) => out.push({ at: b.at, kind: 'COUNSELLING', title: `Counselling session (${titleCase(b.status)})`, detail: b.outcome, by: counsellorName(db, b.counsellorId) }));
    db.enrollments.filter((e) => e.studentId === s.id).forEach((e) => out.push({ at: e.startedAt, kind: 'TRAINING', title: `Enrolled in ${e.program}`, detail: titleCase(e.status) }));
    db.applications.filter((a) => a.studentId === s.id).forEach((a) => { const job = db.jobs.find((j) => j.id === a.jobId); out.push({ at: a.updatedAt, kind: 'PLACEMENT', title: `Application: ${titleCase(a.stage)}`, detail: `${job?.title ?? a.jobId} at ${db.companies.find((c) => c.id === job?.companyId)?.name ?? 'employer'}` }); });
    db.notifications.filter((n) => n.studentId === s.id && n.sentAt).forEach((n) => out.push({ at: n.sentAt!, kind: 'MESSAGE', title: `${n.channel === 'WHATSAPP' ? 'WhatsApp' : 'Email'} ${n.status === 'FAILED' ? 'failed' : 'sent'} (simulated)`, detail: db.templates.find((t) => t.key === n.template)?.name ?? n.template }));
    s.notes.forEach((n) => out.push({ at: n.at, kind: 'NOTE', title: `${titleCase(n.kind)} note`, detail: n.text, by: n.by }));
    db.tagHistory.filter((h) => h.studentId === s.id).forEach((h) => out.push({ at: h.at, kind: 'TAG', title: `Tag ${h.action.toLowerCase()}: ${tagMeta(db, h.tag).label}`, detail: h.reason, by: h.by }));
    db.audit.filter((a) => a.entityId && (a.entityId === s.id || payIds.has(a.entityId) || attIds.has(a.entityId) || revIds.has(a.entityId))).forEach((a) => out.push({ at: a.at, kind: 'AUDIT', title: `Audit: ${titleCase(a.action)}`, detail: a.detail, by: `${a.actor} (${a.role})` }));
    return out.filter((x) => x.at).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  }, [db, s]);
  const kinds = ['ALL', ...new Set(items.map((i) => i.kind))];
  const shown = items.filter((i) => filter === 'ALL' || i.kind === filter);
  const tone: Record<string, 'green' | 'blue' | 'red' | 'amber' | 'purple' | 'slate' | 'indigo' | 'brand' | 'neutral'> = { PAYMENT: 'green', ASSESSMENT: 'blue', SECURITY: 'red', COUNSELLING: 'purple', TRAINING: 'indigo', PLACEMENT: 'brand', MESSAGE: 'slate', NOTE: 'amber', TAG: 'neutral', AUDIT: 'slate', PROFILE: 'neutral' };
  return (
    <Card>
      <CardHeader title="Activity timeline" description={`${items.length} recorded events across payments, assessment, security, CRM and communication`}
        action={<Select aria-label="Filter timeline" className="h-9 w-auto py-0 text-[13px]" value={filter} onChange={(e) => setFilter(e.target.value)}>{kinds.map((k) => <option key={k} value={k}>{k === 'ALL' ? 'All activity' : titleCase(k)}</option>)}</Select>} />
      <CardBody>
        <ol className="relative space-y-4 border-l border-line pl-5">
          {shown.slice(0, 150).map((i, k) => (
            <li key={k} className="relative">
              <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-ink ring-4 ring-white" aria-hidden />
              <p className="flex flex-wrap items-center gap-2 text-[13px]"><span className="font-medium text-ink-900">{i.title}</span><Badge tone={tone[i.kind] ?? 'neutral'}>{titleCase(i.kind)}</Badge></p>
              {i.detail && <p className="mt-0.5 text-[13px] text-ink-500">{i.detail}</p>}
              <p className="mt-0.5 text-[11.5px] text-ink-400">{fmtDateTime(i.at)}{i.by ? ` · ${i.by}` : ''}</p>
            </li>
          ))}
        </ol>
        {shown.length > 150 && <p className="mt-4 text-[12px] text-ink-400">Showing the latest 150 of {shown.length} events.</p>}
      </CardBody>
    </Card>
  );
}
