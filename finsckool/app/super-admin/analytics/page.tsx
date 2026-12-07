'use client';
import * as React from 'react';
import { Bar as RBar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Campaign, DemoDB, Student } from '@/types';
import { Alert, Button, Drawer, Field, Input, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Segmented, StatusBadge, Tabs, useToast } from '@/components/ui';
import { authorize, useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { saveCampaignFigures } from '@/services/mock/actions-finance';
import { AXIS, Bar, C, ChartPanel, FilterBar, GRID, MiniTable, NoData, SOURCE_LABEL, TIP, TYPE_LABEL, avg, campaignLabel, cohortOf, countBy, funnelOf, money, pctOf, stageCount, sum, useBiFilters } from '@/components/super/bi/shared';

const TABS = ['attribution', 'outcomes'] as const;
const EVENTS = ['PageView', 'ViewContent', 'Lead', 'CompleteRegistration', 'InitiateCheckout', 'Purchase', 'AssessmentStarted', 'AssessmentCompleted', 'CounsellingBooked', 'TrainingEnrolled', 'PlacementCompleted'];

export default function AnalyticsPage() {
  const db = useDemo();
  const [tab, setTab] = useTab(TABS);
  const [f, setF, reset] = useBiFilters();
  const [now] = React.useState(() => Date.now());
  if (!db) return <PageSkeleton />;
  const cohort = cohortOf(db, f, now);
  return (
    <div data-testid="super-analytics">
      <PageHeader title={tab === 'outcomes' ? 'Career Outcomes' : 'Marketing Attribution'} description={tab === 'outcomes' ? 'What happened after the assessment: results, counselling, training and placement.' : 'Where registrations come from, what they cost and how far they progress.'} />
      <FilterBar db={db} value={f} onChange={setF} onReset={reset} show={tab === 'outcomes' ? ['range', 'source', 'type', 'domain', 'counsellor'] : ['range', 'campaign', 'source', 'type', 'domain']} />
      <Tabs value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'attribution', label: 'Marketing attribution' }, { value: 'outcomes', label: 'Career outcomes' }]} />
      <div className="mt-4">{tab === 'attribution' ? <Attribution db={db} cohort={cohort} /> : <Outcomes db={db} cohort={cohort} />}</div>
      <SampleDataNote className="mt-4">Sample data for demonstration, stored in this browser. Campaign spend, candidates, employers and outcomes are fictional.</SampleDataNote>
    </div>
  );
}

// ------------------------------------------------------------------ Attribution
function Attribution({ db, cohort }: { db: DemoDB; cohort: Student[] }) {
  const actor = useActor();
  const toast = useToast();
  const [model, setModel] = React.useState<'lastTouch' | 'firstTouch'>('lastTouch');
  const [edit, setEdit] = React.useState<{ c: Campaign; budget: string; spend: string; target: string; leads: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Spend is a campaign-to-date figure, so cost ratios use all-time platform records for the campaign's source.
  const camp = db.campaigns.map((c) => { const fnl = funnelOf(db, db.students.filter((s) => s.leadSource === c.source)); return { c, reg: stageCount(fnl, 'registered'), paid: stageCount(fnl, 'paid'), enrolled: stageCount(fnl, 'enrolled'), net: fnl.net }; });
  const spend = sum(db.campaigns, (c) => c.spendPaise), budget = sum(db.campaigns, (c) => c.budgetPaise), leads = sum(db.campaigns, (c) => c.leads);
  const adReg = sum(camp, (r) => r.reg), adPaid = sum(camp, (r) => r.paid), adNet = sum(camp, (r) => r.net);

  const utm = countBy(cohort, (s) => { const a = s[model]; return `${a?.utm_source || '(direct)'}|${a?.utm_medium || '(none)'}|${a?.utm_campaign || ''}`; })
    .map((g) => { const [source, medium, campaign] = g.key.split('|'); return { key: g.key, source, medium, campaign, f: funnelOf(db, g.rows) }; });
  const total = funnelOf(db, cohort);
  const clickIds = [['fbclid', 'Meta click ID'], ['gclid', 'Google click ID'], ['gbraid', 'Google iOS app (gbraid)'], ['wbraid', 'Google iOS web (wbraid)']].map(([k, label]) => ({ k, label, n: cohort.filter((s) => !!(s[model] as Record<string, unknown> | undefined)?.[k]).length }));
  const events = EVENTS.map((name) => { const ev = db.trackingEvents.filter((e) => e.name === name); return { name, browser: ev.filter((e) => e.source === 'BROWSER').length, server: ev.filter((e) => e.source === 'SERVER').length, unique: new Set(ev.map((e) => e.dedupeKey)).size }; });

  const save = async () => {
    if (!edit) return;
    const v = [edit.budget, edit.spend, edit.target, edit.leads].map(Number);
    if (v.some((x) => !Number.isFinite(x) || x < 0)) { toast({ tone: 'error', title: 'Enter valid non-negative numbers' }); return; }
    setBusy(true); const a = await authorize('reports', 'edit'); setBusy(false);
    if (!a.ok) { toast({ tone: 'error', title: 'Not permitted', description: a.message }); return; }
    saveCampaignFigures(edit.c.id, { budgetPaise: Math.round(v[0] * 100), spendPaise: Math.round(v[1] * 100), targetCplPaise: Math.round(v[2] * 100), leads: Math.round(v[3]) }, actor);
    toast({ tone: 'success', title: 'Campaign figures updated' }); setEdit(null);
  };

  return (
    <div className="space-y-4">
      <MetricStrip items={[
        { label: 'Recorded ad spend', value: money(spend), hint: `${pctOf(spend, budget)} of ${money(budget)} budget` },
        { label: 'Reported leads', value: leads.toLocaleString('en-IN'), hint: 'As reported by ad platforms' },
        { label: 'Cost per lead', value: leads ? money(spend / leads) : '—', hint: 'Spend ÷ reported leads' },
        { label: 'Cost per registration', value: adReg ? money(spend / adReg) : '—', hint: `${adReg} registered from paid sources` },
        { label: 'Cost per paid candidate', value: adPaid ? money(spend / adPaid) : '—', hint: `${adPaid} paid from paid sources` },
        { label: 'Return on ad spend', value: spend ? `${(adNet / spend).toFixed(2)}x` : '—', hint: 'Net assessment revenue ÷ spend' },
      ]} />

      <section className="panel overflow-hidden" data-testid="campaign-table">
        <div className="panel-head"><div><h3 className="panel-title">Campaign performance</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Spend, budget and reported leads are entered per campaign (campaign to date). Platform columns count all-time candidates from the campaign&apos;s source.</p></div></div>
        <MiniTable rows={camp} rowKey={(r) => r.c.id} cols={[
          { key: 'n', header: 'Campaign', cell: (r) => <span className="block min-w-[200px] font-medium text-ink-900">{r.c.name}</span> },
          { key: 's', header: 'Source', cell: (r) => <span className="whitespace-nowrap">{SOURCE_LABEL[r.c.source]}</span> },
          { key: 'sp', header: 'Spend', align: 'right', cell: (r) => money(r.c.spendPaise) },
          { key: 'bu', header: 'Budget used', cell: (r) => <span className="flex min-w-[130px] items-center gap-2"><Bar value={r.c.spendPaise} max={r.c.budgetPaise} emphasis={r.c.spendPaise > r.c.budgetPaise * 0.9} /><span className="tabular w-10 text-right text-[12.5px]">{pctOf(r.c.spendPaise, r.c.budgetPaise, 0)}</span></span> },
          { key: 'l', header: 'Reported leads', align: 'right', cell: (r) => r.c.leads.toLocaleString('en-IN') },
          { key: 'cpl', header: 'Cost per lead', align: 'right', cell: (r) => { const cpl = r.c.leads ? r.c.spendPaise / r.c.leads : null; return <span className={cpl != null && cpl > r.c.targetCplPaise ? 'font-medium text-danger' : ''}>{money(cpl)}</span>; } },
          { key: 't', header: 'Target', align: 'right', cell: (r) => money(r.c.targetCplPaise) },
          { key: 'r', header: 'Registered', align: 'right', cell: (r) => r.reg },
          { key: 'p', header: 'Paid', align: 'right', cell: (r) => r.paid },
          { key: 'cpp', header: 'Cost per paid', align: 'right', cell: (r) => (r.paid ? money(r.c.spendPaise / r.paid) : '—') },
          { key: 'e', header: 'Enrolled', align: 'right', cell: (r) => r.enrolled },
          { key: 'a', header: '', align: 'right', cell: (r) => <Button variant="ghost" size="sm" data-testid={`edit-campaign-${r.c.id}`} onClick={() => setEdit({ c: r.c, budget: String(r.c.budgetPaise / 100), spend: String(r.c.spendPaise / 100), target: String(r.c.targetCplPaise / 100), leads: String(r.c.leads) })}>Edit figures</Button> },
        ]} foot={['All campaigns', '', money(spend), pctOf(spend, budget, 0), leads.toLocaleString('en-IN'), leads ? money(spend / leads) : '—', '', adReg, adPaid, adPaid ? money(spend / adPaid) : '—', sum(camp, (r) => r.enrolled), '']} />
      </section>

      <section className="panel overflow-hidden" data-testid="utm-table">
        <div className="panel-head">
          <div><h3 className="panel-title">UTM breakdown</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Parameters captured from the external landing page and stored with the registration.</p></div>
          <Segmented size="sm" label="Attribution model" value={model} onChange={setModel} options={[{ value: 'lastTouch', label: 'Last touch' }, { value: 'firstTouch', label: 'First touch' }]} />
        </div>
        <MiniTable rows={utm} rowKey={(r) => r.key} cols={[
          { key: 's', header: 'utm_source', cell: (r) => <span className="font-medium text-ink-900">{r.source}</span> },
          { key: 'm', header: 'utm_medium', cell: (r) => r.medium },
          { key: 'c', header: 'utm_campaign', cell: (r) => <span className={r.campaign ? '' : 'text-ink-400'}>{r.campaign ? campaignLabel(r.campaign) : 'Not set'}</span> },
          { key: 'r', header: 'Registered', align: 'right', cell: (r) => stageCount(r.f, 'registered') },
          { key: 'p', header: 'Paid', align: 'right', cell: (r) => stageCount(r.f, 'paid') },
          { key: 'pr', header: 'Paid rate', align: 'right', cell: (r) => pctOf(stageCount(r.f, 'paid'), stageCount(r.f, 'registered')) },
          { key: 'd', header: 'Completed', align: 'right', cell: (r) => stageCount(r.f, 'completed') },
          { key: 'b', header: 'Counselled', align: 'right', cell: (r) => stageCount(r.f, 'counselled') },
          { key: 'e', header: 'Enrolled', align: 'right', cell: (r) => stageCount(r.f, 'enrolled') },
          { key: 'pl', header: 'Placed', align: 'right', cell: (r) => stageCount(r.f, 'placed') },
          { key: 'n', header: 'Net revenue', align: 'right', cell: (r) => <span className="font-medium text-ink-900">{money(r.f.net)}</span> },
        ]} foot={['All traffic', '', '', stageCount(total, 'registered'), stageCount(total, 'paid'), pctOf(stageCount(total, 'paid'), stageCount(total, 'registered')), stageCount(total, 'completed'), stageCount(total, 'counselled'), stageCount(total, 'enrolled'), stageCount(total, 'placed'), money(total.net)]} />
      </section>

      <div className="grid grid-cols-12 gap-4">
        <section className="panel col-span-12 overflow-hidden xl:col-span-4">
          <div className="panel-head"><div><h3 className="panel-title">Click identifiers</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Registrations carrying an ad click ID.</p></div></div>
          <MiniTable rows={clickIds} rowKey={(r) => r.k} cols={[
            { key: 'l', header: 'Identifier', cell: (r) => <span className="text-ink-900">{r.label}</span> },
            { key: 'n', header: 'Registrations', align: 'right', cell: (r) => r.n },
            { key: 'p', header: 'Coverage', align: 'right', cell: (r) => pctOf(r.n, cohort.length) },
          ]} />
        </section>
        <section className="panel col-span-12 overflow-hidden xl:col-span-8">
          <div className="panel-head"><div><h3 className="panel-title">Conversion events</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Browser pixel and server events share a deduplication key so a conversion is counted once.</p></div><StatusBadge status="MOCK" label="Simulated, nothing is sent" /></div>
          <MiniTable rows={events} rowKey={(r) => r.name} cols={[
            { key: 'n', header: 'Event', cell: (r) => <span className="font-medium text-ink-900">{r.name}</span> },
            { key: 'b', header: 'Browser', align: 'right', cell: (r) => r.browser },
            { key: 's', header: 'Server', align: 'right', cell: (r) => r.server },
            { key: 'u', header: 'Counted once', align: 'right', cell: (r) => r.unique },
          ]} />
          <p className="border-t border-line px-4 py-2.5 text-[12px] leading-relaxed text-ink-500">Events are recorded in this browser as candidates move through the demo; sample candidates do not generate them. Only funnel events and order value are ever shared with advertising platforms. Answers, scores, skill-gap reports, webcam evidence and candidate profiles are never sent.</p>
        </section>
      </div>

      <Drawer open={!!edit} onClose={() => setEdit(null)} title="Edit campaign figures" description={edit?.c.name}
        footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button variant="dark" loading={busy} onClick={save} data-testid="save-campaign">Save figures</Button></>}>
        {edit && (
          <div className="space-y-4">
            <Alert tone="info">Entered manually until an advertising platform is connected under Integrations. The change is written to the audit log.</Alert>
            <Field label="Budget (₹)"><Input inputMode="decimal" value={edit.budget} onChange={(e) => setEdit({ ...edit, budget: e.target.value })} /></Field>
            <Field label="Spend to date (₹)"><Input inputMode="decimal" value={edit.spend} onChange={(e) => setEdit({ ...edit, spend: e.target.value })} data-testid="campaign-spend" /></Field>
            <Field label="Leads reported by the platform"><Input inputMode="numeric" value={edit.leads} onChange={(e) => setEdit({ ...edit, leads: e.target.value })} /></Field>
            <Field label="Target cost per lead (₹)"><Input inputMode="decimal" value={edit.target} onChange={(e) => setEdit({ ...edit, target: e.target.value })} /></Field>
          </div>
        )}
      </Drawer>
    </div>
  );
}

// ------------------------------------------------------------------ Outcomes
function Outcomes({ db, cohort }: { db: DemoDB; cohort: Student[] }) {
  const fn = funnelOf(db, cohort);
  const ids = new Set(cohort.map((s) => s.id));
  const byId = new Map(cohort.map((s) => [s.id, s]));
  const scored = cohort.filter((s) => s.assessmentStatus === 'COMPLETED' && s.scorePct != null);
  const cats = [...db.settings.assessment.categories].sort((a, b) => b.min - a.min);
  const catOf = (score: number) => cats.find((c) => score >= c.min) ?? cats[cats.length - 1];
  const bands = Array.from({ length: 10 }, (_, i) => ({ label: `${i * 10}–${i === 9 ? 100 : i * 10 + 9}`, lo: i * 10, count: scored.filter((s) => Math.min(9, Math.floor(s.scorePct! / 10)) === i).length }));
  const top = cats[0];

  const outcome = (st: Student[]) => { const f = funnelOf(db, st); return { completed: stageCount(f, 'completed'), score: avg(f.scores), counselled: stageCount(f, 'counselled'), enrolled: stageCount(f, 'enrolled'), placed: stageCount(f, 'placed') }; };
  const byCat = cats.map((c, i) => ({ key: c.key, label: c.label, band: i === 0 ? `${c.min}% and above` : `${c.min}% to ${cats[i - 1].min - 1}%`, ...outcome(scored.filter((s) => catOf(s.scorePct!).key === c.key)) }));
  const byType = countBy(cohort, (s) => TYPE_LABEL[s.candidateType] ?? s.candidateType).map((g) => ({ key: g.key, label: g.key, band: '', ...outcome(g.rows) }));
  type Row = (typeof byCat)[number];
  const oCols = (head: string, band: boolean) => [
    { key: 'l', header: head, cell: (r: Row) => <span className="text-ink-900">{r.label}</span> },
    ...(band ? [{ key: 'b', header: 'Score band', cell: (r: Row) => <span className="whitespace-nowrap">{r.band}</span> }] : []),
    { key: 'c', header: 'Completed', align: 'right' as const, cell: (r: Row) => r.completed },
    { key: 's', header: 'Avg. score', align: 'right' as const, cell: (r: Row) => (r.score == null ? '—' : `${r.score.toFixed(1)}%`) },
    { key: 'k', header: 'Counselled', align: 'right' as const, cell: (r: Row) => r.counselled },
    { key: 'e', header: 'Enrolled', align: 'right' as const, cell: (r: Row) => r.enrolled },
    { key: 'p', header: 'Placed', align: 'right' as const, cell: (r: Row) => r.placed },
  ];

  const subjects = new Map<string, number[]>();
  db.attempts.filter((a) => ids.has(a.studentId) && a.result).forEach((a) => a.result!.bySubject.forEach((b) => { if (!subjects.has(b.key)) subjects.set(b.key, []); subjects.get(b.key)!.push(b.pct); }));
  const subj = [...subjects.entries()].map(([key, xs]) => ({ key, pct: avg(xs)!, n: xs.length })).sort((a, b) => a.pct - b.pct);

  const apps = db.applications.filter((a) => ids.has(a.studentId) && (a.stage === 'OFFER' || a.stage === 'JOINED'));
  const offers = apps.map((a) => { const s = byId.get(a.studentId)!; const job = db.jobs.find((j) => j.id === a.jobId); const co = db.companies.find((c) => c.id === job?.companyId); return { a, s, job, co }; });
  const ctcs = offers.filter((o) => o.a.finalCtc).map((o) => o.a.finalCtc!);
  const uplift = offers.filter((o) => o.a.finalCtc && o.s.currentCtc).map((o) => ((o.a.finalCtc! - o.s.currentCtc!) / o.s.currentCtc!) * 100);

  return (
    <div className="space-y-4">
      <MetricStrip items={[
        { label: 'Assessments completed', value: scored.length, hint: `${pctOf(scored.length, stageCount(fn, 'paid'))} of paid candidates` },
        { label: 'Average score', value: avg(fn.scores) == null ? '—' : `${avg(fn.scores)!.toFixed(1)}%`, hint: 'All completed attempts' },
        { label: `Scored ${top.min}% or above`, value: scored.filter((s) => s.scorePct! >= top.min).length, hint: 'Eligible for further screening' },
        { label: 'Training enrolments', value: stageCount(fn, 'enrolled'), hint: `${pctOf(stageCount(fn, 'enrolled'), scored.length)} of completed` },
        { label: 'Offers and joiners', value: offers.length, hint: `${stageCount(fn, 'placed')} joined` },
        { label: 'Average offer', value: ctcs.length ? `₹${avg(ctcs)!.toFixed(1)} LPA` : '—', hint: uplift.length ? `Average uplift ${avg(uplift)!.toFixed(0)}% on stated CTC` : 'No offers with CTC recorded' },
      ]} />
      <div className="grid grid-cols-12 gap-4">
        <ChartPanel className="col-span-12 xl:col-span-6" title="Score distribution" description={`Completed attempts by score band (%). Lines mark the ${cats.slice(0, -1).map((c) => `${c.min}%`).join(' and ')} category thresholds.`} height={250}>
          {scored.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bands} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} {...GRID} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: C.light }} interval={0} />
                <YAxis tick={AXIS} tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                <Tooltip {...TIP} formatter={(v) => [v, 'Candidates']} labelFormatter={(l) => `Score ${l}%`} />
                {cats.slice(0, -1).map((c) => <ReferenceLine key={c.key} x={bands.find((b) => b.lo === c.min)?.label} stroke={C.mid} strokeDasharray="3 3" />)}
                <RBar dataKey="count" radius={[2, 2, 0, 0]} maxBarSize={34} isAnimationActive={false}>{bands.map((b) => <Cell key={b.label} fill={b.lo >= top.min ? C.brand : C.ink} />)}</RBar>
              </BarChart>
            </ResponsiveContainer>
          ) : <NoData />}
        </ChartPanel>
        <section className="panel col-span-12 overflow-hidden xl:col-span-6">
          <div className="panel-head"><div><h3 className="panel-title">Average score by subject</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Lowest first. Shows where the cohort needs the most support.</p></div></div>
          <MiniTable rows={subj} rowKey={(r) => r.key} empty="No scored attempts in this period." cols={[
            { key: 's', header: 'Subject', cell: (r) => <span className="text-ink-900">{r.key}</span> },
            { key: 'b', header: '', cell: (r) => <Bar value={r.pct} max={100} />, className: 'w-[36%]' },
            { key: 'p', header: 'Avg. score', align: 'right', cell: (r) => `${r.pct.toFixed(1)}%` },
            { key: 'n', header: 'Attempts', align: 'right', cell: (r) => r.n },
          ]} />
        </section>
        <section className="panel col-span-12 overflow-hidden xl:col-span-7" data-testid="outcomes-category">
          <div className="panel-head"><div><h3 className="panel-title">Outcomes by result category</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Categories come from the published score thresholds. Scores are never adjusted to steer a candidate towards training.</p></div></div>
          <MiniTable rows={byCat} rowKey={(r) => r.key} cols={oCols('Result category', true)} />
        </section>
        <section className="panel col-span-12 overflow-hidden xl:col-span-5">
          <div className="panel-head"><h3 className="panel-title">Outcomes by candidate type</h3></div>
          <MiniTable rows={byType} rowKey={(r) => r.key} cols={oCols('Candidate type', false)} />
        </section>
        <section className="panel col-span-12 overflow-hidden" data-testid="outcomes-offers">
          <div className="panel-head"><div><h3 className="panel-title">Offers and placements</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Candidates who consented to employer sharing. Employers shown are sample companies, not partnerships.</p></div></div>
          <MiniTable rows={offers} rowKey={(o) => o.a.id} empty="No offers or placements in this period." cols={[
            { key: 'c', header: 'Candidate', cell: (o) => <span className="whitespace-nowrap"><span className="font-medium text-ink-900">{o.s.name}</span> <span className="tabular text-[12.5px] text-ink-400">{o.s.id}</span></span> },
            { key: 't', header: 'Type', cell: (o) => TYPE_LABEL[o.s.candidateType] ?? o.s.candidateType },
            { key: 'sc', header: 'Score', align: 'right', cell: (o) => (o.s.scorePct == null ? '—' : `${o.s.scorePct.toFixed(0)}%`) },
            { key: 'j', header: 'Role', cell: (o) => o.job?.title ?? '—' },
            { key: 'co', header: 'Employer', cell: (o) => o.co?.name ?? '—' },
            { key: 'st', header: 'Status', cell: (o) => <StatusBadge status={o.a.stage} label={o.a.stage === 'OFFER' ? 'Offer received' : 'Joined'} /> },
            { key: 'cc', header: 'Stated CTC', align: 'right', cell: (o) => (o.s.currentCtc ? `₹${o.s.currentCtc} LPA` : '—') },
            { key: 'fc', header: 'Offer CTC', align: 'right', cell: (o) => (o.a.finalCtc ? <span className="font-medium text-ink-900">₹{o.a.finalCtc} LPA</span> : '—') },
          ]} />
        </section>
      </div>
      <p className="text-[12px] leading-relaxed text-ink-500">Outcomes describe what was recorded for these candidates. They are not a prediction or a guarantee of placement for any future candidate, and a single assessment result does not determine employability.</p>
    </div>
  );
}
