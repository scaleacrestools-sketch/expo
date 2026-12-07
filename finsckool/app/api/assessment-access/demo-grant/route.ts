import { z } from 'zod';
import { demoOnly, fail, guard, ok, readJson, requireRole } from '@/lib/server/api';
import { signToken } from '@/lib/token';

// PREVIEW ONLY. Seeded sample candidates were "paid" inside the browser's demo data, so they
// have no server-signed grant. This issues one for the signed-in sample candidate, bounded to
// the seeded window. Returns 404 outside demo mode.
const body = z.object({ start: z.string().datetime(), expiry: z.string().datetime() });
export async function POST(req: Request) {
  const off = demoOnly(); if (off) return off;
  const g = guard(req, 'demo-grant', 20); if (g) return g;
  const auth = await requireRole(['STUDENT']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid request.');
  const start = Date.parse(parsed.data.start), expiry = Date.parse(parsed.data.expiry);
  if (start > Date.now() + 60_000 || expiry - start > 8 * 24 * 3600 * 1000 || expiry <= start) return fail(400, 'INVALID_WINDOW', 'Invalid access window.');
  const token = await signToken('access', { cid: auth.session.userId, start, expiry, nonce: `seed_${auth.session.userId}_${start}`, exp: expiry + 7 * 24 * 3600 * 1000 });
  return ok({ token, start: parsed.data.start, expiry: parsed.data.expiry, simulated: true });
}
