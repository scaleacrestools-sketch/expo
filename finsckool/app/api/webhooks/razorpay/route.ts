import { fail, ok, rateLimit } from '@/lib/server/api';
import { razorpaySecrets, verifyWebhookSignature } from '@/features/payments/razorpay';
import { state } from '@/lib/server/state';

// Razorpay webhook receiver. The signature is computed over the RAW body, so the body is
// read as text before parsing. Processing is idempotent on the event id.
// Production: inside one transaction, insert webhook_events(event_id UNIQUE), mark the
// payment captured, create assessment_access and enqueue the confirmation notifications.
export async function POST(req: Request) {
  const rl = rateLimit(req, 'webhook', 120); if (rl) return rl;
  const raw = await req.text();
  const { webhookSecret } = razorpaySecrets();
  if (!webhookSecret) return fail(503, 'ADAPTER_NOT_CONFIGURED', 'Webhook secret is not configured.');
  if (!(await verifyWebhookSignature(raw, req.headers.get('x-razorpay-signature'), webhookSecret))) return fail(401, 'BAD_SIGNATURE', 'Webhook signature verification failed.');

  let event: any;
  try { event = JSON.parse(raw); } catch { return fail(400, 'INVALID_REQUEST', 'Malformed webhook payload.'); }
  const eventId = req.headers.get('x-razorpay-event-id') || event?.id;
  if (!eventId || typeof event?.event !== 'string') return fail(400, 'INVALID_REQUEST', 'Missing event id or type.');

  const { duplicate, value } = await state.webhooks.once(String(eventId), () => {
    const entity = event?.payload?.payment?.entity;
    if (event.event === 'payment.captured' && entity) return { handled: true, action: 'ACCESS_GRANT_QUEUED', paymentId: entity.id, orderId: entity.order_id, amountPaise: entity.amount };
    if (event.event === 'payment.failed' && entity) return { handled: true, action: 'PAYMENT_MARKED_FAILED', paymentId: entity.id };
    if (event.event === 'refund.processed') return { handled: true, action: 'REFUND_RECORDED' };
    return { handled: false, action: 'IGNORED' };
  });
  return ok({ received: true, duplicate, ...value });
}
