'use client';
import * as React from 'react';
import { Bar as RBar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download } from 'lucide-react';
import type { Student } from '@/types';
import { Button, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Segmented } from '@/components/ui';
import { useDemo } from '@/services/mock/store';
import { AXIS, Bar, C, ChartPanel, FilterBar, GRID, MiniTable, NoData, SOURCE_LABEL, TIP, TYPE_LABEL, cohortOf, countBy, funnelOf, pctOf, stageCount, useBiFilters, type FunnelData } from '@/components/super/bi/shared';
import { downloadFile, toCsv } from '@/lib/utils';

type Split = 'source' | 'type' | 'domain' | 'city';
const SPLIT_LABEL: Record<Split, string> = { source: 'Lead source', type: 'Candidate type', domain: 'Career domain', city: 'City' };
const SHORT: Record<string, string> = { registered: 'Registered', paid: 'Paid', started: 'Started', completed: 'Completed', released: 'Result', booked: 'Booked', counselled: 'Counselled', enrolled: 'Enrolled', placed: 'Placed' };

/** Median hours between two timestamps across candidates that have both. */
function medianHours(pairs: [string | undefined, string | undefined][]): string {
  const xs = pairs.filter(([a, b]) => a && b).map(([a, b]) => (Date.parse(b!) - Date.parse(a!)) / 3600_000).filter((h) => h >= 0).sort((a, b) => a - b);
  if (!xs.length) return '—';
  const m = xs[Math.floor(xs.length / 2)];
  return m < 1 ? `${Math.max(1, Math.round(m * 60))} min` : m < 48 ? `${m.toFixed(1)} h` : `${(m / 24).toFixed(1)} days`;
}

export default function FunnelPage() {
  const db = useDemo();
  const [f, setF, reset] = useBiFilters();
  const [split, setSplit] = React.useState<Split>('source');
  const [now] = React.useState(() => Date.now());
  if (!db) return <PageSkeleton />;

  const cohort = cohortOf(db, f, now);
  const fn = funnelOf(db, cohort);
  const reg = stageCount(fn, 'registered');
  const drops = fn.stages.map((s, i) => (i ? Math.max(0, fn.stages[i - 1].count - s.count) : 0));
  const worstIdx = drops.indexOf(Math.max(...drops));

  // Time to reach the next stage, from recorded timestamps.
  const pay = new Map(db.payments.filter((p) => p.capturedAt && p.purpose === 'ASSESSMENT').map((p) => [p.studentId, p.capturedAt!]));
  const att = new Map(db.attempts.map((a) => [a.studentId, a]));
  const firstBooking = new Map<string, string>();
  db.bookings.forEach((b) => { if (!firstBooking.has(b.studentId) || b.at < firstBooking.get(b.studentId)!) firstBooking.set(b.studentId, b.at); });
  const enr = new Map(db.enrollments.map((e) => [e.studentId, e.startedAt]));
  const time: Record<string, string> = {
    paid: medianHours(cohort.map((s) => [s.createdAt, pay.get(s.id)])),
    started: medianHours(cohort.map((s) => [pay.get(s.id), att.get(s.id)?.startedAt])),
    completed: medianHours(cohort.map((s) => [att.get(s.id)?.startedAt, att.get(s.id)?.result?.submittedAt])),
    booked: medianHours(cohort.map((s) => [att.get(s.id)?.result?.submittedAt, firstBooking.get(s.id)])),
    enrolled: medianHours(cohort.map((s) => [firstBooking.get(s.id), enr.get(s.id)])),
  };

  const keyOf = (s: Student): string | string[] => split === 'source' ? SOURCE_LABEL[s.leadSource] : split === 'type' ? (TYPE_LABEL[s.candidateType] ?? s.candidateType) : split === 'domain' ? s.domains : s.city;
  const segments: { key: string; f: FunnelData }[] = countBy(cohort, keyOf).slice(0, 12).map((g) => ({ key: g.key, f: funnelOf(db, g.rows) }));
  const bestPaid = [...segments].filter((s) => stageCount(s.f, 'registered') >= 2).sort((a, b) => stageCount(b.f, 'paid') / stageCount(b.f, 'registered') - stageCount(a.f, 'paid') / stageCount(a.f, 'registered'))[0]?.key;

  const chart = fn.stages.map((s) => ({ label: SHORT[s.key], count: s.count }));
  const exportCsv = () => downloadFile('finsckool-funnel.csv', toCsv(fn.stages.map((s, i) => ({ stage: s.label, candidates: s.count, share_of_registered: pctOf(s.count, reg), conversion_from_previous: i ? pctOf(s.count, fn.stages[i - 1].count) : '', lost_from_previous: drops[i], median_time_from_previous: time[s.key] ?? '' }))));

  return (
    <div data-testid="super-funnel">
      <PageHeader title="Funnel Analytics" description="Stage-by-stage conversion and drop-off for candidates who registered in the selected period."
        actions={<Button variant="outline" size="sm" onClick={exportCsv}><Download className="h-3.5 w-3.5" />Export CSV</Button>} />
      <FilterBar db={db} value={f} onChange={setF} onReset={reset} />

      <MetricStrip items={[
        { label: 'Registered', value: reg },
        { label: 'Registration to payment', value: pctOf(stageCount(fn, 'paid'), reg), hint: `${stageCount(fn, 'paid')} paid` },
        { label: 'Payment to completion', value: pctOf(stageCount(fn, 'completed'), stageCount(fn, 'paid')), hint: `${stageCount(fn, 'completed')} completed` },
        { label: 'Completion to counselling', value: pctOf(stageCount(fn, 'counselled'), stageCount(fn, 'completed')), hint: `${stageCount(fn, 'counselled')} counselled` },
        { label: 'Counselling to enrolment', value: pctOf(stageCount(fn, 'enrolled'), stageCount(fn, 'counselled')), hint: `${stageCount(fn, 'enrolled')} enrolled` },
        { label: 'Registration to placement', value: pctOf(stageCount(fn, 'placed'), reg), hint: `${stageCount(fn, 'placed')} placed` },
      ]} />

      <div className="mt-4 grid grid-cols-12 gap-4">
        <section className="panel col-span-12 overflow-hidden xl:col-span-8" data-testid="funnel-stages">
          <div className="panel-head"><div><h3 className="panel-title">Stage conversion</h3><p className="mt-0.5 text-[12.5px] text-ink-500">The step with the largest loss is highlighted. Times are medians from recorded timestamps.</p></div></div>
          <MiniTable rows={fn.stages} rowKey={(s) => s.key} highlight={(s) => drops[worstIdx] > 0 && fn.stages[worstIdx].key === s.key} cols={[
            { key: 'i', header: '#', cell: (_s, i) => <span className="tabular text-ink-400">{i + 1}</span>, className: 'w-8' },
            { key: 's', header: 'Stage', cell: (s) => <span className="whitespace-nowrap font-medium text-ink-900">{s.label}</span> },
            { key: 'n', header: 'Candidates', align: 'right', cell: (s) => s.count },
            { key: 'b', header: '', cell: (s) => <Bar value={s.count} max={reg} />, className: 'w-[22%]' },
            { key: 'p', header: 'Of registered', align: 'right', cell: (s) => pctOf(s.count, reg) },
            { key: 'c', header: 'Step conversion', align: 'right', cell: (s, i) => (i ? pctOf(s.count, fn.stages[i - 1].count) : '—') },
            { key: 'l', header: 'Lost at step', align: 'right', cell: (_s, i) => (i ? drops[i] : '—') },
            { key: 'd', header: 'Drop-off', align: 'right', cell: (_s, i) => (i ? pctOf(drops[i], fn.stages[i - 1].count) : '—') },
            { key: 't', header: 'Median time', align: 'right', cell: (s) => <span className="whitespace-nowrap">{time[s.key] ?? '—'}</span> },
          ]} />
        </section>
        <ChartPanel className="col-span-12 xl:col-span-4" title="Candidates by stage" description="Unique candidates. Yellow marks the largest drop." height={330}>
          {reg ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} layout="vertical" margin={{ top: 0, right: 36, left: 8, bottom: 0 }}>
                <CartesianGrid horizontal={false} {...GRID} />
                <XAxis type="number" tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: C.light }} width={78} />
                <Tooltip {...TIP} formatter={(v) => [v, 'Candidates']} />
                <RBar dataKey="count" radius={[0, 2, 2, 0]} maxBarSize={18} isAnimationActive={false}>
                  {chart.map((_c, i) => <Cell key={i} fill={i === worstIdx && drops[worstIdx] > 0 ? C.brand : C.ink} />)}
                  <LabelList dataKey="count" position="right" style={{ fontSize: 11, fill: '#3F3F46' }} />
                </RBar>
              </BarChart>
            </ResponsiveContainer>
          ) : <NoData />}
        </ChartPanel>

        <section className="panel col-span-12 overflow-hidden" data-testid="funnel-segments">
          <div className="panel-head">
            <div><h3 className="panel-title">Conversion by {SPLIT_LABEL[split].toLowerCase()}</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Counts with the share of that segment&apos;s registrations. The best registration-to-payment rate is highlighted (segments with two or more registrations).</p></div>
            <Segmented size="sm" label="Compare by" value={split} onChange={setSplit} options={(Object.keys(SPLIT_LABEL) as Split[]).map((k) => ({ value: k, label: SPLIT_LABEL[k] }))} />
          </div>
          <MiniTable rows={segments} rowKey={(r) => r.key} highlight={(r) => segments.length > 1 && r.key === bestPaid} cols={[
            { key: 'k', header: SPLIT_LABEL[split], cell: (r) => <span className="whitespace-nowrap font-medium text-ink-900">{r.key}</span> },
            ...fn.stages.map((st) => ({ key: st.key, header: SHORT[st.key], align: 'right' as const, cell: (r: { key: string; f: FunnelData }) => {
              const c = stageCount(r.f, st.key), base = stageCount(r.f, 'registered');
              return st.key === 'registered' ? c : <span className="whitespace-nowrap">{c} <span className="text-ink-400">{pctOf(c, base, 0)}</span></span>;
            } })),
          ]} />
          {split === 'domain' && <p className="border-t border-line px-4 py-2 text-[12px] text-ink-500">A candidate who chose several domains is counted in each of them.</p>}
        </section>
      </div>
      <SampleDataNote className="mt-4">Sample data for demonstration, stored in this browser. With a small sample, single candidates move the percentages noticeably.</SampleDataNote>
    </div>
  );
}
