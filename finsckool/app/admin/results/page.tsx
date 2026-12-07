'use client';
import * as React from 'react';
import Link from 'next/link';
import type { Attempt, Student } from '@/types';
import { Badge, Button, Dialog, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, StatusBadge, buttonClass } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useDemo } from '@/services/mock/store';
import { buildRecommendation } from '@/features/reports/recommendation';
import { ReportSummary, SUBJECT_SHORT, ScorePill, StudentLink, TYPE_LABEL, counsellorName, reportReleased } from '@/components/dashboard/admin-core-shared';
import { cn, fmtDateTime, fmtDuration } from '@/lib/utils';

interface Row { attempt: Attempt; student: Student; current: boolean }
const CAT_SHORT: Record<string, string> = { ADVANCED: 'Screening eligible', INTERMEDIATE: 'Targeted upskilling', FOUNDATION: 'Foundation development' };

export default function ResultsPage() {
  const db = useDemo();
  const [cat, setCat] = React.useState('ALL');
  const [view, setView] = React.useState<string | null>(null);
  if (!db) return <PageSkeleton />;

  const cats = [...db.settings.assessment.categories].sort((a, b) => b.min - a.min);
  const catOf = (p: number) => (cats.find((c) => p >= c.min) ?? cats[cats.length - 1]);
  const byId = new Map(db.students.map((s) => [s.id, s]));
  const all: Row[] = db.attempts.filter((a) => a.result && byId.has(a.studentId)).map((a) => { const student = byId.get(a.studentId)!; return { attempt: a, student, current: student.attemptId === a.id }; });
  const rows = all.filter((r) => cat === 'ALL' || catOf(r.attempt.result!.scorePct).key === cat);
  const released = all.filter((r) => r.current && reportReleased(r.student)).length;
  const held = all.filter((r) => r.current && r.student.securityStatus === 'UNDER_REVIEW').length;
  const avg = all.length ? all.reduce((x, r) => x + r.attempt.result!.scorePct, 0) / all.length : null;
  const state = (r: Row) => (!r.current ? 'SUPERSEDED' : r.attempt.status === 'INVALIDATED' || r.student.securityStatus === 'INVALIDATED' ? 'INVALIDATED' : reportReleased(r.student) ? 'RELEASED' : 'HELD');
  const weakest = (r: Row) => [...r.attempt.result!.bySubject].sort((a, b) => a.pct - b.pct)[0];
  const strongest = (r: Row) => [...r.attempt.result!.bySubject].sort((a, b) => b.pct - a.pct)[0];

  const columns: Column<Row>[] = [
    { key: 'candidate', header: 'Candidate', sort: (r) => r.student.name, csv: (r) => `${r.student.name} (${r.student.id})`, cell: (r) => <span className="block min-w-[150px]"><StudentLink student={r.student} /></span> },
    { key: 'type', header: 'Candidate type', sort: (r) => r.student.candidateType, csv: (r) => TYPE_LABEL[r.student.candidateType], cell: (r) => <span className="whitespace-nowrap text-ink-700">{TYPE_LABEL[r.student.candidateType]}</span> },
    { key: 'score', header: 'Score', align: 'right', sort: (r) => r.attempt.result!.scorePct, csv: (r) => r.attempt.result!.scorePct, cell: (r) => <ScorePill pct={r.attempt.result!.scorePct} /> },
    { key: 'marks', header: 'Marks', align: 'right', csv: (r) => `${r.attempt.result!.marksAwarded}/${r.attempt.result!.totalMarks}`, cell: (r) => <span className="text-ink-700">{r.attempt.result!.marksAwarded}/{r.attempt.result!.totalMarks}</span> },
    { key: 'category', header: 'Provisional category', sort: (r) => catOf(r.attempt.result!.scorePct).min, csv: (r) => catOf(r.attempt.result!.scorePct).label, cell: (r) => { const c = catOf(r.attempt.result!.scorePct); return <span className="whitespace-nowrap text-ink-700">{CAT_SHORT[c.key] ?? c.label}</span>; } },
    { key: 'strong', header: 'Strongest subject', csv: (r) => `${strongest(r).key} (${strongest(r).pct}%)`, cell: (r) => <span className="whitespace-nowrap text-ink-700">{SUBJECT_SHORT[strongest(r).key] ?? strongest(r).key} <span className="tabular text-ink-400">{strongest(r).pct.toFixed(0)}%</span></span> },
    { key: 'weak', header: 'Weakest subject', csv: (r) => `${weakest(r).key} (${weakest(r).pct}%)`, cell: (r) => <span className="whitespace-nowrap text-ink-700">{SUBJECT_SHORT[weakest(r).key] ?? weakest(r).key} <span className="tabular text-ink-400">{weakest(r).pct.toFixed(0)}%</span></span> },
    { key: 'time', header: 'Time', align: 'right', sort: (r) => r.attempt.result!.timeTakenSec, csv: (r) => r.attempt.result!.timeTakenSec, cell: (r) => <span className="text-ink-700">{fmtDuration(r.attempt.result!.timeTakenSec)}</span> },
    { key: 'report', header: 'Report', sort: state, csv: state, cell: (r) => { const st = state(r); return st === 'RELEASED' ? <StatusBadge status="PUBLISHED" label="Released" /> : st === 'HELD' ? <StatusBadge status="UNDER_REVIEW" label="Held for review" /> : st === 'INVALIDATED' ? <StatusBadge status="INVALIDATED" /> : <Badge tone="slate">Earlier attempt</Badge>; } },
    { key: 'counsellor', header: 'Counsellor', sort: (r) => counsellorName(db, r.student.counsellorId) ?? '', csv: (r) => counsellorName(db, r.student.counsellorId) ?? '', cell: (r) => <span className="whitespace-nowrap text-ink-700">{counsellorName(db, r.student.counsellorId) ?? <span className="text-ink-300">Unassigned</span>}</span> },
    { key: 'submitted', header: 'Submitted', sort: (r) => Date.parse(r.attempt.result!.submittedAt), csv: (r) => r.attempt.result!.submittedAt, cell: (r) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(r.attempt.result!.submittedAt)}</span> },
    { key: 'actions', header: '', locked: true, cell: (r) => <button type="button" className="link whitespace-nowrap text-[13px]" onClick={(e) => { e.stopPropagation(); setView(r.attempt.id); }}>View report</button> },
  ];
  const filters: Filter<Row>[] = [
    { key: 'report', label: 'Report', options: [{ value: 'RELEASED', label: 'Released' }, { value: 'HELD', label: 'Held for review' }, { value: 'INVALIDATED', label: 'Invalidated' }, { value: 'SUPERSEDED', label: 'Earlier attempt' }], get: state },
    { key: 'type', label: 'Type', options: Object.keys(TYPE_LABEL).map((k) => ({ value: k, label: TYPE_LABEL[k] })), get: (r) => r.student.candidateType },
    { key: 'training', label: 'Training suggested', options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }], get: (r) => (buildRecommendation(r.student, r.attempt.result!, db.settings).trainingRecommended ? 'yes' : 'no') },
    { key: 'counsellor', label: 'Counsellor', options: [{ value: 'none', label: 'Unassigned' }, ...db.counsellors.map((c) => ({ value: c.id, label: c.name }))], get: (r) => r.student.counsellorId ?? 'none' },
  ];
  const current = view ? all.find((r) => r.attempt.id === view) : undefined;

  return (
    <div>
      <PageHeader title="Results" description="Server-calculated results and the evidence-based career readiness report for each scored attempt." />
      <MetricStrip className="mb-4" items={[
        { label: 'Scored attempts', value: all.length },
        { label: 'Average score', value: avg == null ? '—' : `${avg.toFixed(1)}%` },
        { label: 'Reports released', value: released, hint: 'Visible to the candidate' },
        { label: 'Held for security review', value: held, hint: 'Released after a human decision' },
      ]} />
      <div className="panel overflow-hidden">
        <DataTable rows={rows} columns={columns} rowKey={(r) => r.attempt.id} search={(r) => `${r.student.name} ${r.student.id} ${r.student.email}`} searchPlaceholder="Search candidate…" filters={filters}
          exportName="finsckool-results" storageKey="fsk_admin_results" dateOf={(r) => r.attempt.result!.submittedAt} dateLabel="Submitted"
          toolbar={<select aria-label="Filter by category" value={cat} onChange={(e) => setCat(e.target.value)} className={cn('field field-sm w-auto max-w-[220px] pr-7', cat !== 'ALL' && 'border-ink-900')} data-testid="category-filter"><option value="ALL">All categories</option>{cats.map((c, i) => <option key={c.key} value={c.key}>{CAT_SHORT[c.key] ?? c.label} ({i === 0 ? `${c.min}%+` : `${c.min} to ${cats[i - 1].min - 1}%`})</option>)}</select>} initialSort={{ key: 'submitted', dir: 'desc' }} onRowClick={(r) => setView(r.attempt.id)} emptyTitle="No results in this category" />
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-ink-400">Categories are provisional internal screening categories based on one assessment. They are configurable in settings, are not a universal employer standard and do not guarantee interviews, employment or salary. Scores are never adjusted to recommend training.</p>
      <SampleDataNote className="mt-1.5" />

      <Dialog open={!!current} onClose={() => setView(null)} size="xl" title={current ? `${current.student.name} · career readiness report` : 'Report'} description={current ? `${current.student.id} · attempt ${current.attempt.id}` : undefined}
        footer={<>{current && <Link href={`/admin/candidates/${current.student.id}?tab=results`} className={buttonClass('outline', 'md')}>Open candidate</Link>}<Button variant="dark" onClick={() => setView(null)}>Close</Button></>}>
        {current && <ReportSummary db={db} student={current.student} attempt={current.attempt} />}
      </Dialog>
    </div>
  );
}
