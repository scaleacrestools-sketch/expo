import 'server-only';
import { notConfigured, statusOf } from './errors';

// Replaces: app/api/payments/simulate (removed in production) and the signed "gateway record"
// accepted by app/api/payments/verify. Signature verification itself is already implemented
// in features/payments/razorpay.ts and is used unchanged.

export const RAZORPAY_ENV = ['NEXT_PUBLIC_RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'] as const;

export interface GatewayOrder { id: string; amountPaise: number; currency: 'INR'; receipt: string; status: 'created' | 'attempted' | 'paid' }
export interface GatewayPayment {
  id: string; orderId: string; amountPaise: number; currency: 'INR';
  status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
  method?: string; capturedAt?: Date; errorCode?: string; errorDescription?: string;
}
export interface GatewayRefund { id: string; paymentId: string; amountPaise: number; status: 'pending' | 'processed' | 'failed' }

export interface PaymentGateway {
  /** POST https://api.razorpay.com/v1/orders (Basic auth: key id + key secret). The amount comes from the database, never from the browser. */
  createOrder(input: { amountPaise: number; receipt: string; notes: Record<string, string>; idempotencyKey: string }): Promise<GatewayOrder>;
  /** GET https://api.razorpay.com/v1/payments/:id. The server-to-server source of truth for status, amount and capture time. */
  fetchPayment(paymentId: string): Promise<GatewayPayment>;
  /** POST https://api.razorpay.com/v1/payments/:id/refund */
  refund(input: { paymentId: string; amountPaise: number; reason: string; idempotencyKey: string }): Promise<GatewayRefund>;
}

export const razorpayGateway: PaymentGateway = {
  async createOrder() { return notConfigured('Razorpay payment gateway', RAZORPAY_ENV); },
  async fetchPayment() { return notConfigured('Razorpay payment gateway', RAZORPAY_ENV); },
  async refund() { return notConfigured('Razorpay payment gateway', RAZORPAY_ENV); },
};
export const razorpayStatus = () => statusOf('Razorpay payment gateway', RAZORPAY_ENV);
