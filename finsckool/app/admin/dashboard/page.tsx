'use client';
import * as React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, BellOff, Briefcase, CalendarClock, CheckCircle2, ClipboardCheck, Clock, CreditCard, GraduationCap, IndianRupee, Percent, PlayCircle, ShieldAlert, Target, TimerOff, UserPlus, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, LabelList, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardHeader, PageHeader, PageSkeleton, SampleDataNote, StatCard, buttonClass } from '@/components/ui';
import { useDemo } from '@/services/mock/store';
import { AXIS, CHART, ChartCard, DAY, Legend, NoData, RangePicker, SOURCE_COLOR, SOURCE_LABEL, SUBJECT_SHORT, TIP, inRange, rangeStart, reportReleased, shortDay, timeBuckets, type RangeKey } from '@/components/dashboard/admin-core-shared';
import { fmtTime, inr, relTime, titleCase } from '@/lib/utils';

const SCORE_BANDS: [string, number, number][] = [['Under 40', 0, 40], ['40-49', 40, 50], ['50-59', 50, 60], ['60-69', 60, 70], ['70-79', 70, 80], ['80-89', 80, 90], ['90-100', 90, 101]];
const APP_STAGES = ['APPLIED', 'SHORTLISTED', 'TECHNICAL', 'HR', 'OFFER', 'JOINED'] as const;

export default function AdminDashboard() {
  const db = useDemo();
  const [range, setRange] = React.useState<RangeKey>('30');
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(t); }, []);

  const m = React.useMemo(() => {
    if (!db) return null;
    const start = rangeStart(range, now);
    const cohort = db.students.filter((s) => inRange(s.createdAt, start));
    const ids = new Set(cohort.map((s) => s.id));
    const pays = db.payments.filter((p) => ids.has(p.studentId) && p.purpose === 'ASSESSMENT');
    const captured = pays.filter((p) => p.status === 'CAPTURED' || p.status === 'REFUNDED');
    const gross = captured.reduce((a, p) => a + p.amountPaise, 0);
    const refunds = pays.filter((p) => p.status === 'REFUNDED').reduce((a, p) => a + p.amountPaise, 0);
    const paid = cohort.filter((s) => s.paymentStatus === 'SUCCESS' || s.paymentStatus === 'REFUNDED');
    const attempts = db.attempts.filter((a) => ids.has(a.studentId));
    const scored = attempts.filter((a) => a.result);
    const started = new Set(attempts.map((a) => a.studentId)).size;
    const completed = cohort.filter((s) => s.assessmentStatus === 'COMPLETED');
    const avg = scored.length ? scored.reduce((a, x) => a + x.result!.scorePct, 0) / scored.length : null;
    const bookings = db.bookings.filter((b) => ids.has(b.studentId) && (b.status === 'BOOKED' || b.status === 'COMPLETED'));
    const booked = new Set(bookings.map((b) => b.studentId)).size;
    const enrolled = db.enrollments.filter((e) => ids.has(e.studentId) && e.status !== 'WITHDRAWN');
    const trainingRevenue = enrolled.reduce((a, e) => a + e.paidPaise, 0);
    const apps = db.applications.filter((a) => ids.has(a.studentId));
    const placed = new Set(apps.filter((a) => a.stage === 'JOINED').map((a) => a.studentId)).size;
    const reviewsOpen = db.reviews.filter((r) => ids.has(r.studentId) && r.status === 'PENDING').length;

    // Trend: registrations by signup date, verified payments by capture date.
    const first = cohort.length ? Math.min(...cohort.map((s) => Date.parse(s.createdAt))) : now - 7 * DAY;
    const tb = timeBuckets(range === 'all' ? first : start, now);
    const trend = tb.keys.map((k) => ({ key: k, label: shortDay(k), Registrations: 0, 'Paid candidates': 0, Completed: 0 }));
    const at = (k: string) => trend.find((t) => t.key === k);
    cohort.forEach((s) => { const b = at(tb.keyOf(s.createdAt)); if (b) b.Registrations++; });
    captured.forEach((p) => { const b = p.capturedAt && at(tb.keyOf(p.capturedAt)); if (b) b['Paid candidates']++; });
    scored.forEach((a) => { const b = at(tb.keyOf(a.result!.submittedAt)); if (b) b.Completed++; });

    const funnel = [
      { stage: 'Registered', value: cohort.length }, { stage: 'Paid', value: paid.length }, { stage: 'Started', value: started },
      { stage: 'Completed', value: completed.length }, { stage: 'Report released', value: completed.filter(reportReleased).length },
      { stage: 'Counselling', value: booked }, { stage: 'Enrolled', value: enrolled.length }, { stage: 'Placed', value: placed },
    ].map((f) => ({ ...f, share: cohort.length ? `${Math.round((f.value / cohort.length) * 100)}%` : '0%' }));

    const scores = SCORE_BANDS.map(([label, lo, hi]) => ({ label, lo, Candidates: scored.filter((a) => a.result!.scorePct >= lo && a.result!.scorePct < hi).length }));
    const sources = Object.keys(SOURCE_LABEL).map((k) => ({ key: k, name: SOURCE_LABEL[k], value: cohort.filter((s) => s.leadSource === k).length })).filter((x) => x.value > 0);
    const subjectKeys = [...new Set(scored.flatMap((a) => a.result!.bySubject.map((b) => b.key)))];
    const subjects = subjectKeys.map((k) => { const v = scored.map((a) => a.result!.bySubject.find((b) => b.key === k)?.pct).filter((x): x is number => x != null); return { subject: SUBJECT_SHORT[k] ?? k, full: k, Average: v.length ? Math.round((v.reduce((a, x) => a + x, 0) / v.length) * 10) / 10 : 0 }; });
    const cats = [...db.settings.assessment.categories].sort((a, b) => b.min - a.min);
    const catOf = (p: number) => (cats.find((c) => p >= c.min) ?? cats[cats.length - 1]).key;
    const catColor = [CHART.ink, CHART.brand, CHART.light, CHART.grey];
    const categories = cats.map((c, i) => ({ key: c.key, name: c.label, value: scored.filter((a) => catOf(a.result!.scorePct) === c.key).length, color: catColor[i % catColor.length] }));

    const evs = db.events.filter((e) => ids.has(e.studentId) && e.severity !== 'INFO');
    const violations = tb.keys.map((k) => ({ key: k, label: shortDay(k), Low: 0, Medium: 0, High: 0 }));
    evs.forEach((e) => { const b = violations.find((v) => v.key === tb.keyOf(e.at)); if (!b) return; if (e.severity === 'LOW') b.Low++; else if (e.severity === 'MEDIUM') b.Medium++; else b.High++; });
    const pipeline = APP_STAGES.map((st) => ({ stage: st === 'HR' ? 'HR round' : titleCase(st), Candidates: apps.filter((a) => a.stage === st).length }));

    return {
      cohort, paid, gross, refunds, started, completed, avg, booked, enrolled, trainingRevenue, placed, reviewsOpen, trend, weekly: tb.weekly, funnel, scores, sources, subjects, categories, violations, hasEvents: evs.length > 0, pipeline, hasApps: apps.length > 0, scoredCount: scored.length,
      pending: cohort.filter((s) => s.assessmentStatus === 'AVAILABLE').length, expired: cohort.filter((s) => s.assessmentStatus === 'EXPIRED').length, inProgress: cohort.filter((s) => s.assessmentStatus === 'IN_PROGRESS').length,
    };
  }, [db, range, now]);

  if (!db || !m) return <PageSkeleton />;

  // Work queue: always current, independent of the selected period.
  const expSoon = db.students.filter((s) => s.assessmentStatus === 'AVAILABLE' && s.access && Date.parse(s.access.expiry) - now < 6 * 3600_000).sort((a, b) => Date.parse(a.access!.expiry) - Date.parse(b.access!.expiry));
  const pendingReviews = db.reviews.filter((r) => r.status === 'PENDING');
  const appeals = db.reviews.filter((r) => r.appeal?.status === 'OPEN');
  const failedNotes = db.notifications.filter((n) => n.status === 'FAILED');
  const failedPays = db.students.filter((s) => s.paymentStatus === 'FAILED');
  const dueFollowUps = db.followUps.filter((f) => !f.done && Date.parse(f.dueAt) <= now);
  const attention = [
    { n: pendingReviews.length, icon: ShieldAlert, tone: 'text-review bg-review-soft', title: 'Security reviews awaiting a decision', sub: 'Flags are signals for a human reviewer, not proof of misconduct.', href: '/admin/security-reviews' },
    { n: appeals.length, icon: AlertTriangle, tone: 'text-amber-700 bg-warning-soft', title: 'Open candidate appeals', sub: 'Candidates who reported a technical failure or disputed a flag.', href: '/admin/security-reviews' },
    { n: expSoon.length, icon: TimerOff, tone: 'text-danger bg-danger-soft', title: 'Assessment access expiring within 6 hours', sub: expSoon.slice(0, 3).map((s) => `${s.name.split(' ')[0]} (${relTime(s.access!.expiry, now)})`).join(', ') || 'No access windows are close to expiry.', href: '/admin/candidates' },
    { n: failedNotes.length, icon: BellOff, tone: 'text-danger bg-danger-soft', title: 'Failed notifications to retry', sub: 'WhatsApp or email messages that could not be delivered.', href: '/admin/notifications' },
    { n: failedPays.length, icon: CreditCard, tone: 'text-amber-700 bg-warning-soft', title: 'Candidates with a failed payment', sub: 'No access was granted. A follow-up may help them retry.', href: '/super-admin/payments' },
    { n: dueFollowUps.length, icon: CalendarClock, tone: 'text-info bg-info-soft', title: 'Counsellor follow-ups due', sub: 'Follow-ups scheduled for today or earlier.', href: '/admin/counselling?tab=followups' },
  ];
  const conv = m.cohort.length ? (m.paid.length / m.cohort.length) * 100 : 0;
  const feeSet = db.settings.payment.trainingFeePaise != null;
  const empty = m.cohort.length === 0;

  return (
    <div>
      <PageHeader title="Dashboard" description="Funnel, assessment and revenue overview. Figures cover candidates who registered in the selected period."
        actions={<><span className="hidden text-[12px] text-ink-400 sm:inline">Updated {fmtTime(new Date(now).toISOString())} IST · refreshes every 30 seconds</span><RangePicker value={range} onChange={setRange} /></>} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total leads and registrations" value={m.cohort.length} icon={UserPlus} hint="Every lead completes registration first" />
        <StatCard label="Paid registrations" value={m.paid.length} icon={CreditCard} tone="green" hint={`${m.cohort.length - m.paid.length} not yet paid`} />
        <StatCard label="Payment conversion rate" value={`${conv.toFixed(1)}%`} icon={Percent} hint="Paid out of registered" />
        <StatCard label="Assessment revenue" value={inr(m.gross - m.refunds)} icon={IndianRupee} tone="brand" hint={m.refunds ? `${inr(m.gross)} gross, ${inr(m.refunds)} refunded` : `${inr(m.gross)} gross, no refunds`} />
        <StatCard label="Average assessment score" value={m.avg == null ? '—' : `${m.avg.toFixed(1)}%`} icon={Target} hint={`${m.scoredCount} scored attempt${m.scoredCount === 1 ? '' : 's'}`} />
        <StatCard label="Assessment started" value={m.started} icon={PlayCircle} tone="blue" hint={`${m.inProgress} in progress now`} />
        <StatCard label="Assessment completed" value={m.completed.length} icon={CheckCircle2} tone="green" hint={m.started ? `${Math.round((m.completed.length / m.started) * 100)}% of started` : 'No attempts yet'} />
        <StatCard label="Pending assessments" value={m.pending} icon={Clock} hint="Paid, access open, not started" />
        <StatCard label="Expired assessments" value={m.expired} icon={TimerOff} tone="red" hint="Access window passed unused" />
        <StatCard label="Security reviews" value={m.reviewsOpen} icon={ClipboardCheck} tone="purple" hint="Awaiting a manual decision" />
        <StatCard label="Counselling bookings" value={m.booked} icon={CalendarClock} tone="blue" hint="Candidates booked or attended" />
        <StatCard label="Training enrollments" value={m.enrolled.length} icon={GraduationCap} hint={m.completed.length ? `${Math.round((m.enrolled.length / m.completed.length) * 100)}% of completed` : undefined} />
        <StatCard label="Training revenue" value={feeSet ? inr(m.trainingRevenue) : 'Not configured'} icon={IndianRupee} hint={feeSet ? 'Fees collected' : 'No training fee has been approved yet'} />
        <StatCard label="Placement outcomes" value={m.placed} icon={Briefcase} tone="green" hint="Candidates marked as joined" />
        <StatCard label="Active candidates" value={db.students.length} icon={Users} hint="All time, all stages" />
      </div>
      <SampleDataNote className="mt-3">Sample data for demonstration. Candidates, companies and outcomes are fictional, and all payments are simulated.</SampleDataNote>

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <ChartCard className="xl:col-span-2" title="Registrations, payments and completions" description={m.weekly ? 'Weekly totals' : 'Daily totals, shown in IST'}
          action={<Legend items={[{ label: 'Registrations', color: CHART.pale }, { label: 'Paid candidates', color: CHART.ink }, { label: 'Completed', color: CHART.brand }]} />}>
          {empty ? <NoData /> : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={m.trend} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={CHART.pale} vertical={false} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: CHART.pale }} interval="preserveStartEnd" minTickGap={16} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} />
                <Bar dataKey="Registrations" fill={CHART.pale} radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Line dataKey="Paid candidates" stroke={CHART.ink} strokeWidth={2} dot={{ r: 2.5, fill: CHART.ink }} type="linear" />
                <Line dataKey="Completed" stroke={CHART.brand} strokeWidth={2} dot={{ r: 2.5, fill: CHART.brand }} type="linear" />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Conversion funnel" description="Share of registered candidates reaching each step">
          {empty ? <NoData /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={m.funnel} layout="vertical" margin={{ top: 0, right: 44, left: 8, bottom: 0 }} barCategoryGap={6}>
                <XAxis type="number" hide domain={[0, 'dataMax']} />
                <YAxis type="category" dataKey="stage" width={104} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} formatter={(v: unknown, _n: unknown, p: { payload?: { share?: string } }) => [`${v} candidates (${p?.payload?.share})`, 'Reached']} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={18}>
                  {m.funnel.map((f, i) => <Cell key={f.stage} fill={i === 0 ? CHART.ink : i < 4 ? '#55565A' : i < 6 ? CHART.brand : '#E5A800'} />)}
                  <LabelList dataKey="share" position="right" style={{ fontSize: 11, fill: '#6B7280' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Score distribution" description="Completed attempts by score band">
          {m.scoredCount === 0 ? <NoData>No scored attempts in this period.</NoData> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={m.scores} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid stroke={CHART.pale} vertical={false} />
                <XAxis dataKey="label" tick={{ ...AXIS, fontSize: 10 }} tickLine={false} axisLine={{ stroke: CHART.pale }} interval={0} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} />
                <Bar dataKey="Candidates" radius={[4, 4, 0, 0]} maxBarSize={34}>{m.scores.map((s) => <Cell key={s.label} fill={s.lo >= 80 ? CHART.ink : s.lo >= 60 ? CHART.brand : CHART.light} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Subject-wise average score" description="Average percentage across scored attempts">
          {m.scoredCount === 0 ? <NoData>No scored attempts in this period.</NoData> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={m.subjects} layout="vertical" margin={{ top: 0, right: 40, left: 8, bottom: 0 }} barCategoryGap={8}>
                <XAxis type="number" hide domain={[0, 100]} />
                <YAxis type="category" dataKey="subject" width={96} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} formatter={(v: unknown) => [`${v}%`, 'Average']} labelFormatter={(_l: unknown, p: readonly { payload?: { full?: string } }[]) => p?.[0]?.payload?.full ?? ''} />
                <Bar dataKey="Average" radius={[0, 4, 4, 0]} maxBarSize={16} background={{ fill: '#F3F4F6', radius: 4 }}>
                  {m.subjects.map((s) => <Cell key={s.subject} fill={s.Average >= 75 ? CHART.ink : s.Average >= 60 ? CHART.brand : CHART.grey} />)}
                  <LabelList dataKey="Average" position="right" formatter={(v: unknown) => `${v}%`} style={{ fontSize: 11, fill: '#6B7280' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <Card>
          <CardHeader title="Lead source and screening category" description="Registered candidates by source, scored attempts by category" />
          <div className="grid grid-cols-2 gap-2 px-4 pb-4 pt-2">
            {[{ title: 'Lead source', data: m.sources.map((s) => ({ ...s, color: SOURCE_COLOR[s.key] })) }, { title: 'Category', data: m.categories.filter((c) => c.value > 0) }].map((d) => (
              <div key={d.title} className="min-w-0">
                <div className="h-[132px]">
                  {d.data.length === 0 ? <NoData>No data</NoData> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart><Pie data={d.data} dataKey="value" nameKey="name" innerRadius={36} outerRadius={58} paddingAngle={2} stroke="none">{d.data.map((x) => <Cell key={x.name} fill={x.color} />)}</Pie><Tooltip {...TIP} /></PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <p className="mb-1.5 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-400">{d.title}</p>
                <ul className="space-y-1">{d.data.map((x) => <li key={x.name} className="flex items-start gap-1.5 text-[11.5px] leading-tight text-ink-500"><span className="mt-[3px] h-2 w-2 shrink-0 rounded-sm" style={{ background: x.color }} aria-hidden /><span className="min-w-0 flex-1">{x.name}</span><span className="tabular font-medium text-ink-900">{x.value}</span></li>)}</ul>
              </div>
            ))}
          </div>
        </Card>

        <ChartCard className="xl:col-span-2" title="Security event trend" description="Browser and system events by severity. Events are review signals and never fail a candidate automatically."
          action={<Legend items={[{ label: 'Low', color: CHART.light }, { label: 'Medium', color: CHART.amber }, { label: 'High or critical', color: CHART.red }]} />} height={220}>
          {!m.hasEvents ? <NoData>No security events in this period.</NoData> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={m.violations} margin={{ top: 8, right: 12, left: -22, bottom: 0 }}>
                <CartesianGrid stroke={CHART.pale} vertical={false} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: CHART.pale }} interval="preserveStartEnd" minTickGap={16} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} />
                <Bar dataKey="Low" stackId="s" fill={CHART.light} maxBarSize={28} />
                <Bar dataKey="Medium" stackId="s" fill={CHART.amber} maxBarSize={28} />
                <Bar dataKey="High" name="High or critical" stackId="s" fill={CHART.red} radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Placement pipeline" description="Applications by current stage" height={220}>
          {!m.hasApps ? <NoData>No applications in this period.</NoData> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={m.pipeline} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid stroke={CHART.pale} vertical={false} />
                <XAxis dataKey="stage" tick={{ ...AXIS, fontSize: 10 }} tickLine={false} axisLine={{ stroke: CHART.pale }} interval={0} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} />
                <Bar dataKey="Candidates" fill={CHART.ink} radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader title="Needs attention" description="Current work queue across all candidates" />
          <ul className="mt-3 divide-y divide-line border-t border-line">
            {attention.map((a) => (
              <li key={a.title}>
                <Link href={a.href} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface/70">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${a.n ? a.tone : 'bg-surface text-ink-300'}`}><a.icon className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-[13px] font-medium text-ink-900">{a.title}</span><span className="block truncate text-[12px] text-ink-500">{a.sub}</span></span>
                  <span className={`tabular text-base font-bold ${a.n ? 'text-ink-900' : 'text-ink-300'}`}>{a.n}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-300" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="min-w-0">
          <CardHeader title="Recent activity" description="Latest audited actions across the platform" action={<Link href="/admin/candidates" className={buttonClass('outline', 'sm')}>All candidates</Link>} />
          <ul className="mt-3 divide-y divide-line border-t border-line">
            {[...db.audit].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 8).map((a) => {
              const s = a.entityId ? db.students.find((x) => x.id === a.entityId) : undefined;
              return (
                <li key={a.id} className="flex items-start gap-3 px-5 py-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] text-ink-900"><span className="font-medium">{titleCase(a.action)}</span>{s && <> · <Link href={`/admin/candidates/${s.id}`} className="hover:underline">{s.name}</Link></>}</span>
                    <span className="block truncate text-[12px] text-ink-500">{a.actor} ({a.role}){a.detail ? ` · ${a.detail}` : ''}</span>
                  </span>
                  <span className="shrink-0 text-[11.5px] text-ink-400">{relTime(a.at, now)}</span>
                </li>
              );
            })}
            {db.audit.length === 0 && <li className="px-5 py-6 text-center text-[13px] text-ink-400">No activity recorded yet.</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}
