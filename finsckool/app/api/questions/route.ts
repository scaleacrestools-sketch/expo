import { ok, requireRole } from '@/lib/server/api';
import { SEED_BANK } from '@/features/questions/seed-bank';
export const dynamic = 'force-dynamic';
// Full question bank including answer keys. Restricted to roles that manage content.
export async function GET() {
  const auth = await requireRole(['SUPER_ADMIN', 'ADMIN', 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER']); if ('error' in auth) return auth.error;
  return ok({ questions: SEED_BANK });
}
