import { z } from 'zod';
import { fail, guard, ok, readJson, requireRole } from '@/lib/server/api';
import { verifyToken } from '@/lib/token';
import type { AttemptClaims } from '@/lib/server/attempt';
import { state } from '@/lib/server/state';

const body = z.object({ attemptToken: z.string(), answers: z.record(z.string(), z.array(z.number().int().min(0).max(9)).max(10)) });

// Auto-save acknowledgement. The server validates ownership and the deadline and returns its
// clock. Production persists to student_answers; the preview keeps answers in the browser and
// says so in the UI.
export async function POST(req: Request) {
  const g = guard(req, 'attempt-save', 240); if (g) return g;
  const auth = await requireRole(['STUDENT']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid save request.');
  const a = await verifyToken<AttemptClaims>('attempt', parsed.data.attemptToken);
  if (!a) return fail(403, 'ATTEMPT_INVALID', 'Attempt is invalid or has expired.');
  if (a.cid !== auth.session.userId) return fail(403, 'NOT_OWNER', 'This attempt belongs to a different candidate.');
  if (state.submissions.has(a.aid)) return fail(409, 'ALREADY_SUBMITTED', 'This attempt has already been submitted.');
  const now = Date.now();
  if (now > a.deadline) return fail(410, 'TIME_EXPIRED', 'The examination time has ended.', { serverNow: now });
  return ok({ savedAt: new Date(now).toISOString(), serverNow: now, remainingMs: a.deadline - now, persisted: 'browser-demo' });
}
