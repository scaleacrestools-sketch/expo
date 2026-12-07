'use client';
import * as React from 'react';
import type { Attempt } from '@/types';
import { Badge, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, StatusBadge } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useDemo } from '@/services/mock/store';
import { ScorePill, StudentLink } from '@/components/dashboard/admin-core-shared';
import { AttemptDialog } from '@/components/dashboard/admin-core-dialogs';
import { fmtDateTime, fmtDuration, relTime } from '@/lib/utils';

export default function AttemptsPage() {
  const db = useDemo();
  const [view, setView] = React.useState<{ id: string; tab: 'summary' | 'questions' | 'security' } | null>(null);
  if (!db) return <PageSkeleton />;

  const byId = new Map(db.students.map((s) => [s.id, s]));
  const eventCount = new Map<string, { all: number; serious: number }>();
  db.events.forEach((e) => { if (e.severity === 'INFO') return; const c = eventCount.get(e.attemptId) ?? { all: 0, serious: 0 }; c.all++; if (e.severity === 'HIGH' || e.severity === 'CRITICAL') c.serious++; eventCount.set(e.attemptId, c); });
  const review = new Map(db.reviews.map((r) => [r.attemptId, r]));
  const rows = db.attempts;
  const submitted = rows.filter((a) => a.result);
  const avgTime = submitted.length ? submitted.reduce((x, a) => x + a.result!.timeTakenSec, 0) / submitted.length : 0;
  const answered = (a: Attempt) => Object.values(a.answers).filter((x) => x.length).length;

  const columns: Column<Attempt>[] = [
    { key: 'candidate', header: 'Candidate', sort: (a) => byId.get(a.studentId)?.name ?? '', csv: (a) => `${byId.get(a.studentId)?.name ?? 'Unknown'} (${a.studentId})`, cell: (a) => <span className="block min-w-[150px]"><StudentLink student={byId.get(a.studentId)} /></span> },
    { key: 'attempt', header: 'Attempt ID', csv: (a) => a.id, cell: (a) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{a.id}{a.sample && <Badge tone="slate" className="ml-2">Sample</Badge>}</span> },
    { key: 'status', header: 'Status', sort: (a) => a.status, csv: (a) => a.status, cell: (a) => <StatusBadge status={a.status} /> },
    { key: 'started', header: 'Started', sort: (a) => Date.parse(a.startedAt), csv: (a) => a.startedAt, cell: (a) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(a.startedAt)}</span> },
    { key: 'submitted', header: 'Submitted', sort: (a) => (a.result ? Date.parse(a.result.submittedAt) : 0), csv: (a) => a.result?.submittedAt ?? '', cell: (a) => a.result ? <span className="whitespace-nowrap text-ink-500">{fmtDateTime(a.result.submittedAt)}</span> : <span className="whitespace-nowrap text-ink-500">Deadline {relTime(a.deadline)}</span> },
    { key: 'time', header: 'Time taken', align: 'right', sort: (a) => a.result?.timeTakenSec ?? -1, csv: (a) => a.result?.timeTakenSec ?? '', cell: (a) => a.result ? <span className="text-ink-700">{fmtDuration(a.result.timeTakenSec)}{a.result.autoSubmitted && <span className="ml-1 text-[11.5px] text-ink-400">auto</span>}</span> : <span className="text-ink-300">—</span> },
    { key: 'progress', header: 'Answered', align: 'right', sort: (a) => (a.result ? a.result.totalQuestions - a.result.unanswered : answered(a)), csv: (a) => (a.result ? a.result.totalQuestions - a.result.unanswered : answered(a)), cell: (a) => <span className="text-ink-700">{a.result ? `${a.result.totalQuestions - a.result.unanswered}/${a.result.totalQuestions}` : `${answered(a)}/${a.questions.length}`}</span> },
    { key: 'score', header: 'Score', align: 'right', sort: (a) => a.result?.scorePct ?? -1, csv: (a) => a.result?.scorePct ?? '', cell: (a) => <ScorePill pct={a.result?.scorePct} /> },
    { key: 'events', header: 'Security events', align: 'right', sort: (a) => eventCount.get(a.id)?.all ?? 0, csv: (a) => eventCount.get(a.id)?.all ?? 0, cell: (a) => { const c = eventCount.get(a.id); return c ? <button className="font-medium text-ink-900 underline decoration-line underline-offset-2 hover:decoration-ink" onClick={(e) => { e.stopPropagation(); setView({ id: a.id, tab: 'security' }); }}>{c.all}{c.serious > 0 && <span className="ml-1 text-danger">({c.serious} high)</span>}</button> : <span className="text-ink-300">0</span>; } },
    { key: 'review', header: 'Review', sort: (a) => review.get(a.id)?.status ?? '', csv: (a) => review.get(a.id)?.status ?? 'NOT_REQUIRED', cell: (a) => { const r = review.get(a.id); return r ? <StatusBadge status={r.status} label={r.status === 'PENDING' ? 'Review pending' : undefined} /> : <span className="text-[12.5px] text-ink-400">Not required</span>; } },
    { key: 'actions', header: '', locked: true, cell: (a) => <button type="button" className="link whitespace-nowrap text-[13px]" onClick={(e) => { e.stopPropagation(); setView({ id: a.id, tab: a.result ? 'questions' : 'summary' }); }}>Details</button> },
  ];
  const filters: Filter<Attempt>[] = [
    { key: 'status', label: 'Status', options: [{ value: 'IN_PROGRESS', label: 'In progress' }, { value: 'SUBMITTED', label: 'Submitted' }, { value: 'INVALIDATED', label: 'Invalidated' }], get: (a) => a.status },
    { key: 'review', label: 'Review', options: [{ value: 'PENDING', label: 'Review pending' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REASSESSMENT', label: 'Reassessment' }, { value: 'INVALIDATED', label: 'Invalidated' }, { value: 'NONE', label: 'Not required' }], get: (a) => review.get(a.id)?.status ?? 'NONE' },
    { key: 'events', label: 'Events', options: [{ value: 'none', label: 'No events' }, { value: 'some', label: 'Has events' }, { value: 'serious', label: 'Has high severity' }], get: (a) => { const c = eventCount.get(a.id); return !c ? ['none'] : c.serious ? ['some', 'serious'] : ['some']; } },
    { key: 'submit', label: 'Submission', options: [{ value: 'manual', label: 'Submitted by candidate' }, { value: 'auto', label: 'Auto-submitted' }], get: (a) => (a.result ? (a.result.autoSubmitted ? 'auto' : 'manual') : undefined) },
  ];
  const current = view ? db.attempts.find((a) => a.id === view.id) ?? null : null;

  return (
    <div>
      <PageHeader title="Assessment Attempts" description="Every attempt with timing, score and security signals. Papers are generated and scored on the server." />
      <MetricStrip className="mb-4" items={[
        { label: 'Total attempts', value: rows.length, hint: `${rows.filter((a) => a.status === 'IN_PROGRESS').length} in progress now` },
        { label: 'Submitted and scored', value: submitted.length, hint: `${submitted.filter((a) => a.result!.autoSubmitted).length} auto-submitted at time out` },
        { label: 'Average time taken', value: submitted.length ? fmtDuration(avgTime) : '—', hint: `Of ${db.settings.assessment.durationMinutes} minutes allowed` },
        { label: 'Routed to manual review', value: db.reviews.length, hint: `${db.reviews.filter((r) => r.status === 'PENDING').length} awaiting a decision` },
      ]} />
      <div className="panel overflow-hidden">
        <DataTable rows={rows} columns={columns} rowKey={(a) => a.id} search={(a) => `${byId.get(a.studentId)?.name ?? ''} ${a.studentId} ${a.id}`} searchPlaceholder="Search candidate or attempt ID…" filters={filters}
          exportName="finsckool-attempts" storageKey="fsk_admin_attempts" dateOf={(a) => a.startedAt} dateLabel="Started" initialSort={{ key: 'started', dir: 'desc' }} onRowClick={(a) => setView({ id: a.id, tab: 'summary' })} emptyTitle="No attempts yet" />
      </div>
      <SampleDataNote className="mt-3">Attempts marked Sample carry synthetic results for demonstration. Attempts taken in this preview are scored by the server from the real seed question bank.</SampleDataNote>
      <AttemptDialog db={db} attempt={current} initialTab={view?.tab} onClose={() => setView(null)} />
    </div>
  );
}
