import { z } from 'zod';
import { fail, guard, ok, readJson, requireRole } from '@/lib/server/api';
import { signToken, verifyToken } from '@/lib/token';
import { DEMO_MODE } from '@/config/app';
import { SEED_BANK } from '@/features/questions/seed-bank';
import { generatePaper, toExamQuestions } from '@/features/assessments/engine';
import { attemptDeadline, canStartAttempt } from '@/features/assessments/access';
import { BANK_BY_ID, demoConfigSchema, resolveConfig, type AttemptClaims } from '@/lib/server/attempt';
import { state } from '@/lib/server/state';
import { hashStr } from '@/lib/utils';

const body = z.object({ accessToken: z.string(), audience: z.enum(['FRESHER', 'PROFESSIONAL']), demoConfig: demoConfigSchema.optional() });
interface AccessClaims { cid: string; start: number; expiry: number; nonce: string }

// Starts an attempt. Everything is decided on the server: access window, single active
// session, single use of the access grant, question selection, option order and the deadline.
export async function POST(req: Request) {
  const g = guard(req, 'attempt-start', 20); if (g) return g;
  const auth = await requireRole(['STUDENT']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid start request.');
  const cid = auth.session.userId;

  const access = await verifyToken<AccessClaims>('access', parsed.data.accessToken);
  if (!access) return fail(403, 'ACCESS_INVALID', 'Assessment access is invalid. Access is granted only after verified payment.');
  if (access.cid !== cid) return fail(403, 'NOT_OWNER', 'This assessment access belongs to a different candidate.');

  const now = Date.now();
  // One active session per candidate. Shared preview sample accounts (seed_ grants) are scoped to the
  // browser's own seeded grant so several visitors can try the same demo candidate at once.
  const sk = access.nonce.startsWith('seed_') ? `${cid}:${access.nonce}` : cid;
  const active = state.activeAttempts.get(sk);
  const hasActive = !!active && now < active.deadline && !state.submissions.has(active.aid);
  const cfg = resolveConfig(parsed.data.audience, DEMO_MODE ? parsed.data.demoConfig : undefined);
  const decision = canStartAttempt({ paid: true, start: access.start, expiry: access.expiry, attemptsUsed: state.usedGrants.has(access.nonce) ? cfg.maxAttempts : 0, maxAttempts: cfg.maxAttempts, hasActiveAttempt: hasActive }, now);
  if (!decision.ok) return fail(decision.code === 'EXPIRED' ? 410 : 409, decision.code, decision.message, hasActive ? { attemptId: active!.aid } : undefined);

  const aid = `ATT-${now.toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  // Reserve synchronously before any await so two simultaneous starts cannot both pass (in-process).
  state.usedGrants.set(access.nonce, aid);
  const deadline = attemptDeadline(now, cfg.durationMinutes);
  state.activeAttempts.set(sk, { aid, deadline });

  let paper;
  try { paper = generatePaper(SEED_BANK, cfg.blueprint, hashStr(`${aid}:${cid}:${Math.random()}`)); }
  catch (e: any) { state.usedGrants.delete(access.nonce); state.activeAttempts.delete(sk); return fail(422, 'BLUEPRINT_UNSATISFIABLE', e.message); }

  const claims: AttemptClaims = { aid, cid, sk, paper, startedAt: now, deadline, neg: cfg.negativeMarking, cats: cfg.categories, exp: deadline + 6 * 3600 * 1000 };
  return ok({
    attemptId: aid, attemptToken: await signToken('attempt', claims),
    startedAt: new Date(now).toISOString(), deadline: new Date(deadline).toISOString(), serverNow: now,
    durationMinutes: cfg.durationMinutes,
    questions: toExamQuestions(paper, BANK_BY_ID),      // no answers, explanations, difficulty or topics
  }, 201);
}
