import { z } from 'zod';
import { fail, guard, ok, productionAdapterMissing, readJson, requireRole } from '@/lib/server/api';
import { signToken } from '@/lib/token';
import { DEMO_MODE } from '@/config/app';

// Controlled extension or reassessment. Only admins and assessment managers may call this and a
// reason is mandatory; the caller writes the reason to the audit log.
const body = z.object({
  candidateId: z.string().regex(/^FSK-[A-Z0-9-]{4,20}$/), kind: z.enum(['EXTENSION', 'REASSESSMENT']),
  hours: z.number().min(1).max(168), reason: z.string().trim().min(10).max(500), currentStart: z.string().datetime().optional(),
});
export async function POST(req: Request) {
  const g = guard(req, 'extend', 20); if (g) return g;
  const auth = await requireRole(['SUPER_ADMIN', 'ADMIN', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(422, 'VALIDATION_FAILED', 'A reason of at least 10 characters and 1–168 hours are required.');
  if (!DEMO_MODE) return productionAdapterMissing('Assessment access store (PostgreSQL)');
  const { candidateId, kind, hours, reason, currentStart } = parsed.data;
  const now = Date.now();
  const start = kind === 'EXTENSION' && currentStart ? Date.parse(currentStart) : now;
  const expiry = now + hours * 3600 * 1000;
  const token = await signToken('access', { cid: candidateId, start, expiry, nonce: `${kind}_${candidateId}_${now}`, exp: expiry + 7 * 24 * 3600 * 1000 });
  return ok({ token, start: new Date(start).toISOString(), expiry: new Date(expiry).toISOString(), kind, hours, reason, grantedBy: auth.session.name, grantedAt: new Date(now).toISOString() });
}
