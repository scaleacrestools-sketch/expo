import { cookies } from 'next/headers';
import { fail, guard, ok, productionAdapterMissing, readJson } from '@/lib/server/api';
import { normalizeIndianPhone, registrationSchema } from '@/features/students/validation';
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';
import { DEMO_MODE } from '@/config/app';

export async function POST(req: Request) {
  const g = guard(req, 'register', 10); if (g) return g;
  const parsed = registrationSchema.safeParse(await readJson(req));
  if (!parsed.success) {
    return fail(422, 'VALIDATION_FAILED', 'Please correct the highlighted fields.', { issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) });
  }
  if (!DEMO_MODE) return productionAdapterMissing('Student registration (PostgreSQL)');
  const d = new Date();
  const candidateId = `FSK-${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}-${Math.floor(10000 + Math.random() * 90000)}`;
  const { personal } = parsed.data;
  const token = await createSessionToken({ role: 'STUDENT', userId: candidateId, name: personal.name, email: personal.email });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  return ok({ candidateId, phone: normalizeIndianPhone(personal.phone), registeredAt: d.toISOString(), simulated: true }, 201);
}
