// Automatic tagging. System lifecycle tags are DERIVED from authoritative backend state
// (payment, assessment, security, booking, enrollment, placement) and can never be
// overridden by a manual CRM edit. Manual and custom tags are preserved alongside.
import type { Application, Booking, Enrollment, Settings, Student } from '@/types';

const DOMAIN_TAG: Record<string, string> = {
  'Investment Banking': 'INVESTMENT_BANKING', 'Equity Research': 'EQUITY_RESEARCH', 'Financial Modeling': 'FINANCIAL_MODELING',
  'Valuation': 'VALUATION', 'Financial Analysis': 'FINANCIAL_ANALYSIS', 'AI in Finance': 'AI_IN_FINANCE',
};

/** Every tag the engine owns. Anything outside this set is manual/custom and is left untouched. */
export const DERIVED_TAGS = new Set([
  'META_ADS', 'GOOGLE_ADS', 'LINKEDIN_ADS', 'ORGANIC', 'REFERRAL', 'STUDENT', 'FRESHER', 'WORKING_PROFESSIONAL',
  ...Object.values(DOMAIN_TAG),
  'PAYMENT_PENDING', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'REFUNDED',
  'TEST_AVAILABLE', 'TEST_STARTED', 'TEST_COMPLETED', 'TEST_EXPIRED', 'RETEST_ALLOWED',
  'SECURITY_CLEAR', 'VIOLATION_DETECTED', 'UNDER_REVIEW', 'SECURITY_REVIEW_COMPLETED',
  'FOUNDATION', 'INTERMEDIATE', 'ADVANCED',
  'COUNSELLING_PENDING', 'COUNSELLING_BOOKED', 'COUNSELLING_COMPLETED',
  'TRAINING_RECOMMENDED', 'TRAINING_ENROLLED', 'TRAINING_IN_PROGRESS', 'TRAINING_COMPLETED',
  'SCREENING_ELIGIBLE', 'TECHNICAL_INTERVIEW_PENDING', 'PLACEMENT_READY', 'INTERVIEW_SCHEDULED', 'OFFER_RECEIVED', 'PLACED',
]);

export interface TagContext {
  categories: Settings['assessment']['categories'];
  booking?: Booking; enrollment?: Enrollment; applications?: Application[];
}

export function skillTag(scorePct: number, categories: Settings['assessment']['categories']): string {
  const sorted = [...categories].sort((a, b) => b.min - a.min);
  return (sorted.find((c) => scorePct >= c.min) ?? sorted[sorted.length - 1]).key;
}

export function deriveTags(s: Student, ctx: TagContext): string[] {
  const t: string[] = [s.leadSource, s.candidateType];
  for (const d of s.domains) if (DOMAIN_TAG[d]) t.push(DOMAIN_TAG[d]);

  t.push({ PENDING: 'PAYMENT_PENDING', SUCCESS: 'PAYMENT_SUCCESS', FAILED: 'PAYMENT_FAILED', REFUNDED: 'REFUNDED' }[s.paymentStatus]);

  const a = { AVAILABLE: 'TEST_AVAILABLE', IN_PROGRESS: 'TEST_STARTED', COMPLETED: 'TEST_COMPLETED', EXPIRED: 'TEST_EXPIRED', NOT_AVAILABLE: '' }[s.assessmentStatus];
  if (a) t.push(a);
  if (s.retestAllowed && s.assessmentStatus !== 'COMPLETED') t.push('RETEST_ALLOWED');

  if (s.securityStatus === 'CLEAR') t.push('SECURITY_CLEAR');
  if (s.securityStatus === 'UNDER_REVIEW') t.push('UNDER_REVIEW', 'VIOLATION_DETECTED');
  if (s.securityStatus === 'REVIEW_COMPLETED') t.push('SECURITY_REVIEW_COMPLETED');
  if (s.securityStatus === 'INVALIDATED') t.push('SECURITY_REVIEW_COMPLETED', 'VIOLATION_DETECTED');

  // Results stay unreleased while a security review is open, so no skill or pathway tags yet.
  const released = s.assessmentStatus === 'COMPLETED' && s.scorePct != null && (s.securityStatus === 'CLEAR' || s.securityStatus === 'REVIEW_COMPLETED');
  if (released) {
    const skill = skillTag(s.scorePct!, ctx.categories);
    t.push(skill);
    const b = ctx.booking;
    if (!b || b.status === 'CANCELLED' || b.status === 'NO_SHOW') t.push('COUNSELLING_PENDING');
    else if (b.status === 'BOOKED') t.push('COUNSELLING_BOOKED');
    else if (b.status === 'COMPLETED') t.push('COUNSELLING_COMPLETED');

    const e = ctx.enrollment;
    if (e && e.status !== 'WITHDRAWN') t.push({ ENROLLED: 'TRAINING_ENROLLED', IN_PROGRESS: 'TRAINING_IN_PROGRESS', COMPLETED: 'TRAINING_COMPLETED' }[e.status]);
    else if (skill !== 'ADVANCED') t.push('TRAINING_RECOMMENDED');

    const apps = ctx.applications ?? [];
    const stages = new Set(apps.map((x) => x.stage));
    if (stages.has('JOINED')) t.push('PLACED');
    else if (stages.has('OFFER')) t.push('OFFER_RECEIVED');
    else if (stages.has('TECHNICAL') || stages.has('HR')) t.push('INTERVIEW_SCHEDULED');
    else if (apps.length || s.crmStage === 'Placement Screening') t.push('PLACEMENT_READY');
    else if (skill === 'ADVANCED' || e?.status === 'COMPLETED') t.push('SCREENING_ELIGIBLE', 'TECHNICAL_INTERVIEW_PENDING');
  }
  return [...new Set(t)];
}

/** Returns the new tag list plus what changed, so callers can write tag history and trigger automations. */
export function syncTags(s: Student, ctx: TagContext) {
  const manual = s.tags.filter((x) => !DERIVED_TAGS.has(x));
  const derived = deriveTags(s, ctx);
  const next = [...derived, ...manual];
  const before = new Set(s.tags), after = new Set(next);
  return { tags: next, added: next.filter((x) => !before.has(x)), removed: s.tags.filter((x) => !after.has(x)) };
}

/** CRM stages that mirror verified backend facts. A manual drag cannot move a lead past what is verified. */
export function stageGuard(s: Student, target: string): { ok: true } | { ok: false; reason: string } {
  const PRE = ['New Candidate', 'Registration Completed', 'Payment Pending'];
  const NEEDS_COMPLETION = ['Assessment Completed', 'Security Review', 'Result Available', 'Counselling Pending', 'Counselling Booked', 'Counselling Completed', 'Training Recommended', 'Training Enrolled', 'Placement Screening', 'Interview Scheduled', 'Offer Received', 'Placed'];
  const NEEDS_RESULT = NEEDS_COMPLETION.slice(2);
  if (!PRE.includes(target) && s.paymentStatus !== 'SUCCESS') return { ok: false, reason: 'Payment has not been verified for this candidate.' };
  if (NEEDS_COMPLETION.includes(target) && s.assessmentStatus !== 'COMPLETED') return { ok: false, reason: 'The assessment has not been completed.' };
  if (NEEDS_RESULT.includes(target) && s.securityStatus === 'UNDER_REVIEW') return { ok: false, reason: 'The result is held until the security review is resolved.' };
  if (PRE.includes(target) && s.paymentStatus === 'SUCCESS') return { ok: false, reason: 'Payment is already verified; the candidate cannot move back to a pre-payment stage.' };
  if (['Assessment Available', 'Assessment Started'].includes(target) && s.assessmentStatus === 'COMPLETED') return { ok: false, reason: 'The assessment is already submitted.' };
  return { ok: true };
}
