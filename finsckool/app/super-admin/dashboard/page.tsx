'use client';
import * as React from 'react';
import Link from 'next/link';
import { Bar as RBar, BarChart, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download } from 'lucide-react';
import { Button, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, type Metric } from '@/components/ui';
import { useDemo } from '@/services/mock/store';
import { AXIS, Bar, C, ChartPanel, FilterBar, GRID, Legend, MiniTable, NoData, RANGE_LABEL, SOURCE_LABEL, TIP, avg, cohortOf, funnelOf, money, pctOf, rangeStart, stageCount, STAGE_SHORT, sum, timeBuckets, useBiFilters, windowStart, DAY } from '@/components/super/bi/shared';
import { downloadFile, inr, toCsv } from '@/lib/utils';

export default function ExecutiveDashboard() {
  const db = useDemo();
  const [f, setF, reset] = useBiFilters();
  const [now] = React.useState(() => Date.now());
  if (!db) return <PageSkeleton />;

  const cohort = cohortOf(db, f, now);
  const fn = funnelOf(db, cohort);
  const n = (k: string) => stageCount(fn, k);
  const ids = new Set(cohort.map((s) => s.id));
  const avgScore = avg(fn.scores);

  // Previous period of equal length, for the change figures. Not shown for "All time".
  const prev = f.range === 'all' ? null : funnelOf(db, cohortOf(db, f, now, { start: rangeStart(f.range, now) - Number(f.range) * DAY, end: rangeStart(f.range, now) }));
  const delta = (cur: number, key: string | ((p: NonNullable<typeof prev>) => number)): Pick<Metric, 'delta' | 'deltaTone'> => {
    if (!prev) return {};
    const before = typeof key === 'string' ? stageCount(prev, key) : key(prev);
    if (!before) return cur ? { delta: 'new', deltaTone: 'up' } : {};
    const ch = ((cur - before) / before) * 100;
    return { delta: `${ch >= 0 ? '+' : ''}${ch.toFixed(0)}%`, deltaTone: ch > 0 ? 'up' : ch < 0 ? 'down' : 'flat' };
  };
  const vs = prev ? `vs previous ${f.range} days` : undefined;

  const row1: Metric[] = [
    { label: 'Registrations', value: n('registered'), hint: vs ?? RANGE_LABEL[f.range], ...delta(n('registered'), 'registered') },
    { label: 'Paid candidates', value: n('paid'), hint: `${pctOf(n('paid'), n('registered'))} of registrations`, ...delta(n('paid'), 'paid') },
    { label: 'Net revenue', value: money(fn.net), hint: `Gross ${money(fn.gross)} · refunds ${money(fn.refunds)}`, ...delta(fn.net, (p) => p.net) },
    { label: 'Assessments completed', value: n('completed'), hint: `${pctOf(n('completed'), n('paid'))} of paid candidates`, ...delta(n('completed'), 'completed') },
    { label: 'Average score', value: avgScore == null ? '—' : `${avgScore.toFixed(1)}%`, hint: `${fn.scores.length} scored attempt${fn.scores.length === 1 ? '' : 's'}` },
  ];
  const row2: Metric[] = [
    { label: 'Registration to payment', value: pctOf(n('paid'), n('registered')), hint: `${n('registered') - n('paid')} did not pay` },
    { label: 'Counselling booked', value: n('booked'), hint: `${pctOf(n('booked'), n('released'))} of released results`, ...delta(n('booked'), 'booked') },
    { label: 'Training enrolments', value: n('enrolled'), hint: `${pctOf(n('enrolled'), n('counselled'))} of counselled candidates`, ...delta(n('enrolled'), 'enrolled') },
    { label: 'Placements', value: n('placed'), hint: `${pctOf(n('placed'), n('completed'))} of completed assessments` },
    { label: 'Revenue per registration', value: n('registered') ? inr(Math.round(fn.net / n('registered'))) : '—', hint: 'Net revenue ÷ registrations' },
  ];

  // Revenue and completion trends, bucketed by the event date.
  const earliest = cohort.reduce<string | undefined>((a, s) => (!a || s.createdAt < a ? s.createdAt : a), undefined);
  const b = timeBuckets(windowStart(f.range, now, earliest), now);
  const trend = b.keys.map((k) => ({ key: k, label: b.label(k), net: 0, registrations: 0, started: 0, completed: 0 }));
  const at = new Map(trend.map((t) => [t.key, t]));
  cohort.forEach((s) => { const t = at.get(b.keyOf(s.createdAt)); if (t) t.registrations += 1; });
  db.payments.filter((p) => ids.has(p.studentId) && p.capturedAt && (p.status === 'CAPTURED' || p.status === 'REFUNDED')).forEach((p) => { const t = at.get(b.keyOf(p.capturedAt!)); if (t) t.net += (p.status === 'REFUNDED' ? 0 : p.amountPaise) / 100; });
  db.attempts.filter((a) => ids.has(a.studentId)).forEach((a) => { const t = at.get(b.keyOf(a.startedAt)); if (t) { t.started += 1; if (a.status === 'SUBMITTED') t.completed += 1; } });

  // Lead source performance.
  const sources = Object.keys(SOURCE_LABEL).map((k) => ({ key: k, f: funnelOf(db, cohort.filter((s) => s.leadSource === k)) })).filter((r) => stageCount(r.f, 'registered') > 0);
  const bestSource = [...sources].sort((a, c) => c.f.net - a.f.net)[0]?.key;

  // Drop-off between consecutive stages.
  const drops = fn.stages.slice(1).map((s, i) => ({ from: fn.stages[i], to: s, lost: Math.max(0, fn.stages[i].count - s.count) }));
  const worst = [...drops].sort((a, c) => c.lost - a.lost)[0];
  const maxLost = Math.max(1, ...drops.map((d) => d.lost));

  // Counsellor performance.
  const counsellors = db.counsellors.map((c) => {
    const mine = cohort.filter((s) => s.counsellorId === c.id); const mids = new Set(mine.map((s) => s.id));
    const bk = db.bookings.filter((x) => mids.has(x.studentId));
    const done = bk.filter((x) => x.status === 'COMPLETED').length;
    const enrolled = new Set(db.enrollments.filter((e) => mids.has(e.studentId) && e.status !== 'WITHDRAWN').map((e) => e.studentId)).size;
    return { c, assigned: mine.length, booked: bk.filter((x) => x.status !== 'CANCELLED').length, done, noShow: bk.filter((x) => x.status === 'NO_SHOW').length, enrolled, open: db.followUps.filter((x) => x.counsellorId === c.id && !x.done && mids.has(x.studentId)).length };
  });

  // Training conversion by result category.
  const cats = [...db.settings.assessment.categories].sort((a, c) => c.min - a.min);
  const catOf = (score: number) => cats.find((c) => score >= c.min) ?? cats[cats.length - 1];
  const scored = cohort.filter((s) => s.assessmentStatus === 'COMPLETED' && s.scorePct != null);
  const training = cats.map((c) => {
    const inCat = scored.filter((s) => catOf(s.scorePct!).key === c.key); const cids = new Set(inCat.map((s) => s.id));
    return { c, completed: inCat.length, counselled: new Set(db.bookings.filter((x) => cids.has(x.studentId) && x.status === 'COMPLETED').map((x) => x.studentId)).size, enrolled: new Set(db.enrollments.filter((e) => cids.has(e.studentId) && e.status !== 'WITHDRAWN').map((e) => e.studentId)).size };
  });

  // Placement outcomes.
  const apps = db.applications.filter((a) => ids.has(a.studentId));
  const appStages = (['APPLIED', 'SHORTLISTED', 'TECHNICAL', 'HR', 'OFFER', 'JOINED', 'REJECTED'] as const).map((st) => ({ st, count: apps.filter((a) => a.stage === st).length }));
  const ctcs = apps.filter((a) => (a.stage === 'JOINED' || a.stage === 'OFFER') && a.finalCtc).map((a) => a.finalCtc!);
  const maxApp = Math.max(1, ...appStages.map((a) => a.count));
  const APP_LABEL: Record<string, string> = { APPLIED: 'Applied', SHORTLISTED: 'Shortlisted', TECHNICAL: 'Technical round', HR: 'HR round', OFFER: 'Offer received', JOINED: 'Joined', REJECTED: 'Not selected' };

  const exportSummary = () => downloadFile('finsckool-executive-summary.csv', toCsv([
    ...fn.stages.map((s, i) => ({ section: 'Funnel', metric: s.label, value: s.count, share_of_registered: pctOf(s.count, n('registered')), step_conversion: i ? pctOf(s.count, fn.stages[i - 1].count) : '' })),
    { section: 'Revenue', metric: 'Gross (INR)', value: fn.gross / 100, share_of_registered: '', step_conversion: '' },
    { section: 'Revenue', metric: 'Refunds (INR)', value: fn.refunds / 100, share_of_registered: '', step_conversion: '' },
    { section: 'Revenue', metric: 'Net (INR)', value: fn.net / 100, share_of_registered: '', step_conversion: '' },
  ]));

  return (
    <div data-testid="super-dashboard">
      <PageHeader title="Executive Overview" description="Business performance from registration to placement, for candidates who registered in the selected period."
        actions={<Button variant="outline" size="sm" onClick={exportSummary} data-testid="export-summary"><Download className="h-3.5 w-3.5" />Export summary</Button>} />
      <FilterBar db={db} value={f} onChange={setF} onReset={reset} />

      <div className="space-y-3" data-testid="exec-kpis">
        <MetricStrip items={row1} />
        <MetricStrip items={row2} />
      </div>

      <div className="mt-4 grid grid-cols-12 gap-4">
        <section className="panel col-span-12 overflow-hidden xl:col-span-7" data-testid="exec-funnel">
          <div className="panel-head"><div><h3 className="panel-title">Conversion funnel</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Unique candidates reaching each stage.</p></div><Link href="/super-admin/funnel" className="link text-[13px]">Funnel analytics</Link></div>
          <MiniTable rows={fn.stages} rowKey={(s) => s.key} cols={[
            { key: 's', header: 'Stage', cell: (s) => <span className="whitespace-nowrap text-ink-900">{s.label}</span> },
            { key: 'n', header: 'Candidates', align: 'right', cell: (s) => <span className="font-medium text-ink-900">{s.count}</span> },
            { key: 'b', header: '', cell: (s) => <Bar value={s.count} max={n('registered')} />, className: 'w-[34%]' },
            { key: 'p', header: 'Of registered', align: 'right', cell: (s) => pctOf(s.count, n('registered')) },
            { key: 'c', header: 'From previous', align: 'right', cell: (s, i) => (i ? pctOf(s.count, fn.stages[i - 1].count) : '—') },
          ]} />
        </section>

        <ChartPanel className="col-span-12 xl:col-span-5" title="Revenue trend" description={`Net revenue captured per ${b.unit} (₹).`} height={250}
          footer={<dl className="grid grid-cols-3 divide-x divide-line text-[13px]">{[['Gross', fn.gross], ['Refunds', fn.refunds], ['Net', fn.net]].map(([l, v]) => <div key={l as string} className="px-4 py-2.5"><dt className="label">{l}</dt><dd className="tabular mt-0.5 font-semibold text-ink-900">{money(v as number)}</dd></div>)}</dl>}
          actions={<Link href="/super-admin/revenue" className="link text-[13px]">Revenue analytics</Link>}>
          {trend.some((t) => t.net) ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} {...GRID} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: C.light }} interval="preserveStartEnd" minTickGap={16} />
                <YAxis tick={AXIS} tickLine={false} axisLine={false} width={44} allowDecimals={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip {...TIP} formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Net revenue']} />
                <RBar dataKey="net" fill={C.ink} radius={[2, 2, 0, 0]} maxBarSize={28} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          ) : <NoData />}
        </ChartPanel>

        <section className="panel col-span-12 overflow-hidden xl:col-span-7" data-testid="exec-sources">
          <div className="panel-head"><div><h3 className="panel-title">Lead source performance</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Last-touch source recorded at registration. The highest net revenue is highlighted.</p></div><Link href="/super-admin/analytics" className="link text-[13px]">Attribution</Link></div>
          <MiniTable rows={sources} rowKey={(r) => r.key} highlight={(r) => sources.length > 1 && r.key === bestSource} cols={[
            { key: 's', header: 'Source', cell: (r) => <span className="whitespace-nowrap text-ink-900">{SOURCE_LABEL[r.key]}</span> },
            { key: 'r', header: 'Registered', align: 'right', cell: (r) => stageCount(r.f, 'registered') },
            { key: 'p', header: 'Paid', align: 'right', cell: (r) => stageCount(r.f, 'paid') },
            { key: 'cv', header: 'Paid rate', align: 'right', cell: (r) => pctOf(stageCount(r.f, 'paid'), stageCount(r.f, 'registered')) },
            { key: 'c', header: 'Completed', align: 'right', cell: (r) => stageCount(r.f, 'completed') },
            { key: 'e', header: 'Enrolled', align: 'right', cell: (r) => stageCount(r.f, 'enrolled') },
            { key: 'n', header: 'Net revenue', align: 'right', cell: (r) => <span className="font-medium text-ink-900">{money(r.f.net)}</span> },
          ]} foot={['All sources', n('registered'), n('paid'), pctOf(n('paid'), n('registered')), n('completed'), n('enrolled'), money(fn.net)]} />
        </section>

        <section className="panel col-span-12 overflow-hidden xl:col-span-5" data-testid="exec-dropoff">
          <div className="panel-head"><div><h3 className="panel-title">Drop-off</h3><p className="mt-0.5 text-[12.5px] text-ink-500">{worst?.lost ? `Largest loss: ${worst.from.label.toLowerCase()} to ${worst.to.label.toLowerCase()}.` : 'Candidates lost between consecutive stages.'}</p></div></div>
          <MiniTable rows={drops} rowKey={(d) => d.to.key} cols={[
            { key: 't', header: 'Transition', cell: (d) => <span className="whitespace-nowrap text-ink-900">{STAGE_SHORT[d.from.key]} <span className="text-ink-400">to</span> {STAGE_SHORT[d.to.key]}</span> },
            { key: 'l', header: 'Lost', align: 'right', cell: (d) => d.lost },
            { key: 'p', header: 'Rate', align: 'right', cell: (d) => pctOf(d.lost, d.from.count) },
            { key: 'b', header: '', cell: (d) => <Bar value={d.lost} max={maxLost} emphasis={d === worst && d.lost > 0} />, className: 'w-[30%]' },
          ]} />
        </section>

        <section className="panel col-span-12 overflow-hidden xl:col-span-7" data-testid="exec-counsellors">
          <div className="panel-head"><div><h3 className="panel-title">Counsellor performance</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Counselling sessions and training enrolments for assigned candidates. Enrol rate is enrolments over completed sessions.</p></div><Link href="/super-admin/teams?tab=counsellors" className="link text-[13px]">Counsellors</Link></div>
          <MiniTable rows={counsellors} rowKey={(r) => r.c.id} cols={[
            { key: 'c', header: 'Counsellor', cell: (r) => <span className="whitespace-nowrap text-ink-900">{r.c.name}</span> },
            { key: 'a', header: 'Assigned', align: 'right', cell: (r) => r.assigned },
            { key: 'b', header: 'Booked', align: 'right', cell: (r) => r.booked },
            { key: 'd', header: 'Completed', align: 'right', cell: (r) => r.done },
            { key: 'n', header: 'No-show', align: 'right', cell: (r) => r.noShow },
            { key: 'e', header: 'Enrolled', align: 'right', cell: (r) => r.enrolled },
            { key: 'cv', header: 'Enrol rate', align: 'right', cell: (r) => pctOf(r.enrolled, r.done) },
            { key: 'f', header: 'Follow-ups', align: 'right', cell: (r) => r.open },
          ]} foot={['All counsellors', sum(counsellors, (r) => r.assigned), sum(counsellors, (r) => r.booked), sum(counsellors, (r) => r.done), sum(counsellors, (r) => r.noShow), sum(counsellors, (r) => r.enrolled), pctOf(sum(counsellors, (r) => r.enrolled), sum(counsellors, (r) => r.done)), sum(counsellors, (r) => r.open)]} />
        </section>

        <ChartPanel className="col-span-12 xl:col-span-5" title="Assessment completion trend" description={`Attempts started and submitted per ${b.unit}.`} height={236} actions={<Legend items={[{ label: 'Started', color: C.light }, { label: 'Submitted', color: C.ink }, { label: 'Registrations', color: C.brand, line: true }]} />}>
          {trend.some((t) => t.started || t.registrations) ? (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trend} margin={{ top: 4, right: 12, left: 0, bottom: 0 }} barGap={1}>
                <CartesianGrid vertical={false} {...GRID} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: C.light }} interval="preserveStartEnd" minTickGap={16} />
                <YAxis tick={AXIS} tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                <Tooltip {...TIP} />
                <RBar dataKey="started" name="Started" fill={C.light} radius={[2, 2, 0, 0]} maxBarSize={14} isAnimationActive={false} />
                <RBar dataKey="completed" name="Submitted" fill={C.ink} radius={[2, 2, 0, 0]} maxBarSize={14} isAnimationActive={false} />
                <Line dataKey="registrations" name="Registrations" stroke={C.brand} strokeWidth={2} dot={false} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          ) : <NoData />}
        </ChartPanel>

        <section className="panel col-span-12 overflow-hidden xl:col-span-7" data-testid="exec-training">
          <div className="panel-head"><div><h3 className="panel-title">Training conversion</h3><p className="mt-0.5 text-[12.5px] text-ink-500">By result category. Training is optional and is recommended from the scored result, never from a changed score.</p></div></div>
          <MiniTable rows={training} rowKey={(r) => r.c.key} cols={[
            { key: 'c', header: 'Result category', cell: (r) => <span className="text-ink-900">{r.c.label}</span> },
            { key: 'r', header: 'Score band', cell: (r, i) => <span className="whitespace-nowrap">{i === 0 ? `${r.c.min}% and above` : `${r.c.min}% to ${cats[i - 1].min - 1}%`}</span> },
            { key: 'n', header: 'Completed', align: 'right', cell: (r) => r.completed },
            { key: 'k', header: 'Counselled', align: 'right', cell: (r) => r.counselled },
            { key: 'e', header: 'Enrolled', align: 'right', cell: (r) => r.enrolled },
            { key: 'cv', header: 'Enrolment rate', align: 'right', cell: (r) => pctOf(r.enrolled, r.completed) },
          ]} foot={['All categories', '', scored.length, sum(training, (r) => r.counselled), sum(training, (r) => r.enrolled), pctOf(sum(training, (r) => r.enrolled), scored.length)]} />
        </section>

        <section className="panel col-span-12 overflow-hidden xl:col-span-5" data-testid="exec-placements">
          <div className="panel-head"><div><h3 className="panel-title">Placement outcomes</h3><p className="mt-0.5 text-[12.5px] text-ink-500">{apps.length} application{apps.length === 1 ? '' : 's'}{ctcs.length ? ` · average offer ₹${avg(ctcs)!.toFixed(1)} LPA` : ''}</p></div><Link href="/super-admin/analytics?tab=outcomes" className="link text-[13px]">Career outcomes</Link></div>
          <MiniTable rows={appStages} rowKey={(r) => r.st} empty="No applications in this period." cols={[
            { key: 's', header: 'Application stage', cell: (r) => <span className="text-ink-900">{APP_LABEL[r.st]}</span> },
            { key: 'n', header: 'Applications', align: 'right', cell: (r) => r.count },
            { key: 'b', header: '', cell: (r) => <Bar value={r.count} max={maxApp} emphasis={r.st === 'JOINED' && r.count > 0} />, className: 'w-[40%]' },
          ]} />
        </section>
      </div>
      <SampleDataNote className="mt-4">Sample data for demonstration, stored in this browser. Candidates, payments and outcomes are fictional and every payment is simulated.</SampleDataNote>
    </div>
  );
}
