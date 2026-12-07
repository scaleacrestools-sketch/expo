'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import type { SecurityReview } from '@/types';
import { Alert, Button, Card, DemoBadge, Dialog, Field, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Section, Select, StatusBadge, Tabs, Textarea, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { CandidateCell, SEVERITY_RANK, SeverityBadge, worstSeverity } from '@/components/ops/shared';
import { EventTimeline, Rows } from '@/components/admin/ops/event-timeline';
import { api, useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { applyAccessGrant, decideReview } from '@/services/mock/actions';
import { requestAdditionalReview, resolveAppeal } from '@/services/mock/actions-ops';
import { fmtDateTime, fmtDuration, relTime } from '@/lib/utils';

const TABS = ['queue', 'reassessment'] as const;
const DECISION_LABEL: Record<SecurityReview['status'], string> = { PENDING: 'Awaiting decision', APPROVED: 'Approved', REASSESSMENT: 'Reassessment allowed', INVALIDATED: 'Invalidated' };
const EVIDENCE_SLOTS = ['Webcam snapshot', 'Webcam snapshot', 'Screen capture', 'Audio clip'];
const requestState = (r: SecurityReview) => (r.status === 'REASSESSMENT' ? 'Granted' : r.appeal?.status === 'OPEN' ? 'Open' : 'Closed');

export default function SecurityReviewsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const params = useSearchParams(); const router = useRouter(); const pathname = usePathname();
  const [tab, setTab] = useTab(TABS);
  const [notes, setNotes] = React.useState('');
  const [hours, setHours] = React.useState(24);
  const [showScore, setShowScore] = React.useState(false);
  const [invalidateOpen, setInvalidateOpen] = React.useState(false);
  const [reason, setReason] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [appealText, setAppealText] = React.useState('');
  const [revise, setRevise] = React.useState(false);
  const selectedId = params.get('review');
  const go = (id: string | null) => { const n = new URLSearchParams(params.toString()); if (id) n.set('review', id); else n.delete('review'); const qs = n.toString(); router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: true }); };
  React.useEffect(() => { setNotes(''); setShowScore(false); setAppealText(''); setRevise(false); setReason(''); }, [selectedId]);

  if (!db) return <PageSkeleton />;
  const students = new Map(db.students.map((s) => [s.id, s]));
  const eventsOf = (r: SecurityReview) => (r.attemptId ? db.events.filter((e) => e.attemptId === r.attemptId) : []);
  const reviews = db.reviews;
  const pending = reviews.filter((r) => r.status === 'PENDING');
  const requests = reviews.filter((r) => r.appeal || r.status === 'REASSESSMENT');
  const review = selectedId ? reviews.find((r) => r.id === selectedId) : undefined;

  // ------------------------------------------------------------------ review detail
  if (review) {
    const student = students.get(review.studentId);
    const attempt = review.attemptId ? db.attempts.find((a) => a.id === review.attemptId) : undefined;
    const events = eventsOf(review).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    const weighty = events.filter((e) => SEVERITY_RANK[e.severity] >= 2).length;
    const ai = events.filter((e) => e.source === 'AI_SAMPLE').length;
    const canDecide = review.status === 'PENDING' || revise;
    const notesOk = notes.trim().length >= 10;
    const done = () => { setNotes(''); setRevise(false); };

    const approve = () => { decideReview(review.id, 'APPROVED', notes.trim(), actor); toast({ tone: 'success', title: 'Assessment approved', description: 'The report has been released to the candidate.' }); done(); };
    const invalidate = () => { decideReview(review.id, 'INVALIDATED', reason.trim(), actor); setInvalidateOpen(false); toast({ tone: 'warning', title: 'Attempt invalidated', description: 'The reason is recorded. The candidate can appeal.' }); done(); };
    const escalate = () => { requestAdditionalReview(review.id, notes.trim(), actor); toast({ tone: 'success', title: 'Additional review requested', description: 'The review stays open for a second reviewer. The report remains on hold.' }); done(); };
    const reassess = async () => {
      if (!student) return;
      setBusy(true);
      // The new access window is signed by the server; the browser cannot mint one.
      const r = await api<{ token: string; start: string; expiry: string; kind: 'EXTENSION' | 'REASSESSMENT'; hours: number; reason: string }>('/api/assessment-access/extend', { candidateId: student.id, kind: 'REASSESSMENT', hours, reason: notes.trim() });
      setBusy(false);
      if (!r.ok) { toast({ tone: 'error', title: 'Reassessment was not granted', description: r.message }); return; }
      decideReview(review.id, 'REASSESSMENT', notes.trim(), actor);
      applyAccessGrant(student.id, r.data, actor);
      toast({ tone: 'success', title: 'Reassessment granted', description: `New access is open until ${fmtDateTime(r.data.expiry)}.` });
      done();
    };

    return (
      <div data-testid="review-detail">
        <button onClick={() => go(null)} className="mb-3 inline-flex items-center gap-1.5 text-[13px] text-ink-500 hover:text-ink-900"><ArrowLeft className="h-3.5 w-3.5" />Proctoring reviews</button>
        <PageHeader title={student?.name ?? review.studentId} description={`${review.studentId}${student ? ` · ${student.email}` : ''} · review opened ${fmtDateTime(review.openedAt)}`}
          actions={<><StatusBadge status={review.status} label={DECISION_LABEL[review.status]} /><DemoBadge label="Demo · sample evidence" /><Link href={`/admin/candidates/${review.studentId}`} className={buttonClass('outline', 'sm')}>Candidate profile</Link></>} />

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 space-y-4">
            <Section title="Event timeline" description="In the order logged, with minutes into the attempt." flush>
              <EventTimeline events={events} attempt={attempt} emptyDescription="This review was opened from a candidate request or by a staff member." />
            </Section>

            <Section title="Evidence" description="Visible to security reviewers only." actions={<DemoBadge label="Placeholders · nothing captured in demo" />}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {EVIDENCE_SLOTS.map((label, i) => (
                  <div key={i} className="flex aspect-[4/3] flex-col items-center justify-center rounded-md border border-dashed border-line-strong bg-surface px-2 text-center" data-testid="evidence-placeholder">
                    <p className="text-[12px] font-medium text-ink-700">{label}</p>
                    <p className="mt-0.5 text-[11px] text-ink-400">Demo placeholder</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-ink-500">This demo does not record or store webcam frames, screen captures or audio, so the event log above is the only evidence. In production, captures are encrypted, shown here to reviewers and deleted after {db.settings.proctoring.retentionDays} days.</p>
            </Section>

            {review.appeal && (
              <Section title="Candidate request" description={`Submitted ${fmtDateTime(review.appeal.at)}`} actions={<StatusBadge status={review.appeal.status === 'OPEN' ? 'PENDING' : 'REVIEWED'} label={review.appeal.status === 'OPEN' ? 'Open' : 'Resolved'} />}>
                <p className="border-l-2 border-line-strong pl-3 text-[13.5px] leading-relaxed text-ink-900">{review.appeal.text}</p>
                {review.appeal.status === 'RESOLVED' ? <p className="mt-3 text-[13px] text-ink-700"><span className="font-medium text-ink-900">Resolution: </span>{review.appeal.resolution}</p> : (
                  <div className="mt-4">
                    <Field label="Reply without changing the decision" hint="At least 10 characters. The candidate sees this text. Recording a decision also resolves the request."><Textarea rows={2} value={appealText} onChange={(e) => setAppealText(e.target.value)} placeholder="Explain what was checked and what happens next." /></Field>
                    <Button variant="outline" size="sm" className="mt-2" disabled={appealText.trim().length < 10} onClick={() => { resolveAppeal(review.id, appealText.trim(), actor); setAppealText(''); toast({ tone: 'success', title: 'Request resolved', description: 'The resolution has been recorded.' }); }}>Resolve request</Button>
                  </div>
                )}
              </Section>
            )}
          </div>

          <div className="space-y-4 xl:sticky xl:top-20">
            <Section title="Attempt">
              <Rows items={[
                ['Started', attempt ? fmtDateTime(attempt.startedAt) : 'No attempt on record'],
                ['Submitted', attempt?.result ? `${fmtDateTime(attempt.result.submittedAt)}${attempt.result.autoSubmitted ? ' (auto)' : ''}` : 'Not submitted'],
                ['Time taken', attempt?.result ? fmtDuration(attempt.result.timeTakenSec) : 'Not available'],
                ['Events', `${events.length} logged, ${weighty} medium or above`],
                ['AI signals (sample)', String(ai)],
                ['Provisional score', attempt?.result ? <span key="s" className="inline-flex items-center gap-2">{showScore ? <span className="tabular" data-testid="provisional-score">{attempt.result.scorePct}%</span> : <span className="font-normal text-ink-400">Hidden</span>}<button onClick={() => setShowScore((v) => !v)} className="link text-[12px]">{showScore ? 'Hide' : 'Show'}</button></span> : 'Not available'],
              ]} />
              <p className="mt-2 text-[12px] leading-relaxed text-ink-400">The score is hidden by default so it does not influence the decision. A review never changes the score.</p>
            </Section>

            <Section title="Decision" description={review.status === 'PENDING' ? 'A human decision is required.' : `Decided ${fmtDateTime(review.decidedAt)} by ${review.decidedBy ?? 'a reviewer'}`}
              actions={(review.status === 'APPROVED' || review.status === 'INVALIDATED') && !revise ? <Button size="sm" variant="outline" onClick={() => setRevise(true)}>Revise</Button> : undefined}>
              <p className="mb-3 text-[12.5px] leading-relaxed text-ink-500" data-testid="ai-not-proof">Automated flags, including AI signals, are prompts to look closer. They are never proof of misconduct, and no attempt is failed without a reviewer's written decision.</p>
              {review.escalation && review.status === 'PENDING' && (
                <Alert tone="info" title="Additional review requested" className="mb-3">{review.escalation.by}, {relTime(review.escalation.at)}: {review.escalation.note}</Alert>
              )}
              {review.status !== 'PENDING' && (
                <div className="mb-3 rounded-md border border-line bg-surface px-3 py-2.5">
                  <p className="text-[12px] text-ink-500">{DECISION_LABEL[review.status]} by {review.decidedBy}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-900" data-testid="decision-notes">{review.notes}</p>
                </div>
              )}
              {canDecide && (
                <>
                  <Field label="Reviewer notes" required hint="At least 10 characters. State what you checked and why." error={notes.length > 0 && !notesOk ? 'Please write at least 10 characters.' : undefined}>
                    <Textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="For example: three tab switches under 30 seconds, no other signals, candidate reported a notification pop-up." data-testid="review-notes" />
                  </Field>
                  <div className="mt-3 space-y-2">
                    <Button variant="dark" className="w-full" disabled={!notesOk || busy} onClick={approve} data-testid="decide-approve">Approve and release report</Button>
                    <Button variant="outline" className="w-full" disabled={!notesOk || busy || review.status !== 'PENDING'} onClick={escalate} data-testid="decide-escalate">Request additional review</Button>
                    <div className="flex gap-2">
                      <Button variant="outline" className="min-w-0 flex-1" disabled={!notesOk || busy || !student} loading={busy} onClick={reassess} data-testid="decide-reassess">Allow reassessment</Button>
                      <Select aria-label="Reassessment access window" className="w-[116px] shrink-0" value={hours} onChange={(e) => setHours(Number(e.target.value))}>{[24, 48, 72, 168].map((h) => <option key={h} value={h}>{h} hours</option>)}</Select>
                    </div>
                    <Button variant="danger" className="w-full" disabled={busy} onClick={() => { setReason(notes.trim()); setInvalidateOpen(true); }} data-testid="decide-invalidate">Invalidate attempt</Button>
                  </div>
                  {revise && <Button variant="ghost" size="sm" className="mt-2" onClick={done}>Cancel revision</Button>}
                </>
              )}
            </Section>
          </div>
        </div>
        <SampleDataNote className="mt-4" />

        <Dialog open={invalidateOpen} onClose={() => setInvalidateOpen(false)} size="sm" title="Invalidate this attempt?" description="The attempt will not count. This must rest on documented evidence, not on an automated signal alone. The candidate is told and can appeal."
          footer={<><Button variant="outline" onClick={() => setInvalidateOpen(false)}>Cancel</Button><Button variant="danger" disabled={reason.trim().length < 10} onClick={invalidate} data-testid="confirm-invalidate">Invalidate attempt</Button></>}>
          <Field label="Reason" required hint="At least 10 characters. Written to the audit log and shown to the candidate.">
            <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe the evidence that supports invalidation." data-testid="invalidate-reason" />
          </Field>
        </Dialog>
      </div>
    );
  }

  // ------------------------------------------------------------------ queues
  const queueCols: Column<SecurityReview>[] = [
    { key: 'candidate', header: 'Candidate', locked: true, cell: (r) => <span data-testid={`review-${r.id}`}><CandidateCell student={students.get(r.studentId)} id={r.studentId} /></span>, sort: (r) => students.get(r.studentId)?.name ?? '', csv: (r) => `${students.get(r.studentId)?.name ?? ''} (${r.studentId})` },
    { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} label={DECISION_LABEL[r.status]} />, sort: (r) => r.status, csv: (r) => DECISION_LABEL[r.status] },
    { key: 'opened', header: 'Opened', cell: (r) => <span className="tabular whitespace-nowrap">{fmtDateTime(r.openedAt)}</span>, sort: (r) => Date.parse(r.openedAt), csv: (r) => r.openedAt },
    { key: 'events', header: 'Events', align: 'right', cell: (r) => <span className="tabular">{eventsOf(r).length}</span>, sort: (r) => eventsOf(r).length },
    { key: 'worst', header: 'Highest severity', cell: (r) => { const w = worstSeverity(eventsOf(r)); return w ? <SeverityBadge severity={w} /> : <span className="text-ink-400">None</span>; }, sort: (r) => { const w = worstSeverity(eventsOf(r)); return w ? SEVERITY_RANK[w] : -1; } },
    { key: 'ai', header: 'AI signals', align: 'right', cell: (r) => { const n = eventsOf(r).filter((e) => e.source === 'AI_SAMPLE').length; return <span className={n ? 'tabular' : 'tabular text-ink-400'}>{n}</span>; }, sort: (r) => eventsOf(r).filter((e) => e.source === 'AI_SAMPLE').length },
    { key: 'note', header: 'Notes', cell: (r) => <span className="text-ink-500">{r.appeal?.status === 'OPEN' ? 'Candidate request open' : r.escalation && r.status === 'PENDING' ? 'Second review requested' : ''}</span>, csv: (r) => (r.appeal?.status === 'OPEN' ? 'Candidate request open' : r.escalation ? 'Second review requested' : '') },
    { key: 'decided', header: 'Decided by', cell: (r) => r.decidedBy ? <span className="whitespace-nowrap">{r.decidedBy}</span> : <span className="text-ink-400">Not decided</span>, sort: (r) => r.decidedBy ?? '', defaultHidden: false },
    { key: 'actions', header: '', align: 'right', locked: true, cell: (r) => <Button size="sm" variant={r.status === 'PENDING' ? 'dark' : 'outline'} onClick={(e) => { e.stopPropagation(); go(r.id); }}>{r.status === 'PENDING' ? 'Review' : 'View'}</Button> },
  ];
  const requestCols: Column<SecurityReview>[] = [
    { key: 'candidate', header: 'Candidate', locked: true, cell: (r) => <CandidateCell student={students.get(r.studentId)} id={r.studentId} />, sort: (r) => students.get(r.studentId)?.name ?? '', csv: (r) => `${students.get(r.studentId)?.name ?? ''} (${r.studentId})` },
    { key: 'requested', header: 'Requested', cell: (r) => <span className="tabular whitespace-nowrap">{fmtDateTime(r.appeal?.at ?? r.decidedAt ?? r.openedAt)}</span>, sort: (r) => Date.parse(r.appeal?.at ?? r.decidedAt ?? r.openedAt), csv: (r) => r.appeal?.at ?? r.decidedAt ?? r.openedAt },
    { key: 'origin', header: 'Raised by', cell: (r) => <span className="whitespace-nowrap">{r.appeal ? 'Candidate' : 'Reviewer'}</span>, sort: (r) => (r.appeal ? 'Candidate' : 'Reviewer') },
    { key: 'reason', header: 'Reason', cell: (r) => <span className="block max-w-[420px] text-ink-700">{r.appeal?.text ?? r.notes ?? ''}</span>, csv: (r) => r.appeal?.text ?? r.notes ?? '' },
    { key: 'state', header: 'Request', cell: (r) => { const s = requestState(r); return <StatusBadge status={s === 'Granted' ? 'APPROVED' : s === 'Open' ? 'PENDING' : 'REVIEW_COMPLETED'} label={s === 'Granted' ? 'Reassessment granted' : s === 'Open' ? 'Awaiting decision' : 'Closed without reassessment'} />; }, sort: requestState, csv: requestState },
    { key: 'review', header: 'Review status', cell: (r) => <span className="whitespace-nowrap text-ink-700">{DECISION_LABEL[r.status]}</span>, sort: (r) => r.status },
    { key: 'actions', header: '', align: 'right', locked: true, cell: (r) => <Button size="sm" variant={requestState(r) === 'Open' ? 'dark' : 'outline'} onClick={(e) => { e.stopPropagation(); go(r.id); }}>{requestState(r) === 'Open' ? 'Decide' : 'View'}</Button> },
  ];

  return (
    <div>
      <PageHeader title={tab === 'queue' ? 'Proctoring reviews' : 'Reassessment requests'}
        description={tab === 'queue' ? 'Flagged attempts wait here for a human decision. The candidate report stays on hold until a reviewer decides.' : 'Candidates who asked for their attempt to be looked at again, and reassessments reviewers have granted.'}
        actions={<DemoBadge label="Demo · sample evidence" />} />

      <MetricStrip className="mb-4" items={[
        { label: 'Awaiting decision', value: pending.length, hint: 'Reports on hold' },
        { label: 'Open candidate requests', value: reviews.filter((r) => r.appeal?.status === 'OPEN').length },
        { label: 'Approved', value: reviews.filter((r) => r.status === 'APPROVED').length },
        { label: 'Reassessment allowed', value: reviews.filter((r) => r.status === 'REASSESSMENT').length },
        { label: 'Invalidated', value: reviews.filter((r) => r.status === 'INVALIDATED').length, hint: 'Documented evidence only' },
      ]} />

      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as typeof TABS[number])} tabs={[{ value: 'queue', label: 'Proctoring reviews', count: pending.length }, { value: 'reassessment', label: 'Reassessment requests', count: requests.filter((r) => requestState(r) === 'Open').length }]} />

      {tab === 'queue' ? (
        <Card data-testid="review-queue">
          <DataTable rows={reviews} columns={queueCols} rowKey={(r) => r.id} exportName="proctoring-reviews" onRowClick={(r) => go(r.id)} initialSort={{ key: 'opened', dir: 'desc' }} storageKey="fsk_tbl_reviews"
            views={[{ id: 'pending', label: 'Awaiting decision', filters: { status: 'PENDING' } }, { id: 'decided', label: 'Decided', filters: { decided: 'yes' } }, { id: 'all', label: 'All reviews' }]} initialView="pending"
            search={(r) => `${students.get(r.studentId)?.name ?? ''} ${r.studentId}`} searchPlaceholder="Search candidate or ID"
            filters={[
              { key: 'status', label: 'Status', options: (Object.keys(DECISION_LABEL) as SecurityReview['status'][]).map((s) => ({ value: s, label: DECISION_LABEL[s] })), get: (r) => r.status },
              { key: 'decided', label: 'Decided', options: [{ value: 'yes', label: 'Decided' }, { value: 'no', label: 'Not decided' }], get: (r) => (r.status === 'PENDING' ? 'no' : 'yes') },
            ]}
            emptyTitle="Nothing in this queue" emptyDescription="Flagged attempts and candidate requests appear here." />
        </Card>
      ) : (
        <Card data-testid="reassessment-requests">
          <DataTable rows={requests} columns={requestCols} rowKey={(r) => r.id} exportName="reassessment-requests" onRowClick={(r) => go(r.id)} initialSort={{ key: 'requested', dir: 'desc' }}
            search={(r) => `${students.get(r.studentId)?.name ?? ''} ${r.studentId} ${r.appeal?.text ?? ''}`} searchPlaceholder="Search candidate or reason"
            filters={[{ key: 'state', label: 'Request', options: [{ value: 'Open', label: 'Awaiting decision' }, { value: 'Granted', label: 'Reassessment granted' }, { value: 'Closed', label: 'Closed without reassessment' }], get: requestState }]}
            emptyTitle="No reassessment requests" emptyDescription="Requests appear when a candidate appeals or a reviewer allows a reassessment." />
        </Card>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <SampleDataNote />
        <p className="text-[12px] text-ink-400">Automated flags are never proof. Every outcome needs a reviewer's written decision.</p>
      </div>
    </div>
  );
}
