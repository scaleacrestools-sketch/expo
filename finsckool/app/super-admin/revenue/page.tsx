'use client';
import * as React from 'react';
import Link from 'next/link';
import { Bar as RBar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download } from 'lucide-react';
import type { DemoDB, Payment, Student } from '@/types';
import { Button, DefList, DemoBadge, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Tabs } from '@/components/ui';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { AXIS, C, ChartPanel, FilterBar, GRID, Legend, MiniTable, NoData, SOURCE_LABEL, TIP, TYPE_LABEL, cohortOf, money, monthKey, monthLabel, pctOf, sum, timeBuckets, useBiFilters, windowStart } from '@/components/super/bi/shared';
import { downloadFile, toCsv } from '@/lib/utils';

const TABS = ['trend', 'summary'] as const;
const isCaptured = (p: Payment) => p.status === 'CAPTURED' || p.status === 'REFUNDED';

interface Rev { orders: number; captured: number; failed: number; gross: number; refunds: number; net: number }
function revOf(pays: Payment[]): Rev {
  const cap = pays.filter(isCaptured);
  const gross = sum(cap, (p) => p.amountPaise), refunds = sum(pays.filter((p) => p.status === 'REFUNDED'), (p) => p.amountPaise);
  return { orders: pays.length, captured: cap.length, failed: pays.filter((p) => p.status === 'FAILED').length, gross, refunds, net: gross - refunds };
}

export default function RevenuePage() {
  const db = useDemo();
  const [tab, setTab] = useTab(TABS);
  const [f, setF, reset] = useBiFilters();
  const [now] = React.useState(() => Date.now());
  if (!db) return <PageSkeleton />;

  const cohort = cohortOf(db, f, now);
  const ids = new Set(cohort.map((s) => s.id));
  const pays = db.payments.filter((p) => ids.has(p.studentId));
  const total = revOf(pays);

  return (
    <div data-testid="super-revenue">
      <PageHeader title={tab === 'summary' ? 'Revenue' : 'Revenue Analytics'} description={tab === 'summary' ? 'Period statement, revenue by product and unit economics.' : 'Collections, refunds and net revenue over time and by segment.'} actions={<DemoBadge label="Simulated payments" />} />
      <FilterBar db={db} value={f} onChange={setF} onReset={reset} />
      <MetricStrip items={[
        { label: 'Gross collected', value: money(total.gross), hint: `${total.captured} captured payment${total.captured === 1 ? '' : 's'}` },
        { label: 'Refunds', value: money(total.refunds), hint: `${pctOf(total.refunds, total.gross)} of gross` },
        { label: 'Net revenue', value: money(total.net), hint: 'Gross less refunds' },
        { label: 'Average order value', value: total.captured ? money(total.gross / total.captured) : '—', hint: `Assessment fee ${money(db.settings.payment.assessmentFeePaise)}` },
        { label: 'Payment success rate', value: pctOf(total.captured, total.captured + total.failed), hint: `${total.failed} failed attempt${total.failed === 1 ? '' : 's'}` },
        { label: 'Revenue per paid candidate', value: total.captured ? money(total.net / new Set(pays.filter(isCaptured).map((p) => p.studentId)).size) : '—', hint: 'Net revenue ÷ paying candidates' },
      ]} />
      <Tabs className="mt-5" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'trend', label: 'Trend and segments' }, { value: 'summary', label: 'Statement and unit economics' }]} />
      <div className="mt-4">{tab === 'trend' ? <Trend db={db} cohort={cohort} pays={pays} range={f.range} now={now} /> : <Summary db={db} cohort={cohort} pays={pays} total={total} />}</div>
      <SampleDataNote className="mt-4">Sample data for demonstration, stored in this browser. Every payment is simulated; no real money has moved.</SampleDataNote>
    </div>
  );
}

function Trend({ db, cohort, pays, range, now }: { db: DemoDB; cohort: Student[]; pays: Payment[]; range: Parameters<typeof windowStart>[0]; now: number }) {
  const cap = pays.filter((p) => isCaptured(p) && p.capturedAt);
  const earliest = cap.reduce<string | undefined>((a, p) => (!a || p.capturedAt! < a ? p.capturedAt : a), undefined);
  const b = timeBuckets(windowStart(range, now, earliest), now);
  const data = b.keys.map((k) => ({ key: k, label: b.label(k), gross: 0, refunds: 0, net: 0 }));
  const at = new Map(data.map((d) => [d.key, d]));
  cap.forEach((p) => { const d = at.get(b.keyOf(p.capturedAt!)); if (d) d.gross += p.amountPaise / 100; });
  pays.filter((p) => p.status === 'REFUNDED' && p.refundedAt).forEach((p) => { const d = at.get(b.keyOf(p.refundedAt!)); if (d) d.refunds += p.amountPaise / 100; });
  let run = 0; const series = data.map((d) => { d.net = d.gross - d.refunds; run += d.net; return { ...d, cumulative: run }; });

  const seg = <K extends string>(keys: K[], label: (k: K) => string, pick: (s: Student) => K | K[]) => keys.map((k) => {
    const st = cohort.filter((s) => { const v = pick(s); return Array.isArray(v) ? v.includes(k) : v === k; }); const sid = new Set(st.map((s) => s.id));
    return { key: k as string, label: label(k), registered: st.length, r: revOf(pays.filter((p) => sid.has(p.studentId))) };
  }).filter((r) => r.registered > 0).sort((a, c) => c.r.net - a.r.net);
  const bySource = seg(Object.keys(SOURCE_LABEL), (k) => SOURCE_LABEL[k], (s) => s.leadSource as string);
  const byType = seg([...new Set(cohort.map((s) => s.candidateType as string))], (k) => TYPE_LABEL[k] ?? k, (s) => s.candidateType as string);
  const total = revOf(pays);
  type Row = (typeof bySource)[number];
  const cols = (head: string) => [
    { key: 'k', header: head, cell: (r: Row) => <span className="whitespace-nowrap text-ink-900">{r.label}</span> },
    { key: 'p', header: 'Paid', align: 'right' as const, cell: (r: Row) => r.r.captured },
    { key: 'g', header: 'Gross', align: 'right' as const, cell: (r: Row) => money(r.r.gross) },
    { key: 'rf', header: 'Refunds', align: 'right' as const, cell: (r: Row) => money(r.r.refunds) },
    { key: 'n', header: 'Net', align: 'right' as const, cell: (r: Row) => <span className="font-medium text-ink-900">{money(r.r.net)}</span> },
    { key: 's', header: 'Share of net', align: 'right' as const, cell: (r: Row) => pctOf(r.r.net, total.net) },
    { key: 'rr', header: 'Per registration', align: 'right' as const, cell: (r: Row) => (r.registered ? money(r.r.net / r.registered) : '—') },
  ];

  return (
    <div className="grid grid-cols-12 gap-4">
      <ChartPanel className="col-span-12" title="Revenue over time" description={`Collected and refunded per ${b.unit}, with cumulative net revenue (₹).`} height={280} actions={<Legend items={[{ label: 'Gross collected', color: C.ink }, { label: 'Refunds', color: C.light }, { label: 'Cumulative net', color: C.brand, line: true }]} />}>
        {series.some((d) => d.gross) ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={series} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barGap={1}>
              <CartesianGrid vertical={false} {...GRID} />
              <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: C.light }} interval="preserveStartEnd" minTickGap={18} />
              <YAxis yAxisId="l" tick={AXIS} tickLine={false} axisLine={false} width={48} allowDecimals={false} tickFormatter={(v) => `₹${v}`} />
              <YAxis yAxisId="r" orientation="right" tick={AXIS} tickLine={false} axisLine={false} width={52} allowDecimals={false} tickFormatter={(v) => `₹${v}`} />
              <Tooltip {...TIP} formatter={(v, name) => [`₹${Number(v).toLocaleString('en-IN')}`, name]} />
              <RBar yAxisId="l" dataKey="gross" name="Gross collected" fill={C.ink} radius={[2, 2, 0, 0]} maxBarSize={22} isAnimationActive={false} />
              <RBar yAxisId="l" dataKey="refunds" name="Refunds" fill={C.light} radius={[2, 2, 0, 0]} maxBarSize={22} isAnimationActive={false} />
              <Line yAxisId="r" dataKey="cumulative" name="Cumulative net" stroke={C.brand} strokeWidth={2} dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        ) : <NoData />}
      </ChartPanel>
      <section className="panel col-span-12 overflow-hidden xl:col-span-6">
        <div className="panel-head"><h3 className="panel-title">Revenue by lead source</h3></div>
        <MiniTable rows={bySource} rowKey={(r) => r.key} cols={cols('Source')} foot={['Total', total.captured, money(total.gross), money(total.refunds), money(total.net), total.net ? '100.0%' : '—', cohort.length ? money(total.net / cohort.length) : '—']} />
      </section>
      <section className="panel col-span-12 overflow-hidden xl:col-span-6">
        <div className="panel-head"><h3 className="panel-title">Revenue by candidate type</h3></div>
        <MiniTable rows={byType} rowKey={(r) => r.key} cols={cols('Candidate type')} foot={['Total', total.captured, money(total.gross), money(total.refunds), money(total.net), total.net ? '100.0%' : '—', cohort.length ? money(total.net / cohort.length) : '—']} />
      </section>
      <p className="col-span-12 -mt-1 text-[12px] text-ink-500">Lead source is the last touch recorded at registration. See <Link href="/super-admin/analytics" className="link">Marketing Attribution</Link> for spend and cost figures. {db.settings.payment.trainingFeePaise == null && 'Training revenue is not shown because no training fee has been approved.'}</p>
    </div>
  );
}

function Summary({ db, cohort, pays, total }: { db: DemoDB; cohort: Student[]; pays: Payment[]; total: Rev }) {
  const months = [...new Set(pays.map((p) => monthKey(p.capturedAt ?? p.createdAt)))].sort().reverse();
  const rows = months.map((m) => ({ m, r: revOf(pays.filter((p) => monthKey(p.capturedAt ?? p.createdAt) === m)) }));
  const ids = new Set(cohort.map((s) => s.id));
  const enr = db.enrollments.filter((e) => ids.has(e.studentId));
  const trainingPaid = sum(enr, (e) => e.paidPaise);
  const assess = revOf(pays.filter((p) => p.purpose === 'ASSESSMENT')), training = revOf(pays.filter((p) => p.purpose === 'TRAINING'));
  const products = [
    { key: 'a', name: db.products.find((p) => p.kind === 'ASSESSMENT')?.name ?? 'Assessment', price: money(db.settings.payment.assessmentFeePaise), units: assess.captured, r: assess },
    { key: 't', name: db.products.find((p) => p.kind === 'TRAINING')?.name ?? 'Training programme', price: db.settings.payment.trainingFeePaise == null ? 'Not configured' : money(db.settings.payment.trainingFeePaise), units: enr.filter((e) => e.status !== 'WITHDRAWN').length, r: { ...training, gross: training.gross + trainingPaid, net: training.net + trainingPaid } },
  ];
  // Spend is recorded per campaign as a campaign-to-date figure, so cost ratios always use all-time platform records.
  const spend = sum(db.campaigns, (c) => c.spendPaise);
  const paidSources = new Set(db.campaigns.map((c) => c.source));
  const adStudents = db.students.filter((s) => paidSources.has(s.leadSource)); const adIds = new Set(adStudents.map((s) => s.id));
  const adRev = revOf(db.payments.filter((p) => adIds.has(p.studentId)));
  const adPaid = new Set(db.payments.filter((p) => adIds.has(p.studentId) && isCaptured(p)).map((p) => p.studentId)).size;

  const exportCsv = () => downloadFile('finsckool-revenue-statement.csv', toCsv(rows.map(({ m, r }) => ({ month: monthLabel(m), orders: r.orders, captured: r.captured, failed: r.failed, gross_inr: r.gross / 100, refunds_inr: r.refunds / 100, net_inr: r.net / 100 }))));

  return (
    <div className="grid grid-cols-12 gap-4">
      <section className="panel col-span-12 overflow-hidden xl:col-span-8" data-testid="revenue-statement">
        <div className="panel-head"><div><h3 className="panel-title">Monthly statement</h3><p className="mt-0.5 text-[12.5px] text-ink-500">By capture month, Indian Standard Time.</p></div><Button variant="outline" size="sm" onClick={exportCsv}><Download className="h-3.5 w-3.5" />Export CSV</Button></div>
        <MiniTable rows={rows} rowKey={(r) => r.m} empty="No payments in this period." cols={[
          { key: 'm', header: 'Month', cell: (r) => <span className="whitespace-nowrap font-medium text-ink-900">{monthLabel(r.m)}</span> },
          { key: 'o', header: 'Orders', align: 'right', cell: (r) => r.r.orders },
          { key: 'c', header: 'Captured', align: 'right', cell: (r) => r.r.captured },
          { key: 'f', header: 'Failed', align: 'right', cell: (r) => r.r.failed },
          { key: 'g', header: 'Gross', align: 'right', cell: (r) => money(r.r.gross) },
          { key: 'rf', header: 'Refunds', align: 'right', cell: (r) => money(r.r.refunds) },
          { key: 'n', header: 'Net', align: 'right', cell: (r) => <span className="font-medium text-ink-900">{money(r.r.net)}</span> },
          { key: 'a', header: 'Avg. order', align: 'right', cell: (r) => (r.r.captured ? money(r.r.gross / r.r.captured) : '—') },
        ]} foot={['Total', total.orders, total.captured, total.failed, money(total.gross), money(total.refunds), money(total.net), total.captured ? money(total.gross / total.captured) : '—']} />
      </section>
      <section className="panel col-span-12 xl:col-span-4" data-testid="unit-economics">
        <div className="panel-head"><div><h3 className="panel-title">Unit economics</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Paid sources, all time. Spend is entered per campaign.</p></div></div>
        <div className="px-4 py-1">
          <DefList items={[
            ['Recorded ad spend', money(spend)],
            ['Registrations from paid sources', adStudents.length],
            ['Cost per registration', adStudents.length ? money(spend / adStudents.length) : '—'],
            ['Paying candidates from paid sources', adPaid],
            ['Cost per paying candidate', adPaid ? money(spend / adPaid) : '—'],
            ['Net assessment revenue from paid sources', money(adRev.net)],
            ['Return on ad spend (assessment fee only)', spend ? `${(adRev.net / spend).toFixed(2)}x` : '—'],
          ]} />
        </div>
        <p className="border-t border-line px-4 py-2.5 text-[12px] leading-relaxed text-ink-500">The assessment fee is not designed to recover acquisition cost on its own. Spend figures are sample values edited under <Link href="/super-admin/analytics" className="link">Marketing Attribution</Link>.</p>
      </section>
      <section className="panel col-span-12 overflow-hidden" data-testid="revenue-products">
        <div className="panel-head"><h3 className="panel-title">Revenue by product</h3><Link href="/super-admin/products?tab=pricing" className="link text-[13px]">Pricing</Link></div>
        <MiniTable rows={products} rowKey={(r) => r.key} cols={[
          { key: 'n', header: 'Product', cell: (r) => <span className="font-medium text-ink-900">{r.name}</span> },
          { key: 'p', header: 'Current price', align: 'right', cell: (r) => <span className={r.price === 'Not configured' ? 'text-ink-400' : ''}>{r.price}</span> },
          { key: 'u', header: 'Units', align: 'right', cell: (r) => r.units },
          { key: 'g', header: 'Gross', align: 'right', cell: (r) => money(r.r.gross) },
          { key: 'rf', header: 'Refunds', align: 'right', cell: (r) => money(r.r.refunds) },
          { key: 'nt', header: 'Net', align: 'right', cell: (r) => <span className="font-medium text-ink-900">{money(r.r.net)}</span> },
        ]} />
        {db.settings.payment.trainingFeePaise == null && <p className="border-t border-line px-4 py-2 text-[12px] text-ink-500">Training enrolments are counted, but no fee is recorded against them because a training fee has not been approved.</p>}
      </section>
    </div>
  );
}
