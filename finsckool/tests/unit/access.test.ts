import { describe, expect, it } from 'vitest';
import { HOUR, SUBMIT_GRACE_MS, accessWindow, attemptDeadline, canStartAttempt, submissionTiming } from '@/features/assessments/access';

const paidAt = Date.UTC(2026, 11, 7, 18, 37, 12);       // 07 Dec 2026 18:37:12 UTC (just after midnight IST)
const base = { paid: true, ...accessWindow(paidAt), attemptsUsed: 0, maxAttempts: 1, hasActiveAttempt: false };

describe('rolling 24-hour access window', () => {
  it('starts at the verified capture time and expires exactly 24 hours later', () => {
    const w = accessWindow(paidAt);
    expect(w.start).toBe(paidAt);
    expect(w.expiry - w.start).toBe(24 * HOUR);
  });
  it('honours a configured validity', () => { expect(accessWindow(paidAt, 48).expiry).toBe(paidAt + 48 * HOUR); });
  it('allows a start one second before expiry and refuses at expiry', () => {
    expect(canStartAttempt(base, base.expiry - 1000).ok).toBe(true);
    expect(canStartAttempt(base, base.expiry)).toMatchObject({ ok: false, code: 'EXPIRED' });
  });
  it('refuses unpaid candidates whatever the clock says', () => {
    expect(canStartAttempt({ ...base, paid: false }, paidAt + HOUR)).toMatchObject({ ok: false, code: 'NOT_PAID' });
    expect(canStartAttempt({ paid: true, attemptsUsed: 0, maxAttempts: 1, hasActiveAttempt: false }, paidAt)).toMatchObject({ ok: false, code: 'NOT_PAID' });
  });
  it('refuses a second concurrent session and a second attempt', () => {
    expect(canStartAttempt({ ...base, hasActiveAttempt: true }, paidAt + HOUR)).toMatchObject({ ok: false, code: 'ACTIVE_SESSION' });
    expect(canStartAttempt({ ...base, attemptsUsed: 1 }, paidAt + HOUR)).toMatchObject({ ok: false, code: 'ATTEMPT_LIMIT' });
  });
  it('refuses a start before the window opens', () => { expect(canStartAttempt(base, paidAt - 1)).toMatchObject({ ok: false, code: 'NOT_STARTED' }); });
  it('gives the full duration to a candidate who starts just before expiry', () => {
    const startedAt = base.expiry - 60_000;
    expect(attemptDeadline(startedAt, 45)).toBe(startedAt + 45 * 60_000);
    expect(attemptDeadline(startedAt, 45)).toBeGreaterThan(base.expiry);
  });
  it('classifies submissions against the server deadline', () => {
    const d = paidAt + 45 * 60_000;
    expect(submissionTiming(d - 1, d)).toEqual({ late: false, autoExpired: false });
    expect(submissionTiming(d + 1000, d)).toEqual({ late: false, autoExpired: true });
    expect(submissionTiming(d + SUBMIT_GRACE_MS + 1, d)).toEqual({ late: true, autoExpired: true });
  });
});
