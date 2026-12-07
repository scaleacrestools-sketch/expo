'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import type { DemoDB, Student } from '@/types';
import { MetricStrip, PageHeader, PageSkeleton, SampleDataNote, StatusBadge, Tabs } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { Bar, DAY, DistributionTable, FilterBar, MiniTable, SOURCE_LABEL, TYPE_LABEL, avg, campaignLabel, cohortOf, countBy, funnelOf, money, monthKey, monthLabel, pctOf, stageCount, sum, useBiFilters } from '@/components/super/bi/shared';
import { fmtDate, fmtDuration, titleCase } from '@/lib/utils';

const TABS = ['overview', 'distribution', 'assessment', 'lifecycle'] as const;
const TITLE: Record<(typeof TABS)[number], [string, string]> = {
  overview: ['All Candidates', 'Organisation-wide candidate register with value and lifecycle position. Day-to-day candidate work happens in the Operations portal.'],
  distribution: ['Candidate Distribution', 'Who registers: background, location, interests and expectations.'],
  assessment: ['Global Assessment Data', 'Attempt volumes, scores and integrity signals across every assessment.'],
  lifecycle: ['Lifecycle Analytics', 'Where candidates sit in the pipeline, how long they stay and how monthly cohorts progress.'],
};

export default function SuperCandidatesPage() {
  const db = useDemo();
  const [tab, setTab] = useTab(TABS);
  const [f, setF, reset] = useBiFilters();
  const [now] = React.useState(() => Date.now());
  if (!db) return <PageSkeleton />;
  const cohort = cohortOf(db, f, now);
  return (
    <div data-testid="super-candidates">
      <PageHeader title={TITLE[tab][0]} description={TITLE[tab][1]} />
      <FilterBar db={db} value={f} onChange={setF} onReset={reset} />
      <Tabs value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'overview', label: 'Register', count: cohort.length }, { value: 'distribution', label: 'Distribution' }, { value: 'assessment', label: 'Assessment data' }, { value: 'lifecycle', label: 'Lifecycle' }]} />
      <div className="mt-4">
        {tab === 'overview' && <Register db={db} cohort={cohort} now={now} />}
        {tab === 'distribution' && <Distribution cohort={cohort} />}
        {tab === 'assessment' && <AssessmentData db={db} cohort={cohort} />}
        {tab === 'lifecycle' && <Lifecycle db={db} cohort={cohort} now={now} />}
      </div>
      <SampleDataNote className="mt-4">Sample data for demonstration, stored in this browser. Candidate names, colleges and employers are fictional.</SampleDataNote>
    </div>
  );
}

// ------------------------------------------------------------------ Register
function Register({ db, cohort, now }: { db: DemoDB; cohort: Student[]; now: number }) {
  const router = useRouter();
  const value = React.useMemo(() => {
    const m = new Map<string, number>();
    db.payments.filter((p) => p.status === 'CAPTURED').forEach((p) => m.set(p.studentId, (m.get(p.studentId) ?? 0) + p.amountPaise));
    db.enrollments.forEach((e) => m.set(e.studentId, (m.get(e.studentId) ?? 0) + e.paidPaise));
    return m;
  }, [db.payments, db.enrollments]);
  const statusTable = (title: string, get: (s: Student) => string) => {
    const rows = countBy(cohort, get);
    return (
      <section className="panel overflow-hidden">
        <div className="panel-head"><h3 className="panel-title">{title}</h3></div>
        <MiniTable rows={rows} rowKey={(r) => r.key} cols={[
          { key: 'k', header: 'Status', cell: (r) => <StatusBadge status={r.key} /> },
          { key: 'n', header: 'Candidates', align: 'right', cell: (r) => r.count },
          { key: 'p', header: 'Share', align: 'right', cell: (r) => pctOf(r.count, cohort.length) },
        ]} />
      </section>
    );
  };
  const cols: Column<Student>[] = [
    { key: 'id', header: 'Candidate ID', locked: true, sort: (s) => s.id, csv: (s) => s.id, cell: (s) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{s.id}</span> },
    { key: 'name', header: 'Name', locked: true, sort: (s) => s.name, csv: (s) => s.name, cell: (s) => <span className="whitespace-nowrap font-medium text-ink-900">{s.name}</span> },
    { key: 'type', header: 'Type', sort: (s) => s.candidateType, csv: (s) => TYPE_LABEL[s.candidateType] ?? s.candidateType, cell: (s) => <span className="whitespace-nowrap">{TYPE_LABEL[s.candidateType] ?? s.candidateType}</span> },
    { key: 'source', header: 'Lead source', sort: (s) => s.leadSource, csv: (s) => SOURCE_LABEL[s.leadSource], cell: (s) => <span className="whitespace-nowrap">{SOURCE_LABEL[s.leadSource]}</span> },
    { key: 'campaign', header: 'Campaign', defaultHidden: true, csv: (s) => s.lastTouch?.utm_campaign ?? '', cell: (s) => <span className="whitespace-nowrap text-ink-500">{s.lastTouch?.utm_campaign ? campaignLabel(s.lastTouch.utm_campaign) : '—'}</span> },
    { key: 'city', header: 'City', defaultHidden: true, sort: (s) => s.city, csv: (s) => `${s.city}, ${s.state}`, cell: (s) => <span className="whitespace-nowrap">{s.city}</span> },
    { key: 'stage', header: 'Lifecycle stage', sort: (s) => db.crmStages.indexOf(s.crmStage), csv: (s) => s.crmStage, cell: (s) => <span className="whitespace-nowrap">{s.crmStage}</span> },
    { key: 'score', header: 'Score', align: 'right', sort: (s) => s.scorePct ?? -1, csv: (s) => s.scorePct ?? '', cell: (s) => (s.scorePct == null ? <span className="text-ink-300">—</span> : `${s.scorePct.toFixed(0)}%`) },
    { key: 'value', header: 'Net value', align: 'right', sort: (s) => value.get(s.id) ?? 0, csv: (s) => (value.get(s.id) ?? 0) / 100, cell: (s) => <span className={value.get(s.id) ? 'font-medium text-ink-900' : 'text-ink-300'}>{value.get(s.id) ? money(value.get(s.id)) : '—'}</span> },
    { key: 'consent', header: 'Marketing consent', defaultHidden: true, csv: (s) => (s.consents.marketing ? 'Yes' : 'No'), cell: (s) => (s.consents.marketing ? 'Yes' : 'No') },
    { key: 'reg', header: 'Registered', sort: (s) => Date.parse(s.createdAt), csv: (s) => s.createdAt, cell: (s) => <span className="whitespace-nowrap text-ink-500">{fmtDate(s.createdAt)}</span> },
  ];
  const filters: Filter<Student>[] = [
    { key: 'stage', label: 'Lifecycle stage', options: db.crmStages.map((v) => ({ value: v, label: v })), get: (s) => s.crmStage },
    { key: 'payment', label: 'Payment', options: ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'].map((v) => ({ value: v, label: titleCase(v) })), get: (s) => s.paymentStatus },
  ];
  const paid = cohort.filter((s) => s.paymentStatus === 'SUCCESS').length;
  return (
    <div className="space-y-4">
      <MetricStrip items={[
        { label: 'Candidates', value: cohort.length, hint: `${cohort.filter((s) => now - Date.parse(s.createdAt) < 7 * DAY).length} new in 7 days` },
        { label: 'Active in last 7 days', value: cohort.filter((s) => now - Date.parse(s.lastActivityAt) < 7 * DAY).length, hint: 'By last recorded activity' },
        { label: 'Paying candidates', value: paid, hint: `${pctOf(paid, cohort.length)} of candidates` },
        { label: 'Net value', value: money(sum(cohort, (s) => value.get(s.id) ?? 0)), hint: 'Payments less refunds' },
        { label: 'Marketing consent', value: pctOf(cohort.filter((s) => s.consents.marketing).length, cohort.length, 0), hint: 'Promotional messages' },
        { label: 'Employer consent', value: cohort.filter((s) => s.consents.employerSharing).length, hint: 'Employer sharing' },
      ]} />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {statusTable('Payment status', (s) => s.paymentStatus)}
        {statusTable('Assessment status', (s) => s.assessmentStatus)}
        {statusTable('Security status', (s) => s.securityStatus)}
      </div>
      <section className="panel overflow-hidden" data-testid="candidate-register">
        <DataTable rows={cohort} columns={cols} rowKey={(s) => s.id} search={(s) => `${s.name} ${s.id} ${s.email} ${s.city}`} searchPlaceholder="Search name, candidate ID, email or city" filters={filters}
          exportName="finsckool-candidate-register" initialSort={{ key: 'reg', dir: 'desc' }} storageKey="fsk_super_candidates" onRowClick={(s) => router.push(`/admin/candidates/${s.id}`)}
          emptyTitle="No candidates match" emptyDescription="Change the filters above or clear the search." />
      </section>
      <p className="text-[12px] text-ink-500">Selecting a row opens the candidate profile in the Operations portal. Exports contain personal data and are recorded in the audit log in production.</p>
    </div>
  );
}

// ------------------------------------------------------------------ Distribution
function Distribution({ cohort }: { cohort: Student[] }) {
  const n = cohort.length;
  const expBand = (s: Student) => (s.experienceYears == null ? 'None stated' : s.experienceYears < 1 ? 'Under 1 year' : s.experienceYears <= 2 ? '1 to 2 years' : s.experienceYears <= 5 ? '3 to 5 years' : 'Over 5 years');
  const ctcBand = (s: Student) => (s.expectedCtc == null ? 'Not stated' : s.expectedCtc < 8 ? 'Under ₹8 LPA' : s.expectedCtc < 15 ? '₹8 to ₹15 LPA' : s.expectedCtc < 25 ? '₹15 to ₹25 LPA' : '₹25 LPA and above');
  const paidCol = [{ key: 'paid', header: 'Paid rate', align: 'right' as const, cell: (r: { rows: Student[] }) => pctOf(r.rows.filter((s) => s.paymentStatus === 'SUCCESS' || s.paymentStatus === 'REFUNDED').length, r.rows.length, 0) }];
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2" data-testid="candidate-distribution">
      <DistributionTable title="By candidate type" rows={countBy(cohort, (s) => TYPE_LABEL[s.candidateType] ?? s.candidateType)} total={n} extra={paidCol} />
      <DistributionTable title="By lead source" rows={countBy(cohort, (s) => SOURCE_LABEL[s.leadSource])} total={n} extra={paidCol} />
      <DistributionTable title="By career domain" description="Candidates may choose more than one domain." rows={countBy(cohort, (s) => s.domains)} total={n} extra={paidCol} />
      <DistributionTable title="By highest qualification" rows={countBy(cohort, (s) => s.qualification)} total={n} extra={paidCol} limit={7} />
      <DistributionTable title="By state" rows={countBy(cohort, (s) => s.state)} total={n} extra={paidCol} limit={7} />
      <DistributionTable title="By city" rows={countBy(cohort, (s) => s.city)} total={n} extra={paidCol} limit={7} />
      <DistributionTable title="By work experience" rows={countBy(cohort, expBand)} total={n} extra={paidCol} />
      <DistributionTable title="By expected CTC" description="As stated at registration." rows={countBy(cohort, ctcBand)} total={n} extra={paidCol} />
    </div>
  );
}

// ------------------------------------------------------------------ Assessment data
function AssessmentData({ db, cohort }: { db: DemoDB; cohort: Student[] }) {
  const ids = new Set(cohort.map((s) => s.id));
  const attempts = db.attempts.filter((a) => ids.has(a.studentId));
  const results = attempts.filter((a) => a.result).map((a) => a.result!);
  const scores = results.map((r) => r.scorePct);
  const bucket = (pick: (r: (typeof results)[number]) => { key: string; total: number; correct: number; incorrect: number; unanswered: number }[]) => {
    const m = new Map<string, { key: string; total: number; correct: number; incorrect: number; unanswered: number }>();
    results.forEach((r) => pick(r).forEach((b) => { const x = m.get(b.key) ?? { key: b.key, total: 0, correct: 0, incorrect: 0, unanswered: 0 }; x.total += b.total; x.correct += b.correct; x.incorrect += b.incorrect; x.unanswered += b.unanswered; m.set(b.key, x); }));
    return [...m.values()];
  };
  const subj = bucket((r) => r.bySubject).sort((a, b) => a.correct / a.total - b.correct / b.total);
  const diff = bucket((r) => r.byDifficulty);
  type B = (typeof subj)[number];
  const bCols = (head: string) => [
    { key: 'k', header: head, cell: (r: B) => <span className="whitespace-nowrap text-ink-900">{head === 'Difficulty' ? titleCase(r.key) : r.key}</span> },
    { key: 't', header: 'Questions', align: 'right' as const, cell: (r: B) => r.total },
    { key: 'c', header: 'Correct', align: 'right' as const, cell: (r: B) => pctOf(r.correct, r.total) },
    { key: 'b', header: '', cell: (r: B) => <Bar value={r.correct} max={r.total} />, className: 'w-[22%]' },
    { key: 'i', header: 'Incorrect', align: 'right' as const, cell: (r: B) => pctOf(r.incorrect, r.total) },
    { key: 'u', header: 'Unanswered', align: 'right' as const, cell: (r: B) => pctOf(r.unanswered, r.total) },
  ];
  const events = db.events.filter((e) => ids.has(e.studentId));
  const evRows = countBy(events, (e) => e.type).map((g) => ({ ...g, high: g.rows.filter((e) => e.severity === 'HIGH' || e.severity === 'CRITICAL').length, ai: g.rows.filter((e) => e.source === 'AI_SAMPLE').length }));
  const reviews = db.reviews.filter((r) => ids.has(r.studentId));
  const byType = countBy(cohort.filter((s) => s.scorePct != null && s.assessmentStatus === 'COMPLETED'), (s) => TYPE_LABEL[s.candidateType] ?? s.candidateType).map((g) => ({ ...g, avg: avg(g.rows.map((s) => s.scorePct!))!, hi: Math.max(...g.rows.map((s) => s.scorePct!)), lo: Math.min(...g.rows.map((s) => s.scorePct!)) }));
  const time = avg(results.map((r) => r.timeTakenSec));

  return (
    <div className="space-y-4" data-testid="global-assessment">
      <MetricStrip items={[
        { label: 'Attempts started', value: attempts.length, hint: `${attempts.filter((a) => a.status === 'IN_PROGRESS').length} in progress now` },
        { label: 'Submitted', value: results.length, hint: `${results.filter((r) => r.autoSubmitted).length} submitted automatically at time-out` },
        { label: 'Average score', value: avg(scores) == null ? '—' : `${avg(scores)!.toFixed(1)}%`, hint: scores.length ? `Range ${Math.min(...scores).toFixed(0)}% to ${Math.max(...scores).toFixed(0)}%` : 'No scored attempts' },
        { label: 'Average time taken', value: time == null ? '—' : fmtDuration(Math.round(time)), hint: `Of ${db.settings.assessment.durationMinutes} minutes allowed` },
        { label: 'Under security review', value: reviews.filter((r) => r.status === 'PENDING').length, hint: `${reviews.length} review${reviews.length === 1 ? '' : 's'} opened` },
        { label: 'Invalidated', value: attempts.filter((a) => a.status === 'INVALIDATED').length, hint: 'After human review only' },
      ]} />
      <div className="grid grid-cols-12 gap-4">
        <section className="panel col-span-12 overflow-hidden xl:col-span-7">
          <div className="panel-head"><div><h3 className="panel-title">Performance by subject</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Share of questions answered correctly across all submitted attempts, weakest subject first.</p></div></div>
          <MiniTable rows={subj} rowKey={(r) => r.key} cols={bCols('Subject')} empty="No scored attempts match the filters." />
        </section>
        <div className="col-span-12 space-y-4 xl:col-span-5">
          <section className="panel overflow-hidden">
            <div className="panel-head"><h3 className="panel-title">Performance by difficulty</h3></div>
            <MiniTable rows={diff} rowKey={(r) => r.key} cols={bCols('Difficulty').filter((c) => c.key !== 'i' && c.key !== 'b')} empty="No scored attempts match the filters." />
          </section>
          <section className="panel overflow-hidden">
            <div className="panel-head"><h3 className="panel-title">Scores by candidate type</h3></div>
            <MiniTable rows={byType} rowKey={(r) => r.key} empty="No scored attempts match the filters." cols={[
              { key: 'k', header: 'Candidate type', cell: (r) => <span className="text-ink-900">{r.key}</span> },
              { key: 'n', header: 'Completed', align: 'right', cell: (r) => r.count },
              { key: 'a', header: 'Average', align: 'right', cell: (r) => `${r.avg.toFixed(1)}%` },
              { key: 'l', header: 'Lowest', align: 'right', cell: (r) => `${r.lo.toFixed(0)}%` },
              { key: 'h', header: 'Highest', align: 'right', cell: (r) => `${r.hi.toFixed(0)}%` },
            ]} />
          </section>
        </div>
        <section className="panel col-span-12 overflow-hidden">
          <div className="panel-head"><div><h3 className="panel-title">Integrity signals</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Events recorded during attempts. Signals prompt a human review; they are not proof of misconduct and never fail a candidate automatically.</p></div></div>
          <MiniTable rows={evRows} rowKey={(r) => r.key} empty="No security events were recorded." cols={[
            { key: 'k', header: 'Event', cell: (r) => <span className="text-ink-900">{titleCase(r.key)}</span> },
            { key: 'n', header: 'Occurrences', align: 'right', cell: (r) => r.count },
            { key: 'c', header: 'Candidates affected', align: 'right', cell: (r) => new Set(r.rows.map((e) => e.studentId)).size },
            { key: 'h', header: 'High severity', align: 'right', cell: (r) => r.high },
            { key: 'a', header: 'Sample AI flags', align: 'right', cell: (r) => r.ai },
          ]} />
        </section>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Lifecycle
function Lifecycle({ db, cohort, now }: { db: DemoDB; cohort: Student[]; now: number }) {
  const stages = db.crmStages.map((st) => {
    const rows = cohort.filter((s) => s.crmStage === st);
    return { st, count: rows.length, idle: avg(rows.map((s) => (now - Date.parse(s.lastActivityAt)) / DAY)), stalled: rows.filter((s) => now - Date.parse(s.lastActivityAt) > 7 * DAY).length, age: avg(rows.map((s) => (now - Date.parse(s.createdAt)) / DAY)) };
  });
  const max = Math.max(1, ...stages.map((s) => s.count));
  const terminal = new Set(['Placed']);
  const months = [...new Set(cohort.map((s) => monthKey(s.createdAt)))].sort().reverse();
  const cohorts = months.map((m) => ({ m, f: funnelOf(db, cohort.filter((s) => monthKey(s.createdAt) === m)) }));
  const stalledTotal = sum(stages.filter((s) => !terminal.has(s.st)), (s) => s.stalled);
  const busiest = [...stages].sort((a, b) => b.count - a.count)[0];
  return (
    <div className="space-y-4" data-testid="lifecycle">
      <MetricStrip items={[
        { label: 'Candidates in pipeline', value: cohort.length - (stages.find((s) => s.st === 'Placed')?.count ?? 0), hint: 'Excluding placed candidates' },
        { label: 'Largest stage', value: busiest?.count ? busiest.st : '—', hint: busiest?.count ? `${busiest.count} candidate${busiest.count === 1 ? '' : 's'}` : undefined },
        { label: 'Idle for over 7 days', value: stalledTotal, hint: 'No recorded activity, not yet placed' },
        { label: 'Placed', value: stages.find((s) => s.st === 'Placed')?.count ?? 0, hint: `${pctOf(stages.find((s) => s.st === 'Placed')?.count ?? 0, cohort.length)} of candidates` },
      ]} />
      <section className="panel overflow-hidden">
        <div className="panel-head"><div><h3 className="panel-title">Pipeline position</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Current lifecycle stage of each candidate. Stages are derived from payment, assessment, counselling, training and placement records.</p></div></div>
        <MiniTable rows={stages} rowKey={(r) => r.st} cols={[
          { key: 'i', header: '#', cell: (_r, i) => <span className="tabular text-ink-400">{i + 1}</span>, className: 'w-8' },
          { key: 's', header: 'Stage', cell: (r) => <span className={r.count ? 'whitespace-nowrap text-ink-900' : 'whitespace-nowrap text-ink-400'}>{r.st}</span> },
          { key: 'n', header: 'Candidates', align: 'right', cell: (r) => r.count },
          { key: 'b', header: '', cell: (r) => <Bar value={r.count} max={max} />, className: 'w-[26%]' },
          { key: 'p', header: 'Share', align: 'right', cell: (r) => pctOf(r.count, cohort.length) },
          { key: 'a', header: 'Avg. days since registration', align: 'right', cell: (r) => (r.age == null ? '—' : r.age.toFixed(1)) },
          { key: 'd', header: 'Avg. days idle', align: 'right', cell: (r) => (r.idle == null ? '—' : r.idle.toFixed(1)) },
          { key: 'x', header: 'Idle over 7 days', align: 'right', cell: (r) => (r.stalled && !terminal.has(r.st) ? <span className="font-medium text-danger">{r.stalled}</span> : r.count ? 0 : '—') },
        ]} />
      </section>
      <section className="panel overflow-hidden">
        <div className="panel-head"><div><h3 className="panel-title">Monthly registration cohorts</h3><p className="mt-0.5 text-[12.5px] text-ink-500">How far candidates who registered in each month have progressed to date.</p></div></div>
        <MiniTable rows={cohorts} rowKey={(r) => r.m} cols={[
          { key: 'm', header: 'Registered in', cell: (r) => <span className="whitespace-nowrap font-medium text-ink-900">{monthLabel(r.m)}</span> },
          ...(['registered', 'paid', 'completed', 'counselled', 'enrolled', 'placed'] as const).map((k) => ({ key: k, header: titleCase(k), align: 'right' as const, cell: (r: (typeof cohorts)[number]) => { const c = stageCount(r.f, k); return k === 'registered' ? c : <span className="whitespace-nowrap">{c} <span className="text-ink-400">{pctOf(c, stageCount(r.f, 'registered'), 0)}</span></span>; } })),
          { key: 'n', header: 'Net revenue', align: 'right', cell: (r) => money(r.f.net) },
        ]} />
      </section>
    </div>
  );
}
