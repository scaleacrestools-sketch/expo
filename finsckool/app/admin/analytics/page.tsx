'use client';
import * as React from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, LabelList, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BadgePercent, CircleDollarSign, IndianRupee, Megaphone, MousePointerClick, RotateCcw, Target, TrendingUp, UserCheck, Users, Wallet } from 'lucide-react';
import type { Attribution, Campaign, DemoDB, Student } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, Dialog, Field, Input, PageHeader, PageSkeleton, Progress, SampleDataNote, Select, StatCard, StatusBadge, Tabs, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { updateCampaign } from '@/services/mock/actions-admin-core';
import { AXIS, CHART, ChartCard, DAY, Legend, NoData, RangePicker, SOURCE_COLOR, SOURCE_LABEL, TIP, inRange, rangeStart, shortDay, timeBuckets, type RangeKey } from '@/components/dashboard/admin-core-shared';
import { inr } from '@/lib/utils';

const TABS = ['marketing', 'revenue'] as const;
const pctOf = (n: number, d: number) => (d ? `${((n / d) * 100).toFixed(1)}%` : '—');
const money = (paise: number | null) => (paise == null || !Number.isFinite(paise) ? '—' : inr(paise >= 100_00 ? Math.round(paise / 100) * 100 : Math.round(paise)));
const EVENTS = ['PageView', 'ViewContent', 'Lead', 'CompleteRegistration', 'InitiateCheckout', 'Purchase', 'AssessmentStarted', 'AssessmentCompleted', 'CounsellingBooked', 'TrainingEnrolled', 'PlacementCompleted'];

interface Funnel { key: string; label: string; students: Student[]; registered: number; paid: number; started: number; completed: number; booked: number; attended: number; enrolled: number; placed: number; gross: number; refunds: number }
function funnelOf(db: DemoDB, key: string, label: string, students: Student[]): Funnel {
  const ids = new Set(students.map((s) => s.id));
  const pays = db.payments.filter((p) => ids.has(p.studentId) && p.purpose === 'ASSESSMENT');
  const book = db.bookings.filter((b) => ids.has(b.studentId));
  return {
    key, label, students, registered: students.length,
    paid: students.filter((s) => s.paymentStatus === 'SUCCESS' || s.paymentStatus === 'REFUNDED').length,
    started: new Set(db.attempts.filter((a) => ids.has(a.studentId)).map((a) => a.studentId)).size,
    completed: students.filter((s) => s.assessmentStatus === 'COMPLETED').length,
    booked: new Set(book.filter((b) => b.status !== 'CANCELLED').map((b) => b.studentId)).size,
    attended: new Set(book.filter((b) => b.status === 'COMPLETED').map((b) => b.studentId)).size,
    enrolled: db.enrollments.filter((e) => ids.has(e.studentId) && e.status !== 'WITHDRAWN').length,
    placed: new Set(db.applications.filter((a) => ids.has(a.studentId) && a.stage === 'JOINED').map((a) => a.studentId)).size,
    gross: pays.filter((p) => p.status === 'CAPTURED' || p.status === 'REFUNDED').reduce((a, p) => a + p.amountPaise, 0),
    refunds: pays.filter((p) => p.status === 'REFUNDED').reduce((a, p) => a + p.amountPaise, 0),
  };
}

export default function AnalyticsPage() {
  const db = useDemo();
  const [tab, setTab] = useTab(TABS);
  const [range, setRange] = React.useState<RangeKey>('all');
  const [now] = React.useState(() => Date.now());
  if (!db) return <PageSkeleton />;
  const start = rangeStart(range, now);
  const cohort = db.students.filter((s) => inRange(s.createdAt, start));
  return (
    <div>
      <PageHeader title={tab === 'revenue' ? 'Revenue Analytics' : 'Analytics'} description="Marketing attribution and business-level revenue. Platform figures cover candidates who registered in the selected period." actions={<RangePicker value={range} onChange={setRange} />} />
      <Tabs value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'marketing', label: 'Marketing and attribution' }, { value: 'revenue', label: 'Revenue and conversion' }]} />
      <div className="mt-5">{tab === 'marketing' ? <Marketing db={db} cohort={cohort} range={range} /> : <Revenue db={db} cohort={cohort} start={start} now={now} range={range} />}</div>
    </div>
  );
}

// ------------------------------------------------------------------ Marketing
function Marketing({ db, cohort, range }: { db: DemoDB; cohort: Student[]; range: RangeKey }) {
  const actor = useActor();
  const toast = useToast();
  const [model, setModel] = React.useState<'lastTouch' | 'firstTouch'>('lastTouch');
  const [edit, setEdit] = React.useState<{ c: Campaign; budget: string; spend: string; target: string; leads: string } | null>(null);
  const [now] = React.useState(() => Date.now());

  const bySource = Object.keys(SOURCE_LABEL).map((k) => funnelOf(db, k, SOURCE_LABEL[k], cohort.filter((s) => s.leadSource === k)));
  const total = funnelOf(db, 'ALL', 'All sources', cohort);
  // Spend is recorded per campaign as a campaign-to-date figure, so cost metrics always use all-time platform records.
  const allTime = (src: string) => funnelOf(db, src, src, db.students.filter((s) => s.leadSource === src));
  const spend = db.campaigns.reduce((a, c) => a + c.spendPaise, 0);
  const budget = db.campaigns.reduce((a, c) => a + c.budgetPaise, 0);
  const reported = db.campaigns.reduce((a, c) => a + c.leads, 0);
  const paidSources = new Set(db.campaigns.map((c) => c.source));
  const adFunnel = funnelOf(db, 'ADS', 'Paid sources', db.students.filter((s) => paidSources.has(s.leadSource)));

  const utmRows = React.useMemo(() => {
    const m = new Map<string, { key: string; source: string; medium: string; campaign: string; students: Student[] }>();
    cohort.forEach((s) => {
      const a: Attribution | undefined = s[model];
      const source = a?.utm_source || '(direct)', medium = a?.utm_medium || '(none)', campaign = a?.utm_campaign || '(not set)';
      const key = `${source}|${medium}|${campaign}`;
      if (!m.has(key)) m.set(key, { key, source, medium, campaign, students: [] });
      m.get(key)!.students.push(s);
    });
    return [...m.values()].map((r) => ({ ...r, f: funnelOf(db, r.key, r.key, r.students) }));
  }, [cohort, model, db]);

  const chart = bySource.filter((f) => f.registered > 0).map((f) => ({ source: f.label, Registered: f.registered, Paid: f.paid, Completed: f.completed, Counselling: f.booked }));
  const dedupe = EVENTS.map((name) => { const ev = db.trackingEvents.filter((e) => e.name === name); return { name, browser: ev.filter((e) => e.source === 'BROWSER').length, server: ev.filter((e) => e.source === 'SERVER').length, unique: new Set(ev.map((e) => e.dedupeKey)).size }; });
  const hasEvents = dedupe.some((d) => d.browser + d.server > 0);

  type Utm = (typeof utmRows)[number];
  const utmCols: Column<Utm>[] = [
    { key: 'source', header: 'utm_source', sort: (r) => r.source, csv: (r) => r.source, cell: (r) => <span className="font-medium text-ink-900">{r.source}</span> },
    { key: 'medium', header: 'utm_medium', sort: (r) => r.medium, csv: (r) => r.medium, cell: (r) => <span className="text-ink-700">{r.medium}</span> },
    { key: 'campaign', header: 'utm_campaign', sort: (r) => r.campaign, csv: (r) => r.campaign, cell: (r) => <span className="tabular text-[12.5px] text-ink-500">{r.campaign}</span> },
    { key: 'reg', header: 'Registrations', align: 'right', sort: (r) => r.f.registered, cell: (r) => r.f.registered },
    { key: 'paid', header: 'Paid', align: 'right', sort: (r) => r.f.paid, cell: (r) => r.f.paid },
    { key: 'conv', header: 'Paid rate', align: 'right', sort: (r) => (r.f.registered ? r.f.paid / r.f.registered : 0), csv: (r) => pctOf(r.f.paid, r.f.registered), cell: (r) => pctOf(r.f.paid, r.f.registered) },
    { key: 'done', header: 'Completed', align: 'right', sort: (r) => r.f.completed, cell: (r) => r.f.completed },
    { key: 'book', header: 'Counselling', align: 'right', sort: (r) => r.f.booked, cell: (r) => r.f.booked },
    { key: 'enr', header: 'Enrolled', align: 'right', sort: (r) => r.f.enrolled, cell: (r) => r.f.enrolled },
    { key: 'rev', header: 'Net assessment revenue', align: 'right', sort: (r) => r.f.gross - r.f.refunds, csv: (r) => (r.f.gross - r.f.refunds) / 100, cell: (r) => inr(r.f.gross - r.f.refunds) },
  ];

  const save = () => {
    if (!edit) return;
    const v = [edit.budget, edit.spend, edit.target, edit.leads].map(Number);
    if (v.some((x) => !Number.isFinite(x) || x < 0)) { toast({ tone: 'error', title: 'Enter valid non-negative numbers' }); return; }
    updateCampaign(edit.c.id, { budgetPaise: v[0] * 100, spendPaise: v[1] * 100, targetCplPaise: v[2] * 100, leads: v[3] }, actor);
    toast({ tone: 'success', title: 'Campaign updated' }); setEdit(null);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Advertising spend" value={inr(spend)} icon={Megaphone} hint={`${pctOf(spend, budget)} of ${inr(budget)} budget`} />
        <StatCard label="Reported leads" value={reported.toLocaleString('en-IN')} icon={MousePointerClick} hint="From ad platforms" />
        <StatCard label="Cost per lead" value={money(reported ? spend / reported : null)} icon={Target} tone="brand" hint="Spend over reported leads" />
        <StatCard label="Cost per registration" value={money(adFunnel.registered ? spend / adFunnel.registered : null)} icon={Users} hint={`${adFunnel.registered} registered from paid sources`} />
        <StatCard label="Cost per paid assessment" value={money(adFunnel.paid ? spend / adFunnel.paid : null)} icon={UserCheck} hint={`${adFunnel.paid} paid from paid sources`} />
        <StatCard label="ROAS on assessment fee" value={spend ? `${((adFunnel.gross - adFunnel.refunds) / spend).toFixed(2)}x` : '—'} icon={TrendingUp} hint="Net assessment revenue over spend" />
        <StatCard label="Registrations in period" value={total.registered} icon={Users} tone="blue" hint="Counted from platform records" />
        <StatCard label="Paid conversion in period" value={pctOf(total.paid, total.registered)} icon={BadgePercent} tone="green" hint={`${total.paid} of ${total.registered} registered`} />
      </div>
      <Alert tone="info" title="How to read these figures">Spend, budget and reported leads are campaign-to-date figures entered per campaign, and are sample values in this preview. Registrations, payments and outcomes are counted from platform records. Cost metrics therefore use all-time platform records; the tables and charts below follow the selected period{range === 'all' ? '' : ` (last ${range} days)`}. No ad platform is connected, so nothing is imported automatically.</Alert>

      <Card className="overflow-hidden">
        <CardHeader title="Campaign performance" description="Budgets and target cost per lead are configurable. Platform columns count candidates attributed to the campaign's source." className="pb-4" />
        <div className="scroll-thin overflow-x-auto">
          <table className="w-full min-w-max border-collapse">
            <thead className="bg-surface/70"><tr>{['Campaign', 'Source', 'Budget used', 'Spend', 'Reported leads', 'Cost per lead', 'Target CPL', 'Registered', 'Paid', 'Cost per paid', 'Enrolled', ''].map((h, i) => <th key={i} className={`th ${i >= 3 && i <= 10 ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {db.campaigns.map((c) => { const f = allTime(c.source); const cpl = c.leads ? c.spendPaise / c.leads : null; const over = cpl != null && cpl > c.targetCplPaise; return (
                <tr key={c.id}>
                  <td className="td font-medium text-ink-900">{c.name}</td>
                  <td className="td"><span className="inline-flex items-center gap-1.5 text-ink-700"><span className="h-2 w-2 rounded-sm" style={{ background: SOURCE_COLOR[c.source] }} aria-hidden />{SOURCE_LABEL[c.source]}</span></td>
                  <td className="td"><span className="block w-36"><span className="mb-1 block text-[11.5px] tabular text-ink-500">{pctOf(c.spendPaise, c.budgetPaise)} of {inr(c.budgetPaise)}</span><Progress value={c.budgetPaise ? (c.spendPaise / c.budgetPaise) * 100 : 0} tone={c.spendPaise > c.budgetPaise ? 'red' : 'ink'} label="Budget used" /></span></td>
                  <td className="td tabular text-right text-ink-900">{inr(c.spendPaise)}</td><td className="td tabular text-right text-ink-700">{c.leads.toLocaleString('en-IN')}</td>
                  <td className="td tabular text-right"><span className={over ? 'font-semibold text-danger' : 'font-semibold text-success'}>{money(cpl)}</span></td>
                  <td className="td tabular text-right text-ink-500">{inr(c.targetCplPaise)}<Badge tone={over ? 'red' : 'green'} className="ml-2">{over ? 'Above target' : 'On target'}</Badge></td>
                  <td className="td tabular text-right text-ink-700">{f.registered}</td><td className="td tabular text-right text-ink-700">{f.paid}</td>
                  <td className="td tabular text-right text-ink-700">{money(f.paid ? c.spendPaise / f.paid : null)}</td><td className="td tabular text-right text-ink-700">{f.enrolled}</td>
                  <td className="td text-right"><Button variant="outline" size="sm" onClick={() => setEdit({ c, budget: String(c.budgetPaise / 100), spend: String(c.spendPaise / 100), target: String(c.targetCplPaise / 100), leads: String(c.leads) })}>Edit targets</Button></td>
                </tr>
              ); })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-5">
        <ChartCard className="xl:col-span-3" title="Funnel by lead source" description="Candidates reaching each step, by attributed source" height={280}
          action={<Legend items={[{ label: 'Registered', color: CHART.pale }, { label: 'Paid', color: CHART.ink }, { label: 'Completed', color: CHART.brand }, { label: 'Counselling', color: CHART.grey }]} />}>
          {chart.length === 0 ? <NoData /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 8, right: 12, left: -22, bottom: 0 }} barGap={2}>
                <CartesianGrid stroke={CHART.pale} vertical={false} />
                <XAxis dataKey="source" tick={AXIS} tickLine={false} axisLine={{ stroke: CHART.pale }} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} />
                <Bar dataKey="Registered" fill={CHART.pale} radius={[3, 3, 0, 0]} maxBarSize={18} /><Bar dataKey="Paid" fill={CHART.ink} radius={[3, 3, 0, 0]} maxBarSize={18} />
                <Bar dataKey="Completed" fill={CHART.brand} radius={[3, 3, 0, 0]} maxBarSize={18} /><Bar dataKey="Counselling" fill={CHART.grey} radius={[3, 3, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader title="Source conversion" description="Rates within each source" className="pb-4" />
          <div className="scroll-thin overflow-x-auto"><table className="w-full border-collapse">
            <thead className="bg-surface/70"><tr><th className="th">Source</th><th className="th text-right">Reg.</th><th className="th text-right">Paid</th><th className="th text-right">Completed</th><th className="th text-right">Enrolled</th></tr></thead>
            <tbody className="divide-y divide-line">
              {[...bySource.filter((f) => f.registered > 0), total].map((f) => (
                <tr key={f.key} className={f.key === 'ALL' ? 'bg-surface/60 font-medium' : ''}>
                  <td className="td text-ink-900">{f.label}</td><td className="td tabular text-right text-ink-700">{f.registered}</td>
                  <td className="td tabular text-right text-ink-700">{pctOf(f.paid, f.registered)}</td><td className="td tabular text-right text-ink-700">{pctOf(f.completed, f.paid)}</td><td className="td tabular text-right text-ink-700">{pctOf(f.enrolled, f.completed)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <p className="px-5 py-3 text-[12px] text-ink-400">Paid is a share of registered, completed a share of paid, enrolled a share of completed.</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader title="UTM performance" description="Campaign parameters captured on the landing page and stored with the registration" className="pb-4"
          action={<Select aria-label="Attribution model" className="h-9 w-auto py-0 text-[13px]" value={model} onChange={(e) => setModel(e.target.value as 'lastTouch' | 'firstTouch')}><option value="lastTouch">Last-touch attribution</option><option value="firstTouch">First-touch attribution</option></Select>} />
        <DataTable rows={utmRows} columns={utmCols} rowKey={(r) => r.key} search={(r) => r.key} searchPlaceholder="Search source, medium or campaign…" exportName="finsckool-utm-performance" initialSort={{ key: 'reg', dir: 'desc' }} emptyTitle="No registrations in this period" />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader title="Conversion events" description="Each conversion is recorded once from the browser and once from the server with a shared key, then counted once." className="pb-4" />
          <div className="scroll-thin overflow-x-auto"><table className="w-full border-collapse">
            <thead className="bg-surface/70"><tr><th className="th">Event</th><th className="th text-right">Browser</th><th className="th text-right">Server</th><th className="th text-right">Deduplicated</th></tr></thead>
            <tbody className="divide-y divide-line">{dedupe.map((d) => <tr key={d.name}><td className="td tabular text-[12.5px] text-ink-900">{d.name}</td><td className="td tabular text-right text-ink-500">{d.browser}</td><td className="td tabular text-right text-ink-500">{d.server}</td><td className="td tabular text-right font-semibold text-ink-900">{d.unique}</td></tr>)}</tbody>
          </table></div>
          <p className="px-5 py-3 text-[12px] leading-relaxed text-ink-400">{hasEvents ? 'Counts cover actions taken in this browser session of the preview.' : 'No events yet. They are recorded as candidates register, pay and complete the assessment in this preview.'} PageView and ViewContent are browser-only events and are sent only when a pixel is connected and tracking consent is given.</p>
        </Card>
        <Card>
          <CardHeader title="Tracking integrations" description="Prepared adapters. None is sending data in this preview." />
          <CardBody className="space-y-3">
            {(['meta', 'ga4', 'linkedin'] as const).map((k) => { const i = db.settings.integrations[k]; return i ? (
              <div key={k} className="rounded-lg border border-line px-3.5 py-3"><p className="flex items-center justify-between gap-3 text-[13px] font-medium text-ink-900">{i.label}<StatusBadge status={i.status} /></p><p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">{i.note}</p></div>
            ) : null; })}
            <Alert tone="warning" title="What is never sent to advertising platforms">Assessment answers, scores, webcam or proctoring evidence, candidate profiles and individual skill-gap reports. Only conversion event names, timestamps and hashed match keys are in scope, and only with tracking consent.</Alert>
          </CardBody>
        </Card>
      </div>
      <SampleDataNote />

      <Dialog open={!!edit} onClose={() => setEdit(null)} size="sm" title="Campaign budget and targets" description={edit?.c.name}
        footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button variant="dark" onClick={save}>Save</Button></>}>
        {edit && <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Budget (₹)" htmlFor="c-budget"><Input id="c-budget" type="number" min={0} value={edit.budget} onChange={(e) => setEdit({ ...edit, budget: e.target.value })} /></Field>
          <Field label="Spend to date (₹)" htmlFor="c-spend"><Input id="c-spend" type="number" min={0} value={edit.spend} onChange={(e) => setEdit({ ...edit, spend: e.target.value })} /></Field>
          <Field label="Target cost per lead (₹)" htmlFor="c-target"><Input id="c-target" type="number" min={0} value={edit.target} onChange={(e) => setEdit({ ...edit, target: e.target.value })} /></Field>
          <Field label="Reported leads" htmlFor="c-leads"><Input id="c-leads" type="number" min={0} value={edit.leads} onChange={(e) => setEdit({ ...edit, leads: e.target.value })} /></Field>
        </div>}
      </Dialog>
    </div>
  );
}

// ------------------------------------------------------------------ Revenue
function Revenue({ db, cohort, start, now, range }: { db: DemoDB; cohort: Student[]; start: number; now: number; range: RangeKey }) {
  const f = funnelOf(db, 'ALL', 'All', cohort);
  const ids = new Set(cohort.map((s) => s.id));
  const fee = db.settings.payment.trainingFeePaise;
  const trainingPays = db.payments.filter((p) => ids.has(p.studentId) && p.purpose === 'TRAINING');
  const trainingGross = fee == null ? 0 : db.enrollments.filter((e) => ids.has(e.studentId)).reduce((a, e) => a + e.paidPaise, 0);
  const trainingRefunds = trainingPays.filter((p) => p.status === 'REFUNDED').reduce((a, p) => a + p.amountPaise, 0);
  const net = f.gross - f.refunds;
  const totalGross = f.gross + trainingGross;
  const spend = db.campaigns.reduce((a, c) => a + c.spendPaise, 0);
  const allFunnel = funnelOf(db, 'ALLTIME', 'All', db.students);
  const allNet = allFunnel.gross - allFunnel.refunds;

  const pays = db.payments.filter((p) => ids.has(p.studentId) && p.purpose === 'ASSESSMENT');
  const first = cohort.length ? Math.min(...cohort.map((s) => Date.parse(s.createdAt))) : now - 7 * DAY;
  const tb = timeBuckets(range === 'all' ? first : start, now);
  const series = tb.keys.map((k) => ({ key: k, label: shortDay(k), Gross: 0, Refunds: 0, Cumulative: 0 }));
  pays.forEach((p) => {
    if (p.capturedAt && (p.status === 'CAPTURED' || p.status === 'REFUNDED')) { const b = series.find((s) => s.key === tb.keyOf(p.capturedAt!)); if (b) b.Gross += p.amountPaise / 100; }
    if (p.refundedAt) { const b = series.find((s) => s.key === tb.keyOf(p.refundedAt!)); if (b) b.Refunds += p.amountPaise / 100; }
  });
  let run = 0; series.forEach((s) => { run += s.Gross - s.Refunds; s.Cumulative = run; });
  const bySource = Object.keys(SOURCE_LABEL).map((k) => { const x = funnelOf(db, k, SOURCE_LABEL[k], cohort.filter((s) => s.leadSource === k)); return { source: x.label, key: k, Net: (x.gross - x.refunds) / 100, paid: x.paid }; }).filter((x) => x.paid > 0);
  const rs = (v: unknown) => `₹${Number(v).toLocaleString('en-IN')}`;

  const rates: [string, string, string][] = [
    ['Payment conversion rate', pctOf(f.paid, f.registered), `${f.paid} of ${f.registered} registered`],
    ['Assessment completion rate', pctOf(f.completed, f.paid), `${f.completed} of ${f.paid} paid`],
    ['Counselling booking rate', pctOf(f.booked, f.completed), `${f.booked} of ${f.completed} completed`],
    ['Counselling attendance rate', pctOf(f.attended, f.booked), `${f.attended} of ${f.booked} booked`],
    ['Training conversion rate', pctOf(f.enrolled, f.completed), `${f.enrolled} of ${f.completed} completed`],
    ['Placement conversion rate', pctOf(f.placed, f.enrolled), `${f.placed} of ${f.enrolled} enrolled`],
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Assessment revenue (gross)" value={inr(f.gross)} icon={IndianRupee} tone="brand" hint={`${f.paid} payments at ${inr(db.settings.payment.assessmentFeePaise)}`} />
        <StatCard label="Refunds" value={inr(f.refunds + trainingRefunds)} icon={RotateCcw} hint={pctOf(f.refunds, f.gross) + ' of assessment revenue'} />
        <StatCard label="Net assessment revenue" value={inr(net)} icon={CircleDollarSign} tone="green" />
        <StatCard label="Training revenue" value={fee == null ? 'Not configured' : inr(trainingGross)} icon={Wallet} hint={fee == null ? 'No training fee has been approved' : `${f.enrolled} enrollments at ${inr(fee)}`} />
        <StatCard label="Total gross revenue" value={inr(totalGross)} icon={IndianRupee} hint={fee == null ? 'Assessment fees only' : 'Assessment and training'} />
        <StatCard label="Revenue per candidate" value={money(f.registered ? (net + trainingGross - trainingRefunds) / f.registered : null)} icon={Users} hint="Net revenue over registrations" />
        <StatCard label="Customer acquisition cost" value={money(allFunnel.paid ? spend / allFunnel.paid : null)} icon={Target} hint="All-time ad spend over paid candidates" />
        <StatCard label="ROAS" value={spend ? `${(allNet / spend).toFixed(2)}x` : '—'} icon={BadgePercent} hint="All-time net revenue over ad spend" />
      </div>
      {fee == null && <Alert tone="info" title="Training revenue is not reported">No training fee has been approved or configured, so training enrollments carry no revenue here. The figures on this page are assessment fees only. Low ROAS on the assessment fee alone is expected; it should be read together with training revenue once a fee is set.</Alert>}

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard className="xl:col-span-2" title="Assessment revenue trend" description={`${tb.weekly ? 'Weekly' : 'Daily'} gross revenue and refunds, with cumulative net revenue`} height={280}
          action={<Legend items={[{ label: 'Gross', color: CHART.ink }, { label: 'Refunds', color: CHART.light }, { label: 'Cumulative net', color: CHART.brand }]} />}>
          {f.gross === 0 ? <NoData>No revenue in this period.</NoData> : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={series} margin={{ top: 8, right: 4, left: -6, bottom: 0 }}>
                <CartesianGrid stroke={CHART.pale} vertical={false} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: CHART.pale }} interval="preserveStartEnd" minTickGap={16} />
                <YAxis yAxisId="l" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={rs} width={52} />
                <YAxis yAxisId="r" orientation="right" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={rs} width={56} />
                <Tooltip {...TIP} formatter={(v: unknown, n: unknown) => [rs(v), String(n)]} />
                <Bar yAxisId="l" dataKey="Gross" fill={CHART.ink} radius={[4, 4, 0, 0]} maxBarSize={26} />
                <Bar yAxisId="l" dataKey="Refunds" fill={CHART.light} radius={[4, 4, 0, 0]} maxBarSize={26} />
                <Line yAxisId="r" dataKey="Cumulative" name="Cumulative net" stroke={CHART.brand} strokeWidth={2.5} dot={false} type="monotone" />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
        <ChartCard title="Net assessment revenue by source" description="Attributed by lead source" height={280}>
          {bySource.length === 0 ? <NoData>No revenue in this period.</NoData> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bySource} layout="vertical" margin={{ top: 0, right: 52, left: 8, bottom: 0 }} barCategoryGap={10}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="source" width={88} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} formatter={(v: unknown) => [rs(v), 'Net revenue']} />
                <Bar dataKey="Net" radius={[0, 4, 4, 0]} maxBarSize={18}>{bySource.map((s) => <Cell key={s.key} fill={SOURCE_COLOR[s.key]} />)}<LabelList dataKey="Net" position="right" formatter={rs} style={{ fontSize: 11, fill: '#6B7280' }} /></Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader title="Revenue by product" description="Assessment and training are reported separately" className="pb-4" />
          <div className="scroll-thin overflow-x-auto"><table className="w-full border-collapse">
            <thead className="bg-surface/70"><tr><th className="th">Product</th><th className="th text-right">Transactions</th><th className="th text-right">Gross</th><th className="th text-right">Refunds</th><th className="th text-right">Net</th></tr></thead>
            <tbody className="divide-y divide-line">
              <tr><td className="td text-ink-900">Finance Career Assessment<span className="block text-[11.5px] text-ink-400">{inr(db.settings.payment.assessmentFeePaise)} per candidate</span></td><td className="td tabular text-right text-ink-700">{f.paid}</td><td className="td tabular text-right text-ink-700">{inr(f.gross)}</td><td className="td tabular text-right text-ink-700">{inr(f.refunds)}</td><td className="td tabular text-right font-semibold text-ink-900">{inr(net)}</td></tr>
              <tr><td className="td text-ink-900">90-Day Finance Career Accelerator<span className="block text-[11.5px] text-ink-400">{fee == null ? 'Fee not configured' : `${inr(fee)} per enrollment`}</span></td><td className="td tabular text-right text-ink-700">{f.enrolled}</td>{fee == null ? <td className="td text-right text-[12.5px] text-ink-400" colSpan={3}>Not reported until a fee is configured</td> : <><td className="td tabular text-right text-ink-700">{inr(trainingGross)}</td><td className="td tabular text-right text-ink-700">{inr(trainingRefunds)}</td><td className="td tabular text-right font-semibold text-ink-900">{inr(trainingGross - trainingRefunds)}</td></>}</tr>
              <tr className="bg-surface/60"><td className="td font-semibold text-ink-900">Total</td><td className="td" /><td className="td tabular text-right font-semibold text-ink-900">{inr(totalGross)}</td><td className="td tabular text-right font-semibold text-ink-900">{inr(f.refunds + trainingRefunds)}</td><td className="td tabular text-right font-semibold text-ink-900">{inr(net + trainingGross - trainingRefunds)}</td></tr>
            </tbody>
          </table></div>
        </Card>
        <Card>
          <CardHeader title="Conversion rates" description="Each rate uses the previous step as its base" />
          <CardBody className="space-y-3.5">
            {rates.map(([label, value, base]) => (
              <div key={label}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]"><span className="text-ink-700">{label}</span><span><span className="tabular font-semibold text-ink-900">{value}</span><span className="ml-2 text-[11.5px] text-ink-400">{base}</span></span></div>
                <Progress value={value === '—' ? 0 : parseFloat(value)} tone="ink" label={label} />
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
      <SampleDataNote>Sample data for demonstration. Payments are simulated and ad spend is a sample figure; no revenue shown here is real.</SampleDataNote>
    </div>
  );
}
