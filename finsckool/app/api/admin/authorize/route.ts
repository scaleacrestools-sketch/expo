import { z } from 'zod';
import { fail, guard, ok, readJson, requirePermission } from '@/lib/server/api';
import { PERM_ACTIONS, PERM_MODULES } from '@/types';

const body = z.object({ module: z.enum(PERM_MODULES), action: z.enum(PERM_ACTIONS) });

// Server-side permission check used before privileged changes (employee management, refunds, pricing,
// integrations, settings). The decision is taken from the signed session, never from the request body.
// In production the mutation itself runs behind the same check; in the preview the record lives in the browser.
export async function POST(req: Request) {
  const g = guard(req, 'authorize', 120); if (g) return g;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Unknown module or action.');
  const auth = await requirePermission(parsed.data.module, parsed.data.action); if ('error' in auth) return auth.error;
  return ok({ allowed: true, role: auth.session.role });
}
