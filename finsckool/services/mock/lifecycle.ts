// Keeps tags and CRM stage consistent with authoritative state after any change.
import type { DemoDB, Student } from '@/types';
import { stageGuard, syncTags } from '@/features/crm/tags';
import { uid } from '@/lib/utils';

export function tagContext(db: DemoDB, s: Student) {
  const bookings = db.bookings.filter((b) => b.studentId === s.id).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  // Prefer the booking that best represents progress: completed > booked > others.
  const booking = bookings.find((b) => b.status === 'COMPLETED') ?? bookings.find((b) => b.status === 'BOOKED') ?? bookings[0];
  return {
    categories: db.settings.assessment.categories, booking,
    enrollment: db.enrollments.find((e) => e.studentId === s.id && e.status !== 'WITHDRAWN'),
    applications: db.applications.filter((a) => a.studentId === s.id && a.stage !== 'REJECTED'),
  };
}

/** The furthest CRM stage that verified facts support. */
export function derivedStage(db: DemoDB, s: Student): string {
  const ctx = tagContext(db, s);
  if (s.paymentStatus !== 'SUCCESS') return 'Payment Pending';
  if (s.assessmentStatus === 'IN_PROGRESS') return 'Assessment Started';
  if (s.assessmentStatus !== 'COMPLETED') return 'Assessment Available';
  if (s.securityStatus === 'UNDER_REVIEW' || s.securityStatus === 'INVALIDATED') return 'Security Review';
  const stages = new Set((ctx.applications ?? []).map((a) => a.stage));
  if (stages.has('JOINED')) return 'Placed';
  if (stages.has('OFFER')) return 'Offer Received';
  if (stages.has('TECHNICAL') || stages.has('HR')) return 'Interview Scheduled';
  if (ctx.applications?.length) return 'Placement Screening';
  if (ctx.enrollment) return 'Training Enrolled';
  if (ctx.booking?.status === 'COMPLETED') return 'Counselling Completed';
  if (ctx.booking?.status === 'BOOKED') return 'Counselling Booked';
  return 'Counselling Pending';
}

export function refreshStudent(db: DemoDB, studentId: string, by = 'System', reason = 'State change', at = Date.now()) {
  const s = db.students.find((x) => x.id === studentId);
  if (!s) return;
  const derived = derivedStage(db, s);
  const idx = (st: string) => db.crmStages.indexOf(st);
  // Move forward automatically; pull back only if the current stage is no longer supported by verified facts.
  if (idx(derived) > idx(s.crmStage) || !stageGuard(s, s.crmStage).ok || idx(s.crmStage) < 0) s.crmStage = derived;
  const { tags, added, removed } = syncTags(s, tagContext(db, s));
  s.tags = tags;
  const iso = new Date(at).toISOString();
  for (const t of added) db.tagHistory.push({ id: uid('th'), studentId, tag: t, action: 'ADDED', by, at: iso, reason });
  for (const t of removed) db.tagHistory.push({ id: uid('th'), studentId, tag: t, action: 'REMOVED', by, at: iso, reason });
}
