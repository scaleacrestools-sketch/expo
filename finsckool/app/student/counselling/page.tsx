'use client';
import * as React from 'react';
import { CalendarClock, Phone, Video } from 'lucide-react';
import { Alert, Button, Card, CardBody, CardHeader, ConfirmDialog, DemoBadge, EmptyState, Field, PageHeader, Select, StatusBadge, useToast } from '@/components/ui';
import { ReportLocked, StudentGate } from '@/components/assessment/student-bits';
import { journeyState } from '@/hooks/use-student';
import { bookCounselling, updateBooking } from '@/services/mock/actions';
import { cn, fmtDate, fmtDateTime } from '@/lib/utils';
import type { DemoDB, Student } from '@/types';

const SLOTS = ['10:00', '11:30', '14:00', '15:30', '17:00', '18:30'];
/** Next six working days in IST (Monday to Saturday). */
function upcomingDays() {
  const out: string[] = []; const d = new Date(Date.now() + 5.5 * 3600_000);
  while (out.length < 6) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() !== 0) out.push(d.toISOString().slice(0, 10)); }
  return out;
}
const istToIso = (day: string, hhmm: string) => new Date(`${day}T${hhmm}:00+05:30`).toISOString();

function Booker({ db, student }: { db: DemoDB; student: Student }) {
  const toast = useToast();
  const days = React.useMemo(upcomingDays, []);
  const [day, setDay] = React.useState(days[0]);
  const [slot, setSlot] = React.useState('');
  const [mode, setMode] = React.useState<'VIDEO' | 'PHONE'>('VIDEO');
  const [cancel, setCancel] = React.useState<string | null>(null);
  const mine = db.bookings.filter((b) => b.studentId === student.id).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const active = mine.find((b) => b.status === 'BOOKED' && Date.parse(b.at) > Date.now());
  const taken = new Set(db.bookings.filter((b) => b.status === 'BOOKED').map((b) => b.at));
  const actor = { name: student.name, role: 'Student' };
  const book = () => {
    const at = istToIso(day, slot);
    bookCounselling(student.id, at, mode, actor);
    toast({ tone: 'success', title: active ? 'Session rescheduled' : 'Counselling session booked', description: `${fmtDateTime(at)}. A confirmation was added to your notifications.` });
    setSlot('');
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <Card>
        <CardHeader title={active ? 'Reschedule your session' : 'Book a career counselling session'} description="A 30-minute conversation about your report, with no obligation to enrol in anything." />
        <CardBody>
          <p className="text-[13px] font-medium text-ink-900">Choose a day</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {days.map((d) => <button key={d} onClick={() => { setDay(d); setSlot(''); }} aria-pressed={day === d} className={cn('rounded-lg border px-2 py-2.5 text-center transition', day === d ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-white text-ink-700 hover:border-ink-300')}><span className="block text-[11px] uppercase tracking-wide opacity-70">{new Date(`${d}T12:00:00+05:30`).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' })}</span><span className="tabular block text-sm font-semibold">{new Date(`${d}T12:00:00+05:30`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'Asia/Kolkata' })}</span></button>)}
          </div>
          <p className="mt-5 text-[13px] font-medium text-ink-900">Choose a time (IST)</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {SLOTS.map((s) => { const busy = taken.has(istToIso(day, s)); return <button key={s} disabled={busy} onClick={() => setSlot(s)} aria-pressed={slot === s} data-testid={`slot-${s}`} className={cn('tabular rounded-lg border px-2 py-2 text-sm font-medium transition', busy ? 'cursor-not-allowed border-line bg-surface text-ink-300 line-through' : slot === s ? 'border-ink-900 bg-brand text-ink-900' : 'border-line bg-white text-ink-700 hover:border-ink-300')}>{s}</button>; })}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Session mode" htmlFor="mode"><Select id="mode" value={mode} onChange={(e) => setMode(e.target.value as 'VIDEO' | 'PHONE')}><option value="VIDEO">Video call</option><option value="PHONE">Phone call</option></Select></Field>
          </div>
          <Button variant="primary" size="lg" className="mt-5" disabled={!slot} onClick={book} data-testid="book-session">{active ? 'Reschedule session' : 'Confirm booking'}</Button>
          <p className="mt-3 text-[12.5px] text-ink-500">You will get a confirmation and a reminder one hour before the session on WhatsApp and email.</p>
        </CardBody>
      </Card>
      <div className="space-y-6">
        <Card>
          <CardHeader title="Your sessions" action={<DemoBadge label="Sample counsellors" />} />
          {mine.length === 0 ? <EmptyState icon={CalendarClock} title="No sessions yet" description="Pick a day and time to book your first session." className="py-8" /> : (
            <ul className="divide-y divide-line">
              {mine.map((b) => { const c = db.counsellors.find((x) => x.id === b.counsellorId); const upcoming = b.status === 'BOOKED' && Date.parse(b.at) > Date.now(); return (
                <li key={b.id} className="px-5 py-4" data-testid="booking-row">
                  <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-ink-900">{fmtDateTime(b.at)}</p><p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink-500">{b.mode === 'VIDEO' ? <Video className="h-3.5 w-3.5" /> : <Phone className="h-3.5 w-3.5" />}{b.mode === 'VIDEO' ? 'Video call' : 'Phone call'} with {c?.name ?? 'a counsellor'}</p></div><StatusBadge status={b.status} /></div>
                  {b.outcome && <p className="mt-2 rounded-lg bg-surface px-3 py-2 text-[12.5px] text-ink-700">Outcome: {b.outcome}</p>}
                  {upcoming && <Button variant="ghost" size="sm" className="mt-2 -ml-2 text-danger" onClick={() => setCancel(b.id)}>Cancel session</Button>}
                </li>
              ); })}
            </ul>
          )}
        </Card>
        <Alert tone="info" title="What to expect">Your counsellor walks through your report, answers questions and suggests options. Training is optional and is discussed only where your results show a gap.</Alert>
      </div>
      <ConfirmDialog open={!!cancel} onClose={() => setCancel(null)} title="Cancel this session?" description="You can book another time whenever you like." confirmLabel="Cancel session" tone="danger"
        onConfirm={() => { if (cancel) updateBooking(cancel, 'CANCELLED', 'Cancelled by candidate', actor); toast({ tone: 'info', title: 'Session cancelled' }); setCancel(null); }} />
    </div>
  );
}

export default function Counselling() {
  return (
    <StudentGate>
      {({ db, student, reportReleased }) => (
        <div className="space-y-6">
          <PageHeader title="Counselling" description={`Sessions are held in Indian Standard Time. Today is ${fmtDate(new Date().toISOString())}.`} />
          {reportReleased ? <Booker db={db} student={student} /> : <ReportLocked state={journeyState(student)} />}
        </div>
      )}
    </StudentGate>
  );
}
