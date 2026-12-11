import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { integrations, isDemoMode } from "@/lib/config";
import { getStore } from "@/server/store";
import { makeId, safeEqual } from "@/server/security";

/**
 * Razorpay webhook. A payment is only ever marked captured here, after the
 * signature over the raw body has been verified with RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  if (isDemoMode() || !integrations().razorpayWebhook) return NextResponse.json({ ok: false, error: "Webhook not configured." }, { status: 503 });
  const raw = await req.text();
  const expected = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!).update(raw).digest("hex");
  if (!safeEqual(expected, req.headers.get("x-razorpay-signature") ?? "")) return NextResponse.json({ ok: false, error: "Invalid signature." }, { status: 401 });

  const evt = JSON.parse(raw) as { event: string; payload?: { payment?: { entity?: { id: string; order_id: string; amount: number } } } };
  const p = evt.payload?.payment?.entity;
  if (evt.event !== "payment.captured" || !p) return NextResponse.json({ ok: true, ignored: true });

  const store = getStore();
  const payment = (await store.list("payments", { providerOrderId: p.order_id }))[0];
  if (!payment) return NextResponse.json({ ok: false, error: "Unknown order." }, { status: 404 });
  if (payment.status === "captured") return NextResponse.json({ ok: true, duplicate: true }); // idempotent
  await store.update("payments", payment.id, { status: "captured", providerPaymentId: p.id, receiptNumber: makeId("RCPT") });
  const booking = await store.get("bookings", payment.bookingId);
  if (booking) {
    const paidInr = booking.paidInr + Math.round(p.amount / 100);
    await store.update("bookings", booking.id, { paidInr, status: paidInr >= booking.totalInr ? "fully_paid" : "booking_amount_received" });
    for (const n of booking.stallNumbers) {
      const stall = (await store.list("stalls", { eventId: booking.eventId, number: n }))[0];
      if (stall) await store.update("stalls", stall.id, { status: paidInr >= booking.totalInr ? "fully-paid" : "booking-amount-received", bookingId: booking.id, reservedUntil: undefined });
    }
  }
  await store.insert("auditLogs", { id: makeId("AUD"), createdAt: new Date().toISOString(), actor: "razorpay_webhook", action: "payment.captured", entity: "payments", entityId: payment.id });
  return NextResponse.json({ ok: true });
}
