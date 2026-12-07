'use client';
// Demo data service actions used only by the student portal.
// Each function stands in for a production API call (see docs/API.md).
import { fmtDateTime } from '@/lib/utils';
import type { Booking } from '@/types';
import { mutate } from './store';
import { addNote, audit, type Actor } from './actions';

/** Move an existing booking to a new time, mode or counsellor without creating a second record. */
export function rescheduleBooking(bookingId: string, at: string, mode: Booking['mode'], counsellorId: string | undefined, actor: Actor) {
  mutate((d) => {
    const b = d.bookings.find((x) => x.id === bookingId); if (!b || b.status !== 'BOOKED') return;
    const from = b.at; b.at = at; b.mode = mode; if (counsellorId) b.counsellorId = counsellorId;
    const s = d.students.find((x) => x.id === b.studentId); if (s && counsellorId) s.counsellorId = counsellorId;
    audit(d, actor, 'COUNSELLING_RESCHEDULED', 'counselling_bookings', b.id, `${fmtDateTime(from)} to ${fmtDateTime(at)}`);
  });
}

/** Candidate asks to be considered for the technical screening round. Staff decide; nothing is granted here. */
export function requestTechnicalScreening(studentId: string, actor: Actor) {
  addNote(studentId, 'NOTE', 'Candidate requested technical screening from the Career Report.', actor);
}
