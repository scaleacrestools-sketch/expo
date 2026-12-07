import { z } from 'zod';
import { cookies } from 'next/headers';
import { fail, guard, ok, productionAdapterMissing, readJson } from '@/lib/server/api';
import { checkOtp } from '@/lib/server/otp';
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';
import { DEMO_MODE } from '@/config/app';

const body = z.object({ email: z.string().email(), otp: z.string().regex(/^\d{6}$/), candidateId: z.string().regex(/^FSK-[A-Z0-9-]{4,20}$/), name: z.string().min(1).max(80) });

export async function POST(req: Request) {
  const g = guard(req, 'otp-verify', 8); if (g) return g;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Enter the 6-digit code.');
  // In production the candidate is looked up by email in PostgreSQL; the browser never supplies the candidate ID.
  if (!DEMO_MODE) return productionAdapterMissing('Candidate lookup');
  const { email, otp, candidateId, name } = parsed.data;
  if (!(await checkOtp(email, otp))) return fail(401, 'INVALID_OTP', 'The code is incorrect or has expired.');
  const token = await createSessionToken({ role: 'STUDENT', userId: candidateId, name, email });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  return ok({ redirect: '/student/dashboard' });
}
