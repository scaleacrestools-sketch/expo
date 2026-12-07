// Razorpay verification helpers, following Razorpay's documented signature scheme:
//   checkout signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
//   webhook signature  = HMAC_SHA256(raw_request_body, webhook_secret)
// The demo checkout produces signatures with the same algorithm using a demo secret,
// so the verification path exercised in the preview is the production path.
import { hmacHex, safeEqual } from '@/lib/token';
import { DEMO_MODE } from '@/config/app';

export function razorpaySecrets() {
  const keySecret = process.env.RAZORPAY_KEY_SECRET || (DEMO_MODE ? 'demo_key_secret_simulated_only' : '');
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || (DEMO_MODE ? 'demo_webhook_secret_simulated_only' : '');
  return { keySecret, webhookSecret, live: !!process.env.RAZORPAY_KEY_SECRET };
}

export const checkoutSignature = (orderId: string, paymentId: string, keySecret: string) => hmacHex(keySecret, `${orderId}|${paymentId}`);

export async function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, keySecret: string) {
  if (!keySecret || !orderId || !paymentId || !signature) return false;
  return safeEqual(await checkoutSignature(orderId, paymentId, keySecret), signature);
}

export async function verifyWebhookSignature(rawBody: string, signature: string | null, webhookSecret: string) {
  if (!webhookSecret || !signature) return false;
  return safeEqual(await hmacHex(webhookSecret, rawBody), signature);
}

export interface OrderClaims { orderId: string; candidateId: string; amountPaise: number; currency: 'INR'; purpose: 'ASSESSMENT' | 'TRAINING'; createdAt: number; exp: number }

export type PaymentCheck = { ok: true } | { ok: false; code: 'BAD_SIGNATURE' | 'AMOUNT_MISMATCH' | 'NOT_OWNER' | 'NOT_CAPTURED' | 'ORDER_INVALID'; message: string };

/** All checks that must pass before assessment access is granted. */
export function validateCapturedPayment(order: OrderClaims | null, p: { signatureValid: boolean; amountPaise: number; status: string; sessionCandidateId: string }): PaymentCheck {
  if (!order) return { ok: false, code: 'ORDER_INVALID', message: 'Order is invalid or has expired.' };
  if (!p.signatureValid) return { ok: false, code: 'BAD_SIGNATURE', message: 'Payment signature verification failed.' };
  if (order.candidateId !== p.sessionCandidateId) return { ok: false, code: 'NOT_OWNER', message: 'This order belongs to a different candidate.' };
  if (p.status !== 'captured') return { ok: false, code: 'NOT_CAPTURED', message: 'Payment has not been captured.' };
  if (p.amountPaise !== order.amountPaise) return { ok: false, code: 'AMOUNT_MISMATCH', message: 'Paid amount does not match the order amount.' };
  return { ok: true };
}

/**
 * Idempotency guard. Production uses a UNIQUE constraint on webhook_events.event_id and
 * payments.gateway_payment_id inside a transaction; the demo uses this in-memory store.
 */
export class IdempotencyStore<T = unknown> {
  private seen = new Map<string, T>();
  constructor(private max = 5000) {}
  /** Runs `fn` once per key; later calls return the first result and report `duplicate: true`. */
  async once(key: string, fn: () => Promise<T> | T): Promise<{ duplicate: boolean; value: T }> {
    if (this.seen.has(key)) return { duplicate: true, value: this.seen.get(key)! };
    const value = await fn();
    if (this.seen.size >= this.max) this.seen.delete(this.seen.keys().next().value!);
    this.seen.set(key, value);
    return { duplicate: false, value };
  }
  has(key: string) { return this.seen.has(key); }
}
