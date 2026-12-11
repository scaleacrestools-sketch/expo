import "server-only";
import { getStore } from "./store";
import { events } from "@/data/events";

/** Aggregates for the dashboard. `eventId` undefined = all editions. */
export async function dashboardMetrics(eventId?: string) {
  const s = getStore();
  const f = eventId ? { eventId } : undefined;
  const [regs, leads, sponsors, stalls, bookings, payments, cityInterest] = await Promise.all([
    s.list("parentRegistrations", f), s.list("exhibitorLeads", f), s.list("sponsorEnquiries"), s.list("stalls", f), s.list("bookings", f), s.list("payments", f), s.list("cityInterest"),
  ]);
  const active = bookings.filter((b) => b.status !== "cancelled");
  const captured = payments.filter((p) => p.status === "captured");
  const bySource: Record<string, { registrations: number; exhibitorLeads: number }> = {};
  const src = (a?: Record<string, string>) => a?.utm_source || (a?.gclid ? "google_ads" : a?.fbclid ? "meta_ads" : "direct / unknown");
  for (const r of regs) (bySource[src(r.attribution)] ??= { registrations: 0, exhibitorLeads: 0 }).registrations++;
  for (const l of leads) (bySource[src(l.attribution)] ??= { registrations: 0, exhibitorLeads: 0 }).exhibitorLeads++;
  const byCity: Record<string, number> = {};
  for (const r of regs) byCity[r.citySlug] = (byCity[r.citySlug] ?? 0) + 1;
  const sold = (st: string) => ["booking-amount-received", "fully-paid", "booked"].includes(st);
  return {
    registrations: regs.length,
    checkIns: regs.filter((r) => r.checkedInAt).length,
    byCity,
    exhibitorEnquiries: leads.length,
    confirmedBookings: active.filter((b) => b.status !== "booking_amount_pending").length,
    stallsTotal: stalls.length || events.filter((e) => !eventId || e.id === eventId).reduce((n, e) => n + e.totalStalls, 0),
    stallsAvailable: stalls.filter((x) => x.status === "available").length,
    stallsBooked: stalls.filter((x) => sold(x.status)).length,
    stallsHeld: stalls.filter((x) => ["temporarily-reserved", "blocked", "sponsor-reserved"].includes(x.status)).length,
    bookingValue: active.reduce((n, b) => n + b.totalInr, 0),
    collected: captured.reduce((n, p) => n + p.amountInr, 0),
    outstanding: active.reduce((n, b) => n + Math.max(0, b.totalInr - b.paidInr), 0),
    sponsorEnquiries: sponsors.length,
    sponsorsConfirmed: sponsors.filter((x) => x.stage === "Confirmed").length,
    cityInterest: cityInterest.length,
    bySource,
  };
}
