'use client';
import * as React from 'react';
import { Plus } from 'lucide-react';
import type { Booking, FollowUp } from '@/types';
import { Button, Card, Dialog, Drawer, Field, Input, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Section, Select, StatusBadge, Switch, Tabs, Textarea, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { CandidateCell, counsellorName, toLocalInput } from '@/components/ops/shared';
import { useActor, useSession } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { updateBooking } from '@/services/mock/actions';
import { addCounsellor, addFollowUp, rescheduleFollowUp, setCounsellorActive, setFollowUpDone } from '@/services/mock/actions-ops';
import { fmtDateTime } from '@/lib/utils';

const TABS = ['sessions', 'followups', 'team'] as const;
const TITLE: Record<typeof TABS[number], [string, string]> = {
  sessions: ['Counselling', 'Career consultation sessions booked by candidates and counsellors.'],
  followups: ['Follow-ups', 'Promised next steps for each candidate, by due time.'],
  team: ['Counselling team', 'Workload and outcomes for each counsellor.'],
};
const followUpState = (f: FollowUp, now: number) => (f.done ? 'DONE' : Date.parse(f.dueAt) < now ? 'OVERDUE' : 'DUE');

export default function CounsellorsPage() {
  const db = useDemo();
  const actor = useActor();
  const { session } = useSession();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [addOpen, setAddOpen] = React.useState(false);
  const [name, setName] = React.useState(''); const [email, setEmail] = React.useState('');
  const [editBooking, setEditBooking] = React.useState<Booking | null>(null);
  const [bStatus, setBStatus] = React.useState<Booking['status']>('BOOKED'); const [bOutcome, setBOutcome] = React.useState('');
  const [resched, setResched] = React.useState<FollowUp | null>(null); const [reschedAt, setReschedAt] = React.useState('');
  const [fuOpen, setFuOpen] = React.useState(false);
  const [fuStudent, setFuStudent] = React.useState(''); const [fuCounsellor, setFuCounsellor] = React.useState(''); const [fuAt, setFuAt] = React.useState(''); const [fuNote, setFuNote] = React.useState('');

  if (!db) return <PageSkeleton />;
  const now = Date.now();
  const students = new Map(db.students.map((s) => [s.id, s]));
  const isAdmin = session?.role === 'SUPER_ADMIN' || session?.role === 'ADMIN';

  const stats = db.counsellors.map((c) => {
    const mine = db.students.filter((s) => s.counsellorId === c.id);
    const completed = db.bookings.filter((b) => b.counsellorId === c.id && b.status === 'COMPLETED');
    const counselledIds = new Set(completed.map((b) => b.studentId));
    const enrolled = mine.filter((s) => counselledIds.has(s.id) && db.enrollments.some((e) => e.studentId === s.id && e.status !== 'WITHDRAWN')).length;
    return {
      c, leads: mine.length, upcoming: db.bookings.filter((b) => b.counsellorId === c.id && b.status === 'BOOKED').length, completed: completed.length,
      noShow: db.bookings.filter((b) => b.counsellorId === c.id && b.status === 'NO_SHOW').length,
      openFu: db.followUps.filter((f) => f.counsellorId === c.id && !f.done).length, overdue: db.followUps.filter((f) => f.counsellorId === c.id && !f.done && Date.parse(f.dueAt) < now).length,
      enrolled, conversion: counselledIds.size ? Math.round((enrolled / counselledIds.size) * 100) : null,
    };
  });
  const unassigned = db.students.filter((s) => !s.counsellorId && s.paymentStatus === 'SUCCESS').length;

  const bookingCols: Column<Booking>[] = [
    { key: 'at', header: 'Session time', cell: (b) => <span className="tabular whitespace-nowrap text-[13px] font-medium text-ink-900">{fmtDateTime(b.at)}</span>, sort: (b) => Date.parse(b.at), csv: (b) => b.at },
    { key: 'candidate', header: 'Candidate', cell: (b) => <CandidateCell student={students.get(b.studentId)} id={b.studentId} />, sort: (b) => students.get(b.studentId)?.name ?? '', csv: (b) => `${students.get(b.studentId)?.name ?? ''} (${b.studentId})` },
    { key: 'counsellor', header: 'Counsellor', cell: (b) => <span className="text-[13px]">{counsellorName(db, b.counsellorId)}</span>, sort: (b) => counsellorName(db, b.counsellorId) },
    { key: 'mode', header: 'Mode', cell: (b) => <span className="whitespace-nowrap">{b.mode === 'VIDEO' ? 'Video call' : 'Phone call'}</span>, sort: (b) => b.mode },
    { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} />, sort: (b) => b.status },
    { key: 'outcome', header: 'Outcome', cell: (b) => <span className="block max-w-[260px] text-[13px] text-ink-500">{b.outcome ?? ''}</span>, csv: (b) => b.outcome ?? '' },
    { key: 'actions', header: '', align: 'right', cell: (b) => <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setEditBooking(b); setBStatus(b.status); setBOutcome(b.outcome ?? ''); }}>Update</Button> },
  ];
  const fuCols: Column<FollowUp>[] = [
    { key: 'due', header: 'Due', cell: (f) => <span className="tabular whitespace-nowrap text-[13px] font-medium text-ink-900">{fmtDateTime(f.dueAt)}</span>, sort: (f) => Date.parse(f.dueAt), csv: (f) => f.dueAt },
    { key: 'candidate', header: 'Candidate', cell: (f) => <CandidateCell student={students.get(f.studentId)} id={f.studentId} />, sort: (f) => students.get(f.studentId)?.name ?? '', csv: (f) => `${students.get(f.studentId)?.name ?? ''} (${f.studentId})` },
    { key: 'counsellor', header: 'Counsellor', cell: (f) => <span className="text-[13px]">{counsellorName(db, f.counsellorId)}</span>, sort: (f) => counsellorName(db, f.counsellorId) },
    { key: 'note', header: 'Follow-up', cell: (f) => <span className="block max-w-[320px] text-[13px] text-ink-700">{f.note}</span>, csv: (f) => f.note },
    { key: 'state', header: 'Status', cell: (f) => { const st = followUpState(f, now); return <StatusBadge status={st === 'DONE' ? 'COMPLETED' : st === 'OVERDUE' ? 'FAILED' : 'PENDING'} label={st === 'DONE' ? 'Done' : st === 'OVERDUE' ? 'Overdue' : 'Due'} />; }, sort: (f) => followUpState(f, now), csv: (f) => followUpState(f, now) },
    { key: 'actions', header: '', align: 'right', cell: (f) => (
      <div className="flex justify-end gap-1.5">
        <Button size="sm" variant="outline" onClick={() => { setFollowUpDone(f.id, !f.done, actor); toast({ tone: 'success', title: f.done ? 'Follow-up reopened' : 'Follow-up marked done' }); }}>{f.done ? 'Reopen' : 'Mark done'}</Button>
        <Button size="sm" variant="ghost" onClick={() => { setResched(f); setReschedAt(toLocalInput(Math.max(now, Date.parse(f.dueAt)) + 24 * 3600_000)); }}>Reschedule</Button>
      </div>
    ) },
  ];

  const upcoming = db.bookings.filter((b) => b.status === 'BOOKED');
  const openFu = db.followUps.filter((f) => !f.done);
  return (
    <div>
      <PageHeader title={TITLE[tab][0]} description={TITLE[tab][1]}
        actions={<>
          <Button variant="outline" size="sm" onClick={() => { setFuStudent(''); setFuCounsellor(db.counsellors.find((c) => c.active)?.id ?? ''); setFuAt(toLocalInput(now + 24 * 3600_000)); setFuNote(''); setFuOpen(true); }}><Plus className="h-3.5 w-3.5" />New follow-up</Button>
          {isAdmin && tab === 'team' && <Button variant="dark" size="sm" onClick={() => { setName(''); setEmail(''); setAddOpen(true); }}><Plus className="h-3.5 w-3.5" />Add counsellor</Button>}
        </>} />

      <MetricStrip className="mb-4" items={[
        { label: 'Upcoming sessions', value: upcoming.length },
        { label: 'Sessions completed', value: db.bookings.filter((b) => b.status === 'COMPLETED').length },
        { label: 'No shows', value: db.bookings.filter((b) => b.status === 'NO_SHOW').length },
        { label: 'Open follow-ups', value: openFu.length, hint: `${openFu.filter((f) => Date.parse(f.dueAt) < now).length} overdue` },
        { label: 'Paid candidates unassigned', value: unassigned, hint: 'Assign from CRM pipeline' },
      ]} />

      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as typeof TABS[number])} tabs={[
        { value: 'sessions', label: 'Sessions', count: upcoming.length }, { value: 'followups', label: 'Follow-ups', count: openFu.length }, { value: 'team', label: 'Team', count: db.counsellors.length },
      ]} />

      {tab === 'sessions' && (
        <Card data-testid="counselling-sessions">
          <DataTable rows={db.bookings} columns={bookingCols} rowKey={(b) => b.id} exportName="counselling-sessions" initialSort={{ key: 'at', dir: 'desc' }} storageKey="fsk_tbl_counselling" dateOf={(b) => b.at} dateLabel="Session"
            search={(b) => `${students.get(b.studentId)?.name ?? ''} ${b.studentId} ${counsellorName(db, b.counsellorId)}`} searchPlaceholder="Search candidate or counsellor"
            filters={[
              { key: 'status', label: 'Status', options: [{ value: 'BOOKED', label: 'Booked' }, { value: 'COMPLETED', label: 'Completed' }, { value: 'NO_SHOW', label: 'No show' }, { value: 'CANCELLED', label: 'Cancelled' }], get: (b) => b.status },
              { key: 'counsellor', label: 'Counsellor', options: db.counsellors.map((c) => ({ value: c.id, label: c.name })), get: (b) => b.counsellorId },
              { key: 'mode', label: 'Type', options: [{ value: 'VIDEO', label: 'Video call' }, { value: 'PHONE', label: 'Phone call' }], get: (b) => b.mode },
            ]}
            emptyTitle="No counselling sessions" emptyDescription="Sessions booked by candidates or counsellors appear here." />
        </Card>
      )}

      {tab === 'followups' && (
        <Card data-testid="follow-ups">
          <DataTable rows={db.followUps} columns={fuCols} rowKey={(f) => f.id} exportName="follow-ups" initialSort={{ key: 'due', dir: 'asc' }}
            views={[{ id: 'open', label: 'Open', filters: { open: 'yes' } }, { id: 'overdue', label: 'Overdue', filters: { state: 'OVERDUE' } }, { id: 'all', label: 'All follow-ups' }]} initialView="open" storageKey="fsk_tbl_followups"
            search={(f) => `${students.get(f.studentId)?.name ?? ''} ${f.studentId} ${f.note}`} searchPlaceholder="Search candidate or note"
            filters={[
              { key: 'state', label: 'Status', options: [{ value: 'OVERDUE', label: 'Overdue' }, { value: 'DUE', label: 'Due' }, { value: 'DONE', label: 'Done' }], get: (f) => followUpState(f, now) },
              { key: 'open', label: 'Open', options: [{ value: 'yes', label: 'Open' }, { value: 'no', label: 'Done' }], get: (f) => (f.done ? 'no' : 'yes') },
              { key: 'counsellor', label: 'Counsellor', options: db.counsellors.map((c) => ({ value: c.id, label: c.name })), get: (f) => f.counsellorId },
            ]}
            emptyTitle="No follow-ups" emptyDescription="Schedule a follow-up from here or from a lead in the CRM pipeline." />
        </Card>
      )}

      {tab === 'team' && (
        <Section title="Counsellors" description="Conversion is enrolments divided by candidates counselled." flush>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead><tr><th className="th">Counsellor</th><th className="th text-right">Candidates</th><th className="th text-right">Upcoming</th><th className="th text-right">Completed</th><th className="th text-right">No show</th><th className="th text-right">Open follow-ups</th><th className="th text-right">Enrolled</th><th className="th text-right">Conversion</th><th className="th text-right">Active</th></tr></thead>
              <tbody className="divide-y divide-line">
                {stats.map((x) => (
                  <tr key={x.c.id}>
                    <td className="td"><p className="font-medium text-ink-900">{x.c.name}</p><p className="text-[12px] text-ink-400">{x.c.email}</p></td>
                    <td className="td tabular text-right">{x.leads}</td><td className="td tabular text-right">{x.upcoming}</td><td className="td tabular text-right">{x.completed}</td><td className="td tabular text-right">{x.noShow}</td>
                    <td className="td tabular text-right">{x.openFu}{x.overdue > 0 && <span className="ml-1 text-[11.5px] text-danger">({x.overdue} overdue)</span>}</td>
                    <td className="td tabular text-right">{x.enrolled}</td>
                    <td className="td tabular text-right font-medium text-ink-900">{x.conversion == null ? <span className="font-normal text-ink-400">No data</span> : `${x.conversion}%`}</td>
                    <td className="td"><div className="flex justify-end">{isAdmin ? <Switch checked={x.c.active} onChange={(v) => setCounsellorActive(x.c.id, v, actor)} label={`${x.c.name} active`} /> : <StatusBadge status={x.c.active ? 'ACTIVE' : 'INACTIVE'} />}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
      <SampleDataNote className="mt-3" />

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} title="Add counsellor" description="In this preview the counsellor is added to the demo data only. No login is created." size="sm"
        footer={<><Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button><Button variant="dark" disabled={name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email)} onClick={() => { addCounsellor(name.trim(), email.trim(), actor); setAddOpen(false); toast({ tone: 'success', title: 'Counsellor added' }); }}>Add counsellor</Button></>}>
        <div className="space-y-3"><Field label="Full name" required><Input value={name} onChange={(e) => setName(e.target.value)} /></Field><Field label="Work email" required><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field></div>
      </Dialog>

      <Drawer open={!!editBooking} onClose={() => setEditBooking(null)} title="Update counselling session" description={editBooking ? `${students.get(editBooking.studentId)?.name ?? editBooking.studentId} · ${fmtDateTime(editBooking.at)}` : undefined}
        footer={<><Button variant="outline" onClick={() => setEditBooking(null)}>Cancel</Button><Button variant="dark" disabled={bStatus === 'COMPLETED' && bOutcome.trim().length < 5} onClick={() => { if (!editBooking) return; updateBooking(editBooking.id, bStatus, bOutcome.trim() || undefined, actor); setEditBooking(null); toast({ tone: 'success', title: 'Session updated', description: 'Tags and the CRM stage follow the new status.' }); }}>Save</Button></>}>
        <div className="space-y-3">
          <Field label="Status"><Select value={bStatus} onChange={(e) => setBStatus(e.target.value as Booking['status'])}><option value="BOOKED">Booked</option><option value="COMPLETED">Completed</option><option value="NO_SHOW">No show</option><option value="CANCELLED">Cancelled</option></Select></Field>
          <Field label="Outcome" hint={bStatus === 'COMPLETED' ? 'Required for completed sessions. Record what the candidate decided, in their words where possible.' : 'Optional'}><Textarea rows={3} value={bOutcome} onChange={(e) => setBOutcome(e.target.value)} placeholder="For example: wants to compare options, follow up next week." /></Field>
        </div>
      </Drawer>

      <Dialog open={!!resched} onClose={() => setResched(null)} title="Reschedule follow-up" description={resched?.note} size="sm"
        footer={<><Button variant="outline" onClick={() => setResched(null)}>Cancel</Button><Button variant="dark" disabled={!reschedAt} onClick={() => { if (!resched) return; rescheduleFollowUp(resched.id, new Date(reschedAt).toISOString(), actor); setResched(null); toast({ tone: 'success', title: 'Follow-up rescheduled' }); }}>Save</Button></>}>
        <Field label="New due time"><Input type="datetime-local" value={reschedAt} onChange={(e) => setReschedAt(e.target.value)} /></Field>
      </Dialog>

      <Dialog open={fuOpen} onClose={() => setFuOpen(false)} title="New follow-up"
        footer={<><Button variant="outline" onClick={() => setFuOpen(false)}>Cancel</Button><Button variant="dark" disabled={!fuStudent || !fuCounsellor || !fuAt || fuNote.trim().length < 3} onClick={() => { addFollowUp(fuStudent, fuCounsellor, new Date(fuAt).toISOString(), fuNote.trim(), actor); setFuOpen(false); toast({ tone: 'success', title: 'Follow-up scheduled' }); }}>Schedule</Button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Candidate" required className="sm:col-span-2"><Select value={fuStudent} onChange={(e) => { setFuStudent(e.target.value); const c = students.get(e.target.value)?.counsellorId; if (c) setFuCounsellor(c); }}><option value="">Select a candidate</option>{[...db.students].sort((a, b) => a.name.localeCompare(b.name)).map((s) => <option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}</Select></Field>
          <Field label="Counsellor" required><Select value={fuCounsellor} onChange={(e) => setFuCounsellor(e.target.value)}>{db.counsellors.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="Due" required><Input type="datetime-local" value={fuAt} onChange={(e) => setFuAt(e.target.value)} /></Field>
          <Field label="What needs to happen?" required className="sm:col-span-2"><Textarea rows={2} value={fuNote} onChange={(e) => setFuNote(e.target.value)} /></Field>
        </div>
      </Dialog>
    </div>
  );
}
