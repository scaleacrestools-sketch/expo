import { z } from 'zod';
import { fail, guard, ok, readJson, requireRole } from '@/lib/server/api';
import { verifyToken } from '@/lib/token';
import type { AttemptClaims } from '@/lib/server/attempt';

const body = z.object({
  attemptToken: z.string(),
  events: z.array(z.object({ type: z.string().regex(/^[A-Z_]{3,40}$/), at: z.number(), detail: z.string().max(300).optional() })).min(1).max(50),
});

// Receives browser security events. They are untrusted input: the server stamps its own
// receive time and binds them to the verified attempt. Production persists to proctoring_events.
export async function POST(req: Request) {
  const g = guard(req, 'proctoring', 240); if (g) return g;
  const auth = await requireRole(['STUDENT']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid event batch.');
  const a = await verifyToken<AttemptClaims>('attempt', parsed.data.attemptToken);
  if (!a || a.cid !== auth.session.userId) return fail(403, 'ATTEMPT_INVALID', 'Attempt is invalid.');
  const receivedAt = Date.now();
  return ok({ accepted: parsed.data.events.length, attemptId: a.aid, receivedAt, persisted: 'browser-demo' });
}
