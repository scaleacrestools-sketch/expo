import { z } from 'zod';
import { fail, guard, ok, readJson, requireRole } from '@/lib/server/api';
import { signToken } from '@/lib/token';
import { DEMO_MODE } from '@/config/app';
import type { OrderClaims } from '@/features/payments/razorpay';

const body = z.object({ purpose: z.enum(['ASSESSMENT', 'TRAINING']).default('ASSESSMENT'), demoFeePaise: z.number().int().min(100).max(50_000_00).optional() });

// Creates the order on the server. The amount is decided here, never by the browser.
// Production: call Razorpay Orders API with RAZORPAY_KEY_SECRET and persist to `orders`.
export async function POST(req: Request) {
  const g = guard(req, 'order', 15); if (g) return g;
  const auth = await requireRole(['STUDENT']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse((await readJson(req)) ?? {});
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid order request.');
  const envFee = Number(process.env.ASSESSMENT_FEE_PAISE || 5900);
  // The admin-configured fee lives in the demo store, so the preview accepts it as an override. Disabled in production.
  const amountPaise = DEMO_MODE && parsed.data.demoFeePaise ? parsed.data.demoFeePaise : envFee;
  const claims: OrderClaims = {
    orderId: `order_DEMO${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    candidateId: auth.session.userId, amountPaise, currency: 'INR', purpose: parsed.data.purpose, createdAt: Date.now(), exp: Date.now() + 30 * 60 * 1000,
  };
  return ok({ order: { id: claims.orderId, amountPaise, currency: 'INR', purpose: claims.purpose }, orderToken: await signToken('order', claims), simulated: DEMO_MODE }, 201);
}
