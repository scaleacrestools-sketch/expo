import { z } from 'zod';
import { fail, guard, ok, productionAdapterMissing, readJson, requireRole } from '@/lib/server/api';
import { signToken, verifyToken } from '@/lib/token';
import { DEMO_MODE } from '@/config/app';
import { razorpaySecrets, validateCapturedPayment, verifyCheckoutSignature, type OrderClaims } from '@/features/payments/razorpay';
import { accessWindow } from '@/features/assessments/access';
import { state } from '@/lib/server/state';

const body = z.object({
  orderToken: z.string(), razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string(),
  gatewayRecord: z.string().optional(), demoAccessHours: z.number().min(1).max(168).optional(),
});
interface GatewayRecord { paymentId: string; orderId: string; amountPaise: number; status: string; method: string; capturedAt: number }

/** Server-to-server lookup of a payment. Used only when live Razorpay keys are configured. Not exercised in the preview. */
async function fetchGatewayPayment(paymentId: string, keySecret: string): Promise<GatewayRecord | null> {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  if (!keyId || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) return null;
  try {
    const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, { headers: { Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` }, cache: 'no-store' });
    if (!res.ok) return null;
    const j = await res.json();
    return { paymentId: j.id, orderId: j.order_id, amountPaise: j.amount, status: j.status, method: j.method ?? 'unknown', capturedAt: (j.created_at ?? Math.floor(Date.now() / 1000)) * 1000 };
  } catch { return null; }
}

// Trusted verification. Assessment access is granted here (or by the webhook), never by the
// browser's success callback. Checks: signature, order ownership, capture status, amount.
export async function POST(req: Request) {
  const g = guard(req, 'verify-pay', 20); if (g) return g;
  const auth = await requireRole(['STUDENT']); if ('error' in auth) return auth.error;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid verification request.');
  const p = parsed.data;
  const { keySecret, live } = razorpaySecrets();
  if (!DEMO_MODE && !live) return productionAdapterMissing('Razorpay');

  const order = await verifyToken<OrderClaims>('order', p.orderToken);
  if (order && order.orderId !== p.razorpay_order_id) return fail(400, 'ORDER_INVALID', 'Order mismatch.');
  const signatureValid = await verifyCheckoutSignature(p.razorpay_order_id, p.razorpay_payment_id, p.razorpay_signature, keySecret);
  // With live keys the payment is fetched from Razorpay server to server; nothing the browser sent is trusted.
  // Without live keys (preview) the server-signed record issued by the simulator stands in for the gateway.
  const record = live ? await fetchGatewayPayment(p.razorpay_payment_id, keySecret) : await verifyToken<GatewayRecord>('gateway', p.gatewayRecord);
  const recordOk = !!record && record.paymentId === p.razorpay_payment_id && record.orderId === p.razorpay_order_id;

  const check = validateCapturedPayment(order, {
    signatureValid, amountPaise: recordOk ? record!.amountPaise : -1, status: recordOk ? record!.status : 'unknown', sessionCandidateId: auth.session.userId,
  });
  if (!check.ok) return fail(check.code === 'NOT_OWNER' ? 403 : 400, check.code, check.message);

  // Idempotent: verifying the same captured payment twice returns the same grant and never a second one.
  const { duplicate, value } = await state.payments.once(record!.paymentId, async () => {
    const hours = DEMO_MODE && p.demoAccessHours ? p.demoAccessHours : 24;
    const w = accessWindow(record!.capturedAt, hours);
    const accessToken = await signToken('access', { cid: order!.candidateId, start: w.start, expiry: w.expiry, nonce: record!.paymentId, exp: w.expiry + 7 * 24 * 3600 * 1000 });
    return {
      payment: { id: record!.paymentId, orderId: order!.orderId, amountPaise: order!.amountPaise, method: live ? record!.method : 'Simulated UPI', capturedAt: new Date(record!.capturedAt).toISOString() },
      access: { token: accessToken, start: new Date(w.start).toISOString(), expiry: new Date(w.expiry).toISOString() },
    };
  });
  return ok({ status: 'VERIFIED', duplicate, simulated: !live, ...value });
}
