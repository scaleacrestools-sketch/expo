'use client';
import * as React from 'react';
import { Alert, Button, ConfirmDialog, DefList, DemoBadge, Dialog, PageHeader, Section, Segmented, StatusBadge, useToast } from '@/components/ui';
import { Locked, StudentGate } from '@/components/student/bits';
import { journeyState } from '@/hooks/use-student';
import { bookCounselling, updateBooking } from '@/services/mock/actions';
import { rescheduleBooking } from '@/services/mock/actions-student';
import { cn, fmtDateTime } from '@/lib/utils';
import type { DemoDB, Student } from '@/types';

const SLOTS = ['10:00', '11:30', '14:00', '15:30', '17:00', '18:30'];
/** Next six working days in IST (Monday to Saturday). */
function upcomingDays() {
  const out: string[] = []; const d = new Date(Date.now() + 5.5 * 3600_000);
  while (out.length < 6) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() !== 0) out.push(d.toISOString().slice(0, 10)); }
  return out;
}
const istToIso = (day: string, hhmm: string) => new Date(`${day}T${hhmm}:00+05:30`).toISOString();
const dayPart = (d: string, o: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00+05:30`).toLocaleDateString('en-IN', { ...o, timeZone: 'Asia/Kolkata' });
const pick = (on: boolean, off = false) => cn('rounded-md border text-center transition-colors', off ? 'cursor-not-allowed border-line bg-surface text-ink-300' : on ? 'border-ink-900 bg-brand-50 text-ink-900 ring-1 ring-ink-900' : 'border-line-strong bg-white text-ink-700 hover:border-ink-400');
const MODE_LABEL = { VIDEO: 'Video call', PHONE: 'Phone call' } as const;

function Booker({ db, student }: { db: DemoDB; student: Student }) {
  const toast = useToast();
  const days = React.useMemo(upcomingDays, []);
  const counsellors = db.counsellors.filter((c) => c.active);
  const mine = db.bookings.filter((b) => b.studentId === student.id).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const active = mine.find((b) => b.status === 'BOOKED' && Date.parse(b.at) > Date.now());
  const [cId, setCId] = React.useState<string>(active?.counsellorId ?? student.counsellorId ?? 'ANY');
  const [day, setDay] = React.useState(days[0]);
  const [slot, setSlot] = React.useState('');
  const [mode, setMode] = React.useState<'VIDEO' | 'PHONE'>(active?.mode ?? 'VIDEO');
  const [editing, setEditing] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);
  const [cancel, setCancel] = React.useState(false);
  const actor = { name: student.name, role: 'Student' };
  // A slot is unavailable when the chosen counsellor (or, for "first available", every counsellor) already has a session then.
  const busyAt = (iso: string) => { const at = db.bookings.filter((b) => b.status === 'BOOKED' && b.at === iso && b.id !== active?.id); return cId === 'ANY' ? at.length >= counsellors.length : at.some((b) => b.counsellorId === cId); };
  const at = slot ? istToIso(day, slot) : '';
  const chosen = cId === 'ANY' ? counsellors.find((c) => !db.bookings.some((b) => b.status === 'BOOKED' && b.at === at && b.counsellorId === c.id)) : counsellors.find((c) => c.id === cId);
  const showForm = !active || editing;
  const commit = () => {
    if (active) rescheduleBooking(active.id, at, mode, chosen?.id, actor); else bookCounselling(student.id, at, mode, actor, chosen?.id);
    toast({ tone: 'success', title: active ? 'Appointment rescheduled' : 'Appointment booked', description: `${fmtDateTime(at)}. A confirmation was added to your messages.` });
    setConfirm(false); setEditing(false); setSlot('');
  };
  const activeCounsellor = db.counsellors.find((c) => c.id === active?.counsellorId);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        {active && (
          <Section title="Your appointment" actions={<StatusBadge status={active.status} />}>
            <DefList items={[['Date and time (IST)', fmtDateTime(active.at)], ['Counsellor', activeCounsellor?.name ?? 'Assigned on the day'], ['Session type', MODE_LABEL[active.mode]], ['Duration', '30 minutes']]} />
            <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
              <Button variant="outline" size="sm" onClick={() => setEditing((v) => !v)} data-testid="reschedule">{editing ? 'Keep current time' : 'Reschedule'}</Button>
              <Button variant="ghost" size="sm" className="text-danger" onClick={() => setCancel(true)} data-testid="cancel-booking">Cancel appointment</Button>
            </div>
          </Section>
        )}
        {showForm && (
          <Section title={active ? 'Choose a new time' : 'Book a career consultation'} description="A 30-minute conversation about your report. No obligation to enrol in anything." actions={<DemoBadge label="Sample counsellors" />}>
            <fieldset>
              <legend className="label">Counsellor</legend>
              <div className="mt-1.5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {[{ id: 'ANY', name: 'First available', email: 'Assigned automatically' }, ...counsellors].map((c) => <button key={c.id} type="button" onClick={() => { setCId(c.id); setSlot(''); }} aria-pressed={cId === c.id} data-testid={`counsellor-${c.id}`} className={cn(pick(cId === c.id), 'px-3 py-2 text-left')}><span className="block text-[13.5px] font-medium">{c.name}</span><span className="block truncate text-[12px] text-ink-500">{c.id === 'ANY' ? c.email : 'Career counsellor'}</span></button>)}
              </div>
            </fieldset>
            <fieldset className="mt-4">
              <legend className="label">Date</legend>
              <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {days.map((d) => <button key={d} type="button" onClick={() => { setDay(d); setSlot(''); }} aria-pressed={day === d} className={cn(pick(day === d), 'px-2 py-1.5')}><span className="block text-[12px] text-ink-500">{dayPart(d, { weekday: 'short' })}</span><span className="tabular block text-[13.5px] font-medium">{dayPart(d, { day: '2-digit', month: 'short' })}</span></button>)}
              </div>
            </fieldset>
            <fieldset className="mt-4">
              <legend className="label">Time (IST)</legend>
              <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {SLOTS.map((s) => { const off = busyAt(istToIso(day, s)); return <button key={s} type="button" disabled={off} onClick={() => setSlot(s)} aria-pressed={slot === s} data-testid={`slot-${s}`} className={cn(pick(slot === s, off), 'tabular h-9 text-[13.5px] font-medium', off && 'line-through')}>{s}</button>; })}
              </div>
            </fieldset>
            <div className="mt-4"><p className="label mb-1.5">Session type</p><Segmented label="Session type" value={mode} onChange={setMode} options={[{ value: 'VIDEO', label: 'Video call' }, { value: 'PHONE', label: 'Phone call' }]} /></div>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <Button variant="primary" size="lg" disabled={!slot} onClick={() => setConfirm(true)} data-testid="book-session">{active ? 'Review new time' : 'Review booking'}</Button>
              <p className="text-[12.5px] text-ink-500">Confirmation and a reminder one hour before are sent on WhatsApp and email.</p>
            </div>
          </Section>
        )}
      </div>
      <div className="space-y-5">
        <Section title="Session history" flush>
          {mine.length === 0 ? <p className="px-4 py-4 text-[13px] text-ink-500">No sessions yet.</p> : (
            <ul className="divide-y divide-line">
              {mine.map((b) => { const c = db.counsellors.find((x) => x.id === b.counsellorId); return (
                <li key={b.id} className="px-4 py-3" data-testid="booking-row">
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="tabular text-[13.5px] font-medium text-ink-900">{fmtDateTime(b.at)}</p><p className="mt-0.5 text-[12.5px] text-ink-500">{MODE_LABEL[b.mode]} with {c?.name ?? 'a counsellor'}</p></div><StatusBadge status={b.status} /></div>
                  {b.outcome && <p className="mt-1.5 text-[12.5px] text-ink-700">Outcome: {b.outcome}</p>}
                </li>
              ); })}
            </ul>
          )}
        </Section>
        <Alert tone="info" title="What to expect">Your counsellor walks through your report, answers questions and suggests options. Training is optional and is discussed only where your results show a gap.</Alert>
      </div>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title={active ? 'Confirm new appointment time' : 'Confirm appointment'} size="sm"
        footer={<><Button variant="ghost" onClick={() => setConfirm(false)}>Back</Button><Button variant="primary" onClick={commit} data-testid="confirm-booking">{active ? 'Confirm reschedule' : 'Confirm booking'}</Button></>}>
        <DefList items={[['Date and time (IST)', at ? fmtDateTime(at) : ''], ['Counsellor', chosen?.name ?? 'First available'], ['Session type', MODE_LABEL[mode]], ['Duration', '30 minutes'], ...(active ? [['Replaces', fmtDateTime(active.at)] as [React.ReactNode, React.ReactNode]] : [])]} />
      </Dialog>
      <ConfirmDialog open={cancel} onClose={() => setCancel(false)} title="Cancel this appointment?" description="You can book another time whenever you like." confirmLabel="Cancel appointment" tone="danger"
        onConfirm={() => { if (active) updateBooking(active.id, 'CANCELLED', 'Cancelled by candidate', actor); toast({ tone: 'info', title: 'Appointment cancelled' }); setCancel(false); setEditing(false); }} />
    </div>
  );
}

export default function Counselling() {
  return (
    <StudentGate>
      {({ db, student, reportReleased }) => (
        <div>
          <PageHeader title="Counselling" description="Sessions are held in Indian Standard Time, Monday to Saturday." />
          {reportReleased ? <Booker db={db} student={student} /> : <Locked state={journeyState(student)} />}
        </div>
      )}
    </StudentGate>
  );
}
