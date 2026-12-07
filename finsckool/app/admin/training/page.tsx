'use client';
import * as React from 'react';
import { BookOpenCheck, GraduationCap, IndianRupee, UserPlus } from 'lucide-react';
import type { Enrollment, Student } from '@/types';
import { Alert, Badge, Button, Card, CardHeader, Checkbox, Dialog, EmptyState, Field, Input, PageHeader, PageSkeleton, Progress, SampleDataNote, Select, StatCard, StatusBadge, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { enrollStudent } from '@/services/mock/actions';
import { updateEnrollment } from '@/services/mock/actions-admin-core';
import { buildRecommendation } from '@/features/reports/recommendation';
import { ScorePill, StudentLink, counsellorName, reportReleased } from '@/components/dashboard/admin-core-shared';
import { fmtDate, inr, titleCase } from '@/lib/utils';

interface Row { e: Enrollment; s?: Student }
const STATUSES: Enrollment['status'][] = ['ENROLLED', 'IN_PROGRESS', 'COMPLETED', 'WITHDRAWN'];
const PHASE = (p: number) => (p >= 100 ? 'Completed' : p >= 67 ? 'Month 3: placement preparation' : p >= 34 ? 'Month 2: applied projects' : p > 0 ? 'Month 1: core technical skills' : 'Not started');

export default function EnrollmentsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [enrol, setEnrol] = React.useState<Student | null>(null);
  const [agreed, setAgreed] = React.useState(false);
  const [edit, setEdit] = React.useState<{ id: string; status: Enrollment['status']; progress: string } | null>(null);
  if (!db) return <PageSkeleton />;

  const byId = new Map(db.students.map((s) => [s.id, s]));
  const rows: Row[] = db.enrollments.map((e) => ({ e, s: byId.get(e.studentId) }));
  const active = db.enrollments.filter((e) => e.status !== 'WITHDRAWN');
  const activeIds = new Set(active.map((e) => e.studentId));
  const fee = db.settings.payment.trainingFeePaise;
  const collected = active.reduce((a, e) => a + e.paidPaise, 0);
  const avgProgress = active.length ? Math.round(active.reduce((a, e) => a + e.progressPct, 0) / active.length) : 0;

  // Candidates whose released result suggests training as an option and who are not enrolled.
  const recommended = db.students.filter((s) => reportReleased(s) && !activeIds.has(s.id)).map((s) => {
    const attempt = db.attempts.find((a) => a.id === s.attemptId);
    if (!attempt?.result) return null;
    const rec = buildRecommendation(s, attempt.result, db.settings);
    return rec.trainingRecommended ? { s, rec } : null;
  }).filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => (b.s.scorePct ?? 0) - (a.s.scorePct ?? 0));

  const columns: Column<Row>[] = [
    { key: 'candidate', header: 'Candidate', sort: (r) => r.s?.name ?? '', csv: (r) => `${r.s?.name ?? 'Unknown'} (${r.e.studentId})`, cell: (r) => <span className="block min-w-[150px]"><StudentLink student={r.s} /></span> },
    { key: 'program', header: 'Programme', csv: (r) => r.e.program, cell: (r) => <span className="whitespace-nowrap text-ink-700">{r.e.program}</span> },
    { key: 'status', header: 'Training status', sort: (r) => STATUSES.indexOf(r.e.status), csv: (r) => r.e.status, cell: (r) => <StatusBadge status={r.e.status} /> },
    { key: 'progress', header: 'Progress', sort: (r) => r.e.progressPct, csv: (r) => r.e.progressPct, cell: (r) => <span className="block w-44"><span className="mb-1 flex justify-between text-[11.5px] text-ink-500"><span>{PHASE(r.e.progressPct)}</span><span className="tabular font-medium text-ink-900">{r.e.progressPct}%</span></span><Progress value={r.e.progressPct} tone={r.e.status === 'COMPLETED' ? 'green' : 'brand'} label="Training progress" /></span> },
    { key: 'score', header: 'Assessment score', align: 'right', sort: (r) => r.s?.scorePct ?? -1, csv: (r) => r.s?.scorePct ?? '', cell: (r) => <ScorePill pct={r.s?.scorePct} /> },
    { key: 'fee', header: 'Fee', align: 'right', sort: (r) => r.e.paidPaise, csv: (r) => (fee == null ? 'Not configured' : r.e.paidPaise / 100), cell: (r) => fee == null ? <span className="text-[12.5px] text-ink-400">Not configured</span> : <span className="text-ink-700">{inr(r.e.paidPaise)} of {inr(r.e.feePaise)}</span> },
    { key: 'counsellor', header: 'Counsellor', sort: (r) => counsellorName(db, r.s?.counsellorId) ?? '', csv: (r) => counsellorName(db, r.s?.counsellorId) ?? '', cell: (r) => <span className="whitespace-nowrap text-ink-700">{counsellorName(db, r.s?.counsellorId) ?? '—'}</span> },
    { key: 'lms', header: 'LMS', csv: (r) => (r.e.lmsSynced ? 'Synced' : 'Not connected'), cell: (r) => <Badge tone={r.e.lmsSynced ? 'green' : 'slate'}>{r.e.lmsSynced ? 'Synced' : 'Not connected'}</Badge> },
    { key: 'started', header: 'Enrolled on', sort: (r) => Date.parse(r.e.startedAt), csv: (r) => r.e.startedAt, cell: (r) => <span className="whitespace-nowrap text-ink-500">{fmtDate(r.e.startedAt)}</span> },
    { key: 'actions', header: '', cell: (r) => <Button variant="outline" size="sm" onClick={() => setEdit({ id: r.e.id, status: r.e.status, progress: String(r.e.progressPct) })}>Update</Button> },
  ];
  const filters: Filter<Row>[] = [
    { key: 'status', label: 'Status', options: STATUSES.map((v) => ({ value: v, label: titleCase(v) })), get: (r) => r.e.status },
    { key: 'counsellor', label: 'Counsellor', options: db.counsellors.map((c) => ({ value: c.id, label: c.name })), get: (r) => r.s?.counsellorId },
  ];
  const saveEdit = () => {
    if (!edit) return;
    const p = Number(edit.progress);
    if (!Number.isFinite(p) || p < 0 || p > 100) { toast({ tone: 'error', title: 'Progress must be between 0 and 100' }); return; }
    updateEnrollment(edit.id, { status: edit.status, progressPct: p }, actor);
    toast({ tone: 'success', title: 'Enrollment updated', description: 'Tags and CRM stage were refreshed from the new status.' }); setEdit(null);
  };

  return (
    <div>
      <PageHeader title="Training Enrollments" description="Candidates enrolled in the 90-Day Finance Career Accelerator, and candidates whose results suggest training as an option." />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Active enrollments" value={active.length} icon={GraduationCap} hint={`${db.enrollments.length - active.length} withdrawn`} />
        <StatCard label="In training now" value={active.filter((e) => e.status === 'IN_PROGRESS').length} icon={BookOpenCheck} tone="blue" hint={`Average progress ${avgProgress}%`} />
        <StatCard label="Training suggested, not enrolled" value={recommended.length} icon={UserPlus} tone="brand" hint="From released reports" />
        <StatCard label="Training revenue" value={fee == null ? 'Not configured' : inr(collected)} icon={IndianRupee} hint={fee == null ? 'No training fee has been approved' : `Programme fee ${inr(fee)}`} />
      </div>
      {fee == null && <Alert tone="info" className="mb-5" title="Training fee not configured">No programme fee has been approved, so enrollments are recorded without a charge and no training revenue is reported. A Super Admin can set the fee under Settings, Payment.</Alert>}

      <Card className="overflow-hidden">
        <CardHeader title="Enrollments" className="pb-4" />
        <DataTable rows={rows} columns={columns} rowKey={(r) => r.e.id} search={(r) => `${r.s?.name ?? ''} ${r.e.studentId} ${r.s?.email ?? ''}`} searchPlaceholder="Search candidate…" filters={filters} exportName="finsckool-enrollments" initialSort={{ key: 'started', dir: 'desc' }} emptyTitle="No enrollments yet" />
      </Card>

      <Card className="mt-5 overflow-hidden">
        <CardHeader title="Training suggested by assessment results" description="Based on measured subject gaps in each candidate's released report. Enrollment is the candidate's choice and is never a condition for receiving the report." className="pb-4" />
        {recommended.length === 0 ? <EmptyState title="No candidates waiting" description="Every candidate with a training suggestion is already enrolled, or no released report suggests training." /> : (
          <ul className="divide-y divide-line border-t border-line">
            {recommended.map(({ s, rec }) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5">
                <span className="w-52 min-w-0"><StudentLink student={s} sub={`${s.id} · ${counsellorName(db, s.counsellorId) ?? 'no counsellor'}`} /></span>
                <span className="w-16"><ScorePill pct={s.scorePct} /></span>
                <span className="min-w-[200px] flex-1 text-[13px] text-ink-500"><span className="font-medium text-ink-700">Focus areas: </span>{rec.trainingFocus.slice(0, 3).join(', ') || rec.improvements.slice(0, 3).map((i) => i.subject).join(', ')}</span>
                <Button variant="outline" size="sm" onClick={() => { setAgreed(false); setEnrol(s); }}>Enrol</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <SampleDataNote className="mt-3" />

      <Dialog open={!!enrol} onClose={() => setEnrol(null)} size="sm" title="Enrol in the Career Accelerator" description={enrol ? `${enrol.name} · score ${enrol.scorePct?.toFixed(1) ?? '—'}%` : undefined}
        footer={<><Button variant="outline" onClick={() => setEnrol(null)}>Cancel</Button><Button variant="dark" disabled={!agreed} onClick={() => { if (!enrol) return; enrollStudent(enrol.id, actor); toast({ tone: 'success', title: 'Candidate enrolled', description: 'An enrollment confirmation was queued in the notification outbox.' }); setEnrol(null); }}>Confirm enrollment</Button></>}>
        <div className="space-y-3">
          {fee == null && <p className="text-[13px] text-ink-500">No fee is recorded because a training fee has not been configured.</p>}
          <label className="flex items-start gap-2.5 text-[13px] text-ink-700"><Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" /><span>The candidate has chosen to enrol after reviewing their report. No interview, placement or salary outcome was promised.</span></label>
        </div>
      </Dialog>
      <Dialog open={!!edit} onClose={() => setEdit(null)} size="sm" title="Update enrollment" description="Changes are recorded in the audit log."
        footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button variant="dark" onClick={saveEdit}>Save</Button></>}>
        {edit && <div className="space-y-4">
          <Field label="Training status" htmlFor="en-status"><Select id="en-status" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as Enrollment['status'] })}>{STATUSES.map((v) => <option key={v} value={v}>{titleCase(v)}</option>)}</Select></Field>
          <Field label="Progress (%)" htmlFor="en-progress" hint="Completed enrollments are set to 100%."><Input id="en-progress" type="number" min={0} max={100} value={edit.progress} onChange={(e) => setEdit({ ...edit, progress: e.target.value })} /></Field>
        </div>}
      </Dialog>
    </div>
  );
}
