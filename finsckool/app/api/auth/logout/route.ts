import { cookies } from 'next/headers';
import { guard, ok } from '@/lib/server/api';
import { SESSION_COOKIE } from '@/lib/session';
export async function POST(req: Request) {
  const g = guard(req, 'logout'); if (g) return g;
  (await cookies()).delete(SESSION_COOKIE);
  return ok({ ok: true });
}
