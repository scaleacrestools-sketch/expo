import { z } from 'zod';
import { demoOnly, fail, guard, ok, readJson, requireRole } from '@/lib/server/api';
import { signToken, verifyToken } from '@/lib/token';
import { checkoutSignature, razorpaySecrets, type OrderClaims } from '@/features/payments/razorpay';

// PREVIEW ONLY: stands in for Razorpay Checkout + Razorpay's Payments API. No money moves.
// It returns the same three fields the real checkout handler returns, signed with the same
// HMAC scheme, plus a signed "gateway record" representing what the server would fetch
// from Razorpay server-to-server.
const body = z.object({ orderToken: z.string(), outcome: z.enum(['success', 'failure', 'pending']) });

export async function POST(req: Request) {
  const off = demoOnly(); if (off) return off;
  const g = guard(req, 'simulate-pay', 15); if (g) return g;
  const auth = await requireRole(['STUDENT']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid request.');
  const order = await verifyToken<OrderClaims>('order', parsed.data.orderToken);
  if (!order) return fail(400, 'ORDER_INVALID', 'Order is invalid or has expired. Please retry the payment.');
  if (order.candidateId !== auth.session.userId) return fail(403, 'NOT_OWNER', 'This order belongs to a different candidate.');

  const paymentId = `pay_DEMO${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  if (parsed.data.outcome === 'failure') return ok({ status: 'failed', razorpay_order_id: order.orderId, razorpay_payment_id: paymentId, error: { code: 'BAD_REQUEST_ERROR', description: 'Payment was declined by the bank (simulated).' } });
  if (parsed.data.outcome === 'pending') return ok({ status: 'pending', razorpay_order_id: order.orderId, razorpay_payment_id: paymentId, description: 'Payment is pending confirmation from the bank (simulated). Access is granted only after capture.' });

  const capturedAt = Date.now();
  return ok({
    status: 'captured', razorpay_order_id: order.orderId, razorpay_payment_id: paymentId,
    razorpay_signature: await checkoutSignature(order.orderId, paymentId, razorpaySecrets().keySecret),
    gatewayRecord: await signToken('gateway', { paymentId, orderId: order.orderId, amountPaise: order.amountPaise, status: 'captured', method: 'upi', capturedAt, exp: capturedAt + 60 * 60 * 1000 }),
  });
}
