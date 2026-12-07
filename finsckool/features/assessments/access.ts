// Rolling assessment access window. access_start = verified payment capture time,
// access_expiry = access_start + validity. All values are UTC epoch milliseconds.
export const HOUR = 60 * 60 * 1000;

export function accessWindow(capturedAtMs: number, validityHours = 24) {
  return { start: capturedAtMs, expiry: capturedAtMs + validityHours * HOUR };
}

export type AccessDecision =
  | { ok: true }
  | { ok: false; code: 'NOT_PAID' | 'NOT_STARTED' | 'EXPIRED' | 'ATTEMPT_LIMIT' | 'ACTIVE_SESSION'; message: string };

export interface AccessState { paid: boolean; start?: number; expiry?: number; attemptsUsed: number; maxAttempts: number; hasActiveAttempt: boolean }

/** Decides whether a NEW attempt may start. Resuming an in-progress attempt is governed by the attempt deadline instead. */
export function canStartAttempt(s: AccessState, now: number): AccessDecision {
  if (!s.paid || s.start == null || s.expiry == null) return { ok: false, code: 'NOT_PAID', message: 'Assessment access is granted only after verified payment.' };
  if (now < s.start) return { ok: false, code: 'NOT_STARTED', message: 'Assessment access has not started yet.' };
  if (s.hasActiveAttempt) return { ok: false, code: 'ACTIVE_SESSION', message: 'An assessment session is already active for this candidate.' };
  if (s.attemptsUsed >= s.maxAttempts) return { ok: false, code: 'ATTEMPT_LIMIT', message: 'The permitted number of attempts has been used.' };
  if (now >= s.expiry) return { ok: false, code: 'EXPIRED', message: 'Assessment access has expired.' };
  return { ok: true };
}

/** A candidate who starts before expiry always receives the full configured duration. */
export function attemptDeadline(startedAtMs: number, durationMinutes: number) {
  return startedAtMs + durationMinutes * 60 * 1000;
}

export const SUBMIT_GRACE_MS = 30 * 1000;   // tolerance for network latency on the final submit

export function submissionTiming(now: number, deadline: number) {
  return { late: now > deadline + SUBMIT_GRACE_MS, autoExpired: now >= deadline };
}
