import { describe, expect, it } from 'vitest';
import { IdempotencyStore, checkoutSignature, validateCapturedPayment, verifyCheckoutSignature, verifyWebhookSignature, type OrderClaims } from '@/features/payments/razorpay';
import { hmacHex, signToken, verifyToken } from '@/lib/token';

const order: OrderClaims = { orderId: 'order_1', candidateId: 'FSK-1', amountPaise: 5900, currency: 'INR', purpose: 'ASSESSMENT', createdAt: 0, exp: Date.now() + 60_000 };
const good = { signatureValid: true, amountPaise: 5900, status: 'captured', sessionCandidateId: 'FSK-1' };

describe('Razorpay signature verification', () => {
  it('accepts a correct checkout signature and rejects tampering', async () => {
    const sig = await checkoutSignature('order_1', 'pay_1', 'secret');
    expect(await verifyCheckoutSignature('order_1', 'pay_1', sig, 'secret')).toBe(true);
    expect(await verifyCheckoutSignature('order_1', 'pay_2', sig, 'secret')).toBe(false);
    expect(await verifyCheckoutSignature('order_1', 'pay_1', sig, 'other-secret')).toBe(false);
    expect(await verifyCheckoutSignature('order_1', 'pay_1', '', 'secret')).toBe(false);
  });
  it('verifies webhooks over the raw body', async () => {
    const body = JSON.stringify({ event: 'payment.captured', id: 'evt_1' });
    const sig = await hmacHex('whsec', body);
    expect(await verifyWebhookSignature(body, sig, 'whsec')).toBe(true);
    expect(await verifyWebhookSignature(body + ' ', sig, 'whsec')).toBe(false);
    expect(await verifyWebhookSignature(body, null, 'whsec')).toBe(false);
  });
});

describe('payment validation before access is granted', () => {
  it('passes only when everything matches', () => { expect(validateCapturedPayment(order, good)).toEqual({ ok: true }); });
  it('rejects a frontend callback with a bad signature', () => { expect(validateCapturedPayment(order, { ...good, signatureValid: false })).toMatchObject({ ok: false, code: 'BAD_SIGNATURE' }); });
  it('rejects an amount mismatch', () => { expect(validateCapturedPayment(order, { ...good, amountPaise: 100 })).toMatchObject({ ok: false, code: 'AMOUNT_MISMATCH' }); });
  it('rejects another candidate using the order', () => { expect(validateCapturedPayment(order, { ...good, sessionCandidateId: 'FSK-2' })).toMatchObject({ ok: false, code: 'NOT_OWNER' }); });
  it('rejects pending or failed payments', () => {
    expect(validateCapturedPayment(order, { ...good, status: 'authorized' })).toMatchObject({ ok: false, code: 'NOT_CAPTURED' });
    expect(validateCapturedPayment(order, { ...good, status: 'failed' })).toMatchObject({ ok: false, code: 'NOT_CAPTURED' });
  });
  it('rejects a missing or expired order', () => { expect(validateCapturedPayment(null, good)).toMatchObject({ ok: false, code: 'ORDER_INVALID' }); });
});

describe('idempotency', () => {
  it('processes a duplicate webhook or payment once', async () => {
    const store = new IdempotencyStore<number>(); let runs = 0;
    const a = await store.once('evt_1', () => ++runs), b = await store.once('evt_1', () => ++runs), c = await store.once('evt_2', () => ++runs);
    expect([a.duplicate, b.duplicate, c.duplicate]).toEqual([false, true, false]);
    expect(b.value).toBe(a.value); expect(runs).toBe(2);
  });
});

describe('signed tokens', () => {
  it('round-trips and is scoped to its purpose', async () => {
    const t = await signToken('access', { cid: 'FSK-1', exp: Date.now() + 10_000 });
    expect(await verifyToken<{ cid: string }>('access', t)).toMatchObject({ cid: 'FSK-1' });
    expect(await verifyToken('attempt', t)).toBeNull();
  });
  it('rejects tampered payloads, expired tokens and garbage', async () => {
    const t = await signToken('order', { amountPaise: 5900, exp: Date.now() + 10_000 });
    const [body, sig] = t.split('.');
    const forged = Buffer.from(JSON.stringify({ amountPaise: 1, exp: Date.now() + 10_000 })).toString('base64url');
    expect(await verifyToken('order', `${forged}.${sig}`)).toBeNull();
    expect(await verifyToken('order', `${body}.AAAA`)).toBeNull();
    expect(await verifyToken('order', await signToken('order', { exp: Date.now() - 1 }))).toBeNull();
    expect(await verifyToken('order', 'not-a-token')).toBeNull();
    expect(await verifyToken('order', undefined)).toBeNull();
  });
});
