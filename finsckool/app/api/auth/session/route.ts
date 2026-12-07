import { getSession, ok } from '@/lib/server/api';
import { DEMO_MODE } from '@/config/app';
export const dynamic = 'force-dynamic';
export async function GET() {
  const s = await getSession();
  return ok({ session: s ? { role: s.role, userId: s.userId, name: s.name, email: s.email, exp: s.exp } : null, demoMode: DEMO_MODE });
}
