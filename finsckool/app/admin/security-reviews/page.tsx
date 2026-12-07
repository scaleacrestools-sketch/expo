'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, ClipboardCheck, ExternalLink, Eye, EyeOff, FileWarning, MessageSquareWarning, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import type { SecurityReview } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, DemoBadge, EmptyState, Field, KeyValue, PageHeader, PageSkeleton, SampleDataNote, Select, StatCard, StatusBadge, Tabs, Textarea, useToast } from '@/components/ui';
import { SEVERITY_RANK, SOURCE_LABEL, SeverityBadge, eventLabel, worstSeverity } from '@/components/ops/shared';
import { api, useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { applyAccessGrant, decideReview } from '@/services/mock/actions';
import { resolveAppeal } from '@/services/mock/actions-ops';
import { cn, fmtDateTime, fmtDuration, fmtTime, relTime } from '@/lib/utils';

type QueueFilter = 'pending' | 'appeals' | 'decided' | 'all';
const DECISION_LABEL: Record<SecurityReview['status'], string> = { PENDING: 'Awaiting decision', APPROVED: 'Assessment approved', REASSESSMENT: 'Reassessment allowed', INVALIDATED: 'Attempt invalidated' };

export default function SecurityReviewsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const params = useSearchParams(); const router = useRouter(); const pathname = usePathname();
  const [filter, setFilter] = React.useState<QueueFilter>('pending');
  const [notes, setNotes] = React.useState('');
  const [hours, setHours] = React.useState(24);
  const [showScore, setShowScore] = React.useState(false);
  const [confirmInvalidate, setConfirmInvalidate] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [appealText, setAppealText] = React.useState('');
  const [revise, setRevise] = React.useState(false);
  const selectedId = params.get('review');
  const select = (id: string) => { const n = new URLSearchParams(params.toString()); n.set('review', id); router.replace(`${pathname}?${n.toString()}`, { scroll: false }); };
  React.useEffect(() => { setNotes(''); setShowScore(false); setAppealText(''); setRevise(false); }, [selectedId]);

  if (!db) return <PageSkeleton />;
  const reviews = [...db.reviews].sort((a, b) => Date.parse(b.openedAt) - Date.parse(a.openedAt));
  const counts = { pending: reviews.filter((r) => r.status === 'PENDING').length, appeals: reviews.filter((r) => r.appeal?.status === 'OPEN').length, decided: reviews.filter((r) => r.status !== 'PENDING').length, all: reviews.length };
  const queue = reviews.filter((r) => filter === 'all' ? true : filter === 'pending' ? r.status === 'PENDING' : filter === 'appeals' ? r.appeal?.status === 'OPEN' : r.status !== 'PENDING');
  const review = reviews.find((r) => r.id === selectedId) ?? queue[0];
  const student = review ? db.students.find((s) => s.id === review.studentId) : undefined;
  const attempt = review?.attemptId ? db.attempts.find((a) => a.id === review.attemptId) : undefined;
  const events = review?.attemptId ? db.events.filter((e) => e.attemptId === review.attemptId).sort((a, b) => Date.parse(a.at) - Date.parse(b.at)) : [];
  const weighty = events.filter((e) => SEVERITY_RANK[e.severity] >= 2);
  const aiOnly = events.filter((e) => e.source === 'AI_SAMPLE');
  const canDecide = !!review && (review.status === 'PENDING' || revise);
  const notesOk = notes.trim().length >= 10;

  const decide = (decision: 'APPROVED' | 'INVALIDATED') => {
    if (!review || !notesOk) return;
    decideReview(review.id, decision, notes.trim(), actor);
    toast(decision === 'APPROVED' ? { tone: 'success', title: 'Assessment approved', description: 'The report has been released to the candidate.' } : { tone: 'warning', title: 'Attempt invalidated', description: 'The decision and your notes are recorded. The candidate can appeal.' });
    setNotes(''); setRevise(false);
  };
  const reassess = async () => {
    if (!review || !student || !notesOk) return;
    setBusy(true);
    // The new access window is signed by the server; the browser cannot mint one.
    const r = await api<{ token: string; start: string; expiry: string; kind: 'EXTENSION' | 'REASSESSMENT'; hours: number; reason: string }>('/api/assessment-access/extend', { candidateId: student.id, kind: 'REASSESSMENT', hours, reason: notes.trim() });
    setBusy(false);
    if (!r.ok) { toast({ tone: 'error', title: 'Reassessment was not granted', description: r.message }); return; }
    decideReview(review.id, 'REASSESSMENT', notes.trim(), actor);
    applyAccessGrant(student.id, r.data, actor);
    toast({ tone: 'success', title: 'Reassessment granted', description: `New access is open until ${fmtDateTime(r.data.expiry)}.` });
    setNotes(''); setRevise(false);
  };

  return (
    <div>
      <PageHeader eyebrow="Security" title="Security reviews" description="Flagged attempts wait here for a human decision. The candidate's report stays on hold until a reviewer decides."
        actions={<DemoBadge label="Demo mode · sample evidence" />} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Awaiting decision" value={counts.pending} icon={ClipboardCheck} tone="brand" />
        <StatCard label="Open appeals" value={counts.appeals} icon={MessageSquareWarning} tone="purple" />
        <StatCard label="Approved or reassessed" value={reviews.filter((r) => r.status === 'APPROVED' || r.status === 'REASSESSMENT').length} icon={ShieldCheck} tone="green" />
        <StatCard label="Invalidated" value={reviews.filter((r) => r.status === 'INVALIDATED').length} icon={XCircle} tone="red" hint="Only with documented evidence" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        <Card className="h-fit overflow-hidden">
          <Tabs className="px-2" value={filter} onChange={(v) => setFilter(v as QueueFilter)} tabs={[{ value: 'pending', label: 'Pending', count: counts.pending }, { value: 'appeals', label: 'Appeals', count: counts.appeals }, { value: 'decided', label: 'Decided' }, { value: 'all', label: 'All' }]} />
          {queue.length ? (
            <ul className="scroll-thin max-h-[640px] divide-y divide-line overflow-y-auto" aria-label="Review queue">
              {queue.map((r) => {
                const s = db.students.find((x) => x.id === r.studentId); const ev = db.events.filter((e) => e.attemptId === r.attemptId && r.attemptId); const worst = worstSeverity(ev);
                return (
                  <li key={r.id}>
                    <button onClick={() => select(r.id)} aria-current={review?.id === r.id} data-testid={`review-${r.id}`} className={cn('block w-full px-4 py-3 text-left transition hover:bg-surface', review?.id === r.id && 'bg-brand-50 hover:bg-brand-50')}>
                      <div className="flex items-start justify-between gap-2"><p className="truncate text-sm font-semibold text-ink-900">{s?.name ?? r.studentId}</p><StatusBadge status={r.status} /></div>
                      <p className="tabular mt-0.5 text-[11.5px] text-ink-400">{r.studentId} · opened {relTime(r.openedAt)}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Badge tone="neutral">{ev.length} event{ev.length === 1 ? '' : 's'}</Badge>
                        {worst && <SeverityBadge severity={worst} />}
                        {r.appeal && <Badge tone={r.appeal.status === 'OPEN' ? 'purple' : 'slate'}>{r.appeal.status === 'OPEN' ? 'Appeal open' : 'Appeal resolved'}</Badge>}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <EmptyState icon={ShieldCheck} title="Nothing in this queue" description="Flagged attempts and candidate appeals appear here." />}
        </Card>

        {!review ? <Card><EmptyState icon={ClipboardCheck} title="Select a review" description="Choose an attempt from the queue to see its events and record a decision." /></Card> : (
          <div className="min-w-0 space-y-5">
            <Card>
              <CardBody>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-ink-900">{student?.name ?? review.studentId}</h2>
                    <p className="tabular text-[13px] text-ink-500">{review.studentId}{student ? ` · ${student.email}` : ''}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={review.status} label={DECISION_LABEL[review.status]} />
                    <Link href={`/admin/candidates/${review.studentId}`} className="inline-flex items-center gap-1 text-[13px] font-medium text-ink-900 underline-offset-2 hover:underline">Candidate profile<ExternalLink className="h-3.5 w-3.5" /></Link>
                  </div>
                </div>
                <div className="mt-5">
                  <KeyValue cols={3} items={[
                    ['Review opened', fmtDateTime(review.openedAt)],
                    ['Attempt started', attempt ? fmtDateTime(attempt.startedAt) : 'No attempt on record'],
                    ['Submitted', attempt?.result ? `${fmtDateTime(attempt.result.submittedAt)}${attempt.result.autoSubmitted ? ' (auto-submitted)' : ''}` : 'Not submitted'],
                    ['Time taken', attempt?.result ? fmtDuration(attempt.result.timeTakenSec) : 'Not available'],
                    ['Events logged', `${events.length} total, ${weighty.length} medium or above`],
                    ['Provisional score', attempt?.result ? (
                      <span key="s" className="inline-flex items-center gap-2">
                        {showScore ? <span className="tabular" data-testid="provisional-score">{attempt.result.scorePct}%</span> : <span className="text-ink-400">Hidden</span>}
                        <button onClick={() => setShowScore((v) => !v)} className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-500 underline-offset-2 hover:text-ink hover:underline">{showScore ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}{showScore ? 'Hide' : 'Show'}</button>
                      </span>
                    ) : 'Not available'],
                  ]} />
                </div>
                <p className="mt-4 text-[12.5px] text-ink-400">The score is hidden by default so it does not influence the security decision. A review never changes the score.</p>
              </CardBody>
            </Card>

            {review.appeal && (
              <Card className="border-violet-200">
                <CardHeader title="Candidate appeal" description={`Submitted ${fmtDateTime(review.appeal.at)}`} action={<Badge tone={review.appeal.status === 'OPEN' ? 'purple' : 'slate'} dot>{review.appeal.status === 'OPEN' ? 'Open' : 'Resolved'}</Badge>} />
                <CardBody>
                  <blockquote className="rounded-lg bg-review-soft px-4 py-3 text-sm leading-relaxed text-ink-900">{review.appeal.text}</blockquote>
                  {review.appeal.status === 'RESOLVED' ? <p className="mt-3 text-[13px] text-ink-700"><span className="font-semibold text-ink-900">Resolution: </span>{review.appeal.resolution}</p> : (
                    <div className="mt-4">
                      <p className="text-[13px] text-ink-500">Recording a decision below resolves this appeal with your notes. To reply without changing the decision, write a resolution here.</p>
                      <Field label="Appeal resolution" className="mt-3" hint="At least 10 characters. The candidate sees this text."><Textarea rows={2} value={appealText} onChange={(e) => setAppealText(e.target.value)} placeholder="Explain what was checked and what happens next." /></Field>
                      <Button variant="outline" size="sm" className="mt-3" disabled={appealText.trim().length < 10} onClick={() => { resolveAppeal(review.id, appealText.trim(), actor); setAppealText(''); toast({ tone: 'success', title: 'Appeal resolved', description: 'The resolution has been recorded.' }); }}>Resolve appeal only</Button>
                    </div>
                  )}
                </CardBody>
              </Card>
            )}

            <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
              <Card>
                <CardHeader title="Attempt timeline" description="Events in the order they were logged, with minutes into the attempt" />
                {events.length ? (
                  <ol className="px-5 py-4">
                    {events.map((e, i) => {
                      const min = attempt ? Math.max(0, Math.round((Date.parse(e.at) - Date.parse(attempt.startedAt)) / 60000)) : null;
                      return (
                        <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
                          {i < events.length - 1 && <span className="absolute left-[7px] top-4 h-full w-px bg-line" aria-hidden />}
                          <span className={cn('relative mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-2 border-white ring-1', SEVERITY_RANK[e.severity] >= 3 ? 'bg-danger ring-danger' : SEVERITY_RANK[e.severity] === 2 ? 'bg-warning ring-warning' : 'bg-line ring-ink-300')} aria-hidden />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="text-sm font-semibold text-ink-900">{eventLabel(e.type)}</span><SeverityBadge severity={e.severity} /><Badge tone={e.source === 'AI_SAMPLE' ? 'purple' : e.source === 'SYSTEM' ? 'indigo' : 'slate'}>{SOURCE_LABEL[e.source]}</Badge></div>
                            {e.detail && <p className="mt-0.5 text-[13px] text-ink-500">{e.detail}</p>}
                            <p className="tabular mt-0.5 text-[11.5px] text-ink-400">{fmtTime(e.at)}{min != null ? ` · minute ${min}` : ''}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                ) : <EmptyState icon={FileWarning} title="No events on this attempt" description="This review was opened from a candidate appeal or a manual request." />}
              </Card>

              <div className="space-y-5">
                <Card>
                  <CardHeader title="Evidence" />
                  <CardBody className="space-y-3 text-[13px] leading-relaxed text-ink-700">
                    <ul className="space-y-2">
                      <li className="flex justify-between gap-3"><span>Event log entries</span><span className="tabular font-semibold text-ink-900">{events.length}</span></li>
                      <li className="flex justify-between gap-3"><span>Browser or server detections</span><span className="tabular font-semibold text-ink-900">{events.length - aiOnly.length}</span></li>
                      <li className="flex justify-between gap-3"><span>AI signals (sample, unverified)</span><span className="tabular font-semibold text-ink-900">{aiOnly.length}</span></li>
                      <li className="flex justify-between gap-3"><span>Webcam snapshots or audio clips</span><span className="font-semibold text-ink-900">None stored</span></li>
                    </ul>
                    <Alert tone="info">This preview does not record or store webcam frames or audio, so the event log is the only evidence. In production, snapshots are encrypted, visible only to security reviewers and deleted after {db.settings.proctoring.retentionDays} days.</Alert>
                    {aiOnly.length > 0 && <Alert tone="warning" title="AI signals are not proof">An automated signal about a face, phone or background voice can be wrong. Treat it as a prompt to look at the rest of the evidence, and do not invalidate on that basis alone.</Alert>}
                  </CardBody>
                </Card>
                {attempt?.deviceCheck && (
                  <Card>
                    <CardHeader title="Device verification" description="Checks completed before the attempt" />
                    <CardBody><div className="flex flex-wrap gap-1.5">{Object.entries(attempt.deviceCheck).map(([k, v]) => <Badge key={k} tone={v === 'pass' ? 'green' : v === 'warn' ? 'amber' : v === 'fail' ? 'red' : 'slate'}>{k}: {v}</Badge>)}</div></CardBody>
                  </Card>
                )}
              </div>
            </div>

            <Card>
              <CardHeader title="Decision" description={review.status === 'PENDING' ? 'Choose the outcome and record your reasoning. Notes are mandatory and are written to the audit log.' : `Decided ${fmtDateTime(review.decidedAt)} by ${review.decidedBy ?? 'a reviewer'}`}
                action={(review.status === 'APPROVED' || review.status === 'INVALIDATED') && !revise ? <Button size="sm" variant="outline" onClick={() => setRevise(true)}><RotateCcw className="h-3.5 w-3.5" />Revise decision</Button> : undefined} />
              <CardBody>
                {review.status !== 'PENDING' && (
                  <div className="mb-4 rounded-lg border border-line bg-surface/60 p-4">
                    <div className="flex flex-wrap items-center gap-2"><StatusBadge status={review.status} label={DECISION_LABEL[review.status]} /><span className="text-[13px] text-ink-500">by {review.decidedBy}</span></div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-900" data-testid="decision-notes">{review.notes}</p>
                  </div>
                )}
                {canDecide && (
                  <>
                    <Field label="Reviewer notes" required hint="At least 10 characters. State what you checked and why you reached this decision." error={notes.length > 0 && !notesOk ? 'Please write at least 10 characters.' : undefined}>
                      <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="For example: three tab switches of under 30 seconds, no other signals, candidate reported a notification pop-up." data-testid="review-notes" />
                    </Field>
                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                      <div className="flex flex-col rounded-xl border border-line p-4">
                        <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><CheckCircle2 className="h-4 w-4 text-success" />Approve assessment</p>
                        <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-ink-500">The events do not show misconduct. The score stands and the report is released.</p>
                        <Button variant="dark" size="sm" className="mt-3" disabled={!notesOk || busy} onClick={() => decide('APPROVED')} data-testid="decide-approve">Approve and release report</Button>
                      </div>
                      <div className="flex flex-col rounded-xl border border-line p-4">
                        <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><RotateCcw className="h-4 w-4 text-review" />Allow reassessment</p>
                        <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-ink-500">Use for technical failures or inconclusive evidence. The candidate gets a fresh attempt at no cost.</p>
                        <label className="mt-3 flex items-center justify-between gap-2 text-[12.5px] text-ink-500">New access window
                          <Select aria-label="Reassessment access window" className="h-8 w-28 py-0 text-[13px]" value={hours} onChange={(e) => setHours(Number(e.target.value))}>{[24, 48, 72, 168].map((h) => <option key={h} value={h}>{h} hours</option>)}</Select>
                        </label>
                        <Button variant="outline" size="sm" className="mt-2" disabled={!notesOk || busy || !student} loading={busy} onClick={reassess} data-testid="decide-reassess">Grant reassessment</Button>
                      </div>
                      <div className="flex flex-col rounded-xl border border-line p-4">
                        <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><XCircle className="h-4 w-4 text-danger" />Invalidate attempt</p>
                        <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-ink-500">Only when the documented evidence clearly supports it. The candidate is told and can appeal.</p>
                        <Button variant="danger" size="sm" className="mt-3" disabled={!notesOk || busy} onClick={() => setConfirmInvalidate(true)} data-testid="decide-invalidate">Invalidate attempt</Button>
                      </div>
                    </div>
                    {revise && <Button variant="ghost" size="sm" className="mt-3" onClick={() => { setRevise(false); setNotes(''); }}>Cancel revision</Button>}
                  </>
                )}
                <SampleDataNote className="mt-4" />
              </CardBody>
            </Card>
          </div>
        )}
      </div>

      <ConfirmDialog open={confirmInvalidate} onClose={() => setConfirmInvalidate(false)} onConfirm={() => decide('INVALIDATED')} tone="danger" confirmLabel="Invalidate attempt"
        title="Invalidate this attempt?" description="This records that the attempt does not count. It must be supported by the documented evidence, not by an automated signal alone.">
        <p className="rounded-lg bg-surface px-3 py-2 text-[13px] text-ink-700">{notes.trim()}</p>
      </ConfirmDialog>
    </div>
  );
}
