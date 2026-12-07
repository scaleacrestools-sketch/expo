'use client';
import * as React from 'react';
import Link from 'next/link';
import { MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Section, Segmented, StatusBadge, buttonClass } from '@/components/ui';
import { useDemo } from '@/services/mock/store';
import { useSession } from '@/hooks/use-session';
import { ScorePill, counsellorName } from '@/components/dashboard/admin-core-shared';
import { ACTIVITY_LABEL, MiniTable, TYPE_SHORT, buildActivity } from '@/components/admin/candidates/shared';
import { fmtDateTime, relTime } from '@/lib/utils';

type Range = '1' | '7' | '30' | '90';
const RANGES: { value: Range; label: string }[] = [{ value: '1', label: 'Today' }, { value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }];
const DAY = 86_400_000;
const ROWS = 6;

export default function AdminDashboard() {
  const db = useDemo();
  const { session } = useSession();
  const [range, setRange] = React.useState<Range>('7');
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(t); }, []);
  const activity = React.useMemo(() => (db ? buildActivity(db) : []), [db]);
  if (!db) return <PageSkeleton />;

  const start = now - Number(range) * DAY;
  const within = (iso?: string) => !!iso && Date.parse(iso) >= start && Date.parse(iso) <= now;
  const byId = new Map(db.students.map((s) => [s.id, s]));
  const nameLink = (id: string) => { const s = byId.get(id); return s ? <Link href={`/admin/candidates/${s.id}`} className="font-medium text-ink-900 hover:underline">{s.name}</Link> : <span className="text-ink-400">Unknown</span>; };

  const registered = db.students.filter((s) => within(s.createdAt));
  const paidInRange = db.payments.filter((p) => p.purpose === 'ASSESSMENT' && within(p.capturedAt)).length;
  const submittedInRange = db.attempts.filter((a) => a.result && within(a.result.submittedAt)).length;
  const pending = db.students.filter((s) => s.assessmentStatus === 'AVAILABLE' && s.access).sort((a, b) => Date.parse(a.access!.expiry) - Date.parse(b.access!.expiry));
  const expiringSoon = pending.filter((s) => Date.parse(s.access!.expiry) - now < 6 * 3600_000).length;
  const live = db.attempts.filter((a) => a.status === 'IN_PROGRESS').length;
  const reviews = db.reviews.filter((r) => r.status === 'PENDING').sort((a, b) => Date.parse(a.openedAt) - Date.parse(b.openedAt));
  const upcoming = db.bookings.filter((b) => b.status === 'BOOKED' && Date.parse(b.at) >= now - 3600_000).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const tasks = db.followUps.filter((f) => !f.done).sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
  const overdue = tasks.filter((t) => Date.parse(t.dueAt) < now).length;
  const recent = [...db.students].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, ROWS);
  const eventsFor = (attemptId: string) => db.events.filter((e) => e.attemptId === attemptId && e.severity !== 'INFO').length;
  const more = (href: string, label = 'View all') => <Link href={href} className={buttonClass('ghost', 'sm')}>{label}</Link>;
  const rangeLabel = range === '1' ? 'last 24 hours' : `last ${range} days`;

  return (
    <div>
      <PageHeader title="Dashboard" description={`Operational queue for ${session?.name ?? 'the operations team'}. Figures cover the ${rangeLabel} unless marked as current.`}
        actions={<Segmented label="Date range" size="sm" value={range} onChange={setRange} options={RANGES} />} />

      <MetricStrip className="mb-5" items={[
        { label: 'New registrations', value: registered.length, hint: `In the ${rangeLabel}` },
        { label: 'Payments verified', value: paidInRange, hint: `In the ${rangeLabel}` },
        { label: 'Assessments submitted', value: submittedInRange, hint: `${live} in progress now` },
        { label: 'Pending assessments', value: pending.length, hint: expiringSoon ? `${expiringSoon} expire within 6 hours` : 'Current, access still open' },
        { label: 'Awaiting security review', value: reviews.length, hint: 'Current, needs a human decision' },
        { label: 'Open follow-ups', value: tasks.length, hint: overdue ? `${overdue} overdue` : 'None overdue' },
      ]} />

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Section flush title="Recent registrations" actions={more('/admin/candidates?view=registrations')}>
          <MiniTable head={['Candidate', 'Type', 'Payment', 'Registered']} empty="No candidates have registered yet.">
            {recent.map((s) => (
              <tr key={s.id} data-testid="recent-registration">
                <td className="td">{nameLink(s.id)}<span className="tabular block text-[11.5px] text-ink-400">{s.id}</span></td>
                <td className="td text-ink-700">{TYPE_SHORT[s.candidateType]}</td>
                <td className="td"><StatusBadge status={s.paymentStatus} /></td>
                <td className="td whitespace-nowrap text-ink-500">{relTime(s.createdAt, now)}</td>
              </tr>
            ))}
          </MiniTable>
        </Section>

        <Section flush title="Pending assessments" description="Paid candidates who have not started. Sorted by access expiry." actions={more('/admin/candidates?view=pending')}>
          <MiniTable head={['Candidate', 'Access expires', 'Counsellor']} empty="No paid candidate is waiting to start.">
            {pending.slice(0, ROWS).map((s) => { const left = Date.parse(s.access!.expiry) - now; return (
              <tr key={s.id}>
                <td className="td">{nameLink(s.id)}<span className="tabular block text-[11.5px] text-ink-400">{s.id}</span></td>
                <td className="td whitespace-nowrap"><span className={left < 6 * 3600_000 ? 'font-medium text-danger' : 'text-ink-700'}>{relTime(s.access!.expiry, now)}</span><span className="block text-[11.5px] text-ink-400">{fmtDateTime(s.access!.expiry)}</span></td>
                <td className="td text-ink-700">{counsellorName(db, s.counsellorId) ?? <span className="text-ink-400">Unassigned</span>}</td>
              </tr>
            ); })}
          </MiniTable>
        </Section>

        <Section flush title="Assessments requiring review" description="A flag is a signal for review, not proof of misconduct." actions={more('/admin/security-reviews', 'Review queue')}>
          <MiniTable head={['Candidate', '>Score', '>Events', 'Waiting']} empty="No attempt is waiting for a security review.">
            {reviews.slice(0, ROWS).map((r) => (
              <tr key={r.id}>
                <td className="td">{nameLink(r.studentId)}<span className="tabular block text-[11.5px] text-ink-400">{r.attemptId}</span></td>
                <td className="td text-right"><ScorePill pct={byId.get(r.studentId)?.scorePct} /></td>
                <td className="td tabular text-right text-ink-700">{eventsFor(r.attemptId)}</td>
                <td className="td whitespace-nowrap text-ink-500">{relTime(r.openedAt, now)}</td>
              </tr>
            ))}
          </MiniTable>
        </Section>

        <Section flush title="Upcoming counselling" actions={more('/admin/counselling')}>
          <MiniTable head={['Candidate', 'Session', 'Mode', 'Counsellor']} empty="No counselling session is booked.">
            {upcoming.slice(0, ROWS).map((b) => (
              <tr key={b.id}>
                <td className="td">{nameLink(b.studentId)}</td>
                <td className="td whitespace-nowrap text-ink-700">{fmtDateTime(b.at)}</td>
                <td className="td text-ink-700">{b.mode === 'VIDEO' ? 'Video' : 'Phone'}</td>
                <td className="td text-ink-700">{counsellorName(db, b.counsellorId) ?? '—'}</td>
              </tr>
            ))}
          </MiniTable>
        </Section>

        <Section flush title="Candidate activity" actions={more('/admin/activity', 'All activity')}>
          <MiniTable head={['Time', 'Activity', 'Candidate']} empty="No activity recorded yet.">
            {activity.filter((a) => a.kind !== 'STAFF' && a.kind !== 'COMMUNICATION').slice(0, ROWS + 2).map((a) => (
              <tr key={a.id}>
                <td className="td whitespace-nowrap text-ink-500">{relTime(a.at, now)}</td>
                <td className="td"><span className="text-ink-900">{a.title}</span><span className="block text-[11.5px] text-ink-400">{ACTIVITY_LABEL[a.kind]}</span></td>
                <td className="td">{a.studentId ? nameLink(a.studentId) : '—'}</td>
              </tr>
            ))}
          </MiniTable>
        </Section>

        <Section flush title="Assigned tasks" description="Open follow-ups for the counselling team." actions={more('/admin/counselling?tab=followups', 'All follow-ups')}>
          <MiniTable head={['Task', 'Candidate', 'Owner', 'Due']} empty="No open follow-ups.">
            {tasks.slice(0, ROWS + 2).map((t) => { const late = Date.parse(t.dueAt) < now; return (
              <tr key={t.id}>
                <td className="td max-w-[260px] whitespace-normal text-ink-900">{t.note}</td>
                <td className="td">{nameLink(t.studentId)}</td>
                <td className="td text-ink-700">{counsellorName(db, t.counsellorId) ?? '—'}</td>
                <td className="td whitespace-nowrap"><span className={late ? 'font-medium text-danger' : 'text-ink-700'}>{late ? `Overdue, ${relTime(t.dueAt, now)}` : relTime(t.dueAt, now)}</span></td>
              </tr>
            ); })}
          </MiniTable>
        </Section>
      </div>
      <SampleDataNote className="mt-4" />
    </div>
  );
}
