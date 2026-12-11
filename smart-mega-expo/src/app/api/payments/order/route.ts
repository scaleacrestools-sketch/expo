import { NextResponse } from "next/server";
import { z } from "zod";
import { integrations, isDemoMode } from "@/lib/config";
import { fail } from "@/server/api";
import { getSession, can } from "@/server/auth";
import { getStore } from "@/server/store";
import { makeId } from "@/server/security";

const schema = z.object({ bookingId: z.string().min(1), amountInr: z.number().int().positive().max(500000), stallNumber: z.number().int().positive().optional() });

/**
 * Creates a Razorpay order for a booking amount or balance.
 * Staff-initiated (payment links are raised from the admin booking screen), so the
 * amount is always derived from a booking the organiser has reviewed.
 * Returns 503 unless Razorpay keys are configured — there is no simulated success path.
 */
export async function POST(req: Request) {
  const user = await getSession();
  if (!can(user, "payments") && !can(user, "bookings")) return fail("Not authorised.", 401);
  if (isDemoMode() || !integrations().razorpay) return fail("Online payments are not configured in this environment. No order was created.", 503);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Invalid payment request.", 422);
  const store = getStore();
  const booking = await store.get("bookings", parsed.data.bookingId);
  if (!booking) return fail("Booking not found.", 404);
  if (parsed.data.amountInr > booking.totalInr - booking.paidInr) return fail("Amount exceeds the outstanding balance.", 409);
  // Hold the stall before taking money so two schools cannot pay for the same position.
  if (parsed.data.stallNumber) {
    const held = await store.reserveStall(booking.eventId, parsed.data.stallNumber, { status: "temporarily-reserved", bookingId: booking.id, reservedUntil: new Date(Date.now() + 30 * 60_000).toISOString() });
    if (!held) return fail("That stall is no longer available.", 409);
  }
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: parsed.data.amountInr * 100, currency: "INR", receipt: booking.id, notes: { bookingId: booking.id, eventId: booking.eventId } }),
  });
  if (!res.ok) return fail("The payment provider rejected the order.", 502);
  const order = (await res.json()) as { id: string };
  const payment = await store.insert("payments", { id: makeId("PAY"), createdAt: new Date().toISOString(), eventId: booking.eventId, bookingId: booking.id, amountInr: parsed.data.amountInr, method: "razorpay", providerOrderId: order.id, status: "created" });
  return NextResponse.json({ ok: true, orderId: order.id, paymentId: payment.id, keyId: process.env.RAZORPAY_KEY_ID });
}
