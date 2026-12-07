import { z } from 'zod';
import { fail, guard, ok, readJson, requireRole } from '@/lib/server/api';
import { signToken, verifyToken } from '@/lib/token';
import { scoreAttempt } from '@/features/assessments/engine';
import { submissionTiming } from '@/features/assessments/access';
import { BANK_BY_ID, type AttemptClaims } from '@/lib/server/attempt';
import { state } from '@/lib/server/state';

const body = z.object({
  attemptToken: z.string(), auto: z.boolean().optional(),
  answers: z.record(z.string(), z.array(z.number().int().min(0).max(9)).max(10)),
});

// Final submission and SERVER-SIDE scoring. The answer key never leaves the server; the
// response contains outcomes per question but not the correct options.
export async function POST(req: Request) {
  const g = guard(req, 'attempt-submit', 20); if (g) return g;
  const auth = await requireRole(['STUDENT']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid submission.');
  const a = await verifyToken<AttemptClaims>('attempt', parsed.data.attemptToken);
  if (!a) return fail(403, 'ATTEMPT_INVALID', 'Attempt is invalid or has expired.');
  if (a.cid !== auth.session.userId) return fail(403, 'NOT_OWNER', 'This attempt belongs to a different candidate.');

  if (state.submissions.has(a.aid)) return fail(409, 'ALREADY_SUBMITTED', 'This attempt has already been submitted. The first submission stands.');
  const now = Date.now();
  const { late, autoExpired } = submissionTiming(now, a.deadline);
  // Time is capped at the server deadline whatever the browser clock claims.
  const submittedAt = Math.min(now, a.deadline);

  const { value } = await state.submissions.once(a.aid, async () => {
    const result = scoreAttempt({
      attemptId: a.aid, candidateId: a.cid, paper: a.paper, byId: BANK_BY_ID, answers: parsed.data.answers,
      startedAt: a.startedAt, submittedAt, negativeMarking: a.neg, categories: a.cats, autoSubmitted: !!parsed.data.auto || autoExpired, late,
    });
    const resultToken = await signToken('result', { aid: a.aid, cid: a.cid, scorePct: result.scorePct, submittedAt });
    return { ...result, resultToken };
  });
  state.activeAttempts.delete(a.sk ?? a.cid);
  return ok({ result: value });
}
