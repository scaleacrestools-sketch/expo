import type { CollectionName, Collections } from "./models";
import { stallLayouts } from "@/data/events";

/**
 * DEMONSTRATION DATA ONLY.
 * Every record is flagged isDemo and uses obviously fictional names ("Demo …") and
 * reserved-for-fiction phone numbers. It exists so the admin interface can be reviewed
 * on the preview site. It is never loaded when a production database is configured.
 */
const now = "2026-12-01T10:00:00.000Z";
const E = "evt_agra_2027";
const demo = { createdAt: now, isDemo: true } as const;

export const demoSeed: { [K in CollectionName]: Collections[K][] } = {
  users: [],
  parentRegistrations: [
    { ...demo, id: "DEMO-REG-0001", eventId: E, citySlug: "agra", name: "Demo Parent One", mobile: "9000000001", locality: "Demo Locality", classSought: "Class 1–5", schoolType: "Day school", preferredDay: "Day 1 – Saturday", consent: { event: true, shareWithExhibitors: true, marketing: false, recordedAt: now }, attribution: { utm_source: "demo_facebook" }, checkedInAt: undefined },
    { ...demo, id: "DEMO-REG-0002", eventId: E, citySlug: "agra", name: "Demo Parent Two", mobile: "9000000002", locality: "Demo Locality", classSought: "Play Group / Nursery", schoolType: "Play school / Preschool", preferredDay: "Day 2 – Sunday", consent: { event: true, shareWithExhibitors: false, marketing: true, recordedAt: now }, attribution: { utm_source: "demo_google" } },
    { ...demo, id: "DEMO-REG-0003", eventId: E, citySlug: "agra", name: "Demo Parent Three", mobile: "9000000003", locality: "Demo Locality", classSought: "Class 9–10", schoolType: "Boarding school", preferredDay: "Either day", consent: { event: true, shareWithExhibitors: true, marketing: true, recordedAt: now }, attribution: { utm_source: "demo_facebook" } },
  ],
  consentRecords: [],
  qrPasses: [],
  checkIns: [],
  exhibitorLeads: [
    { ...demo, id: "DEMO-EXH-0001", eventId: E, preferredCity: "Agra", name: "Demo Contact A", institution: "Demo School A (fictional)", designation: "Principal", mobile: "9000000011", email: "a@example.invalid", institutionType: "Day school", city: "Agra", stallPackage: "corner", stallCount: 1, stage: "Booking Amount Received", paymentReference: "DEMO-PAY-0001" },
    { ...demo, id: "DEMO-EXH-0002", eventId: E, preferredCity: "Agra", name: "Demo Contact B", institution: "Demo School B (fictional)", designation: "Director", mobile: "9000000012", email: "b@example.invalid", institutionType: "Boarding school", city: "Dehradun", stallPackage: "basic", stallCount: 1, stage: "Contacted" },
    { ...demo, id: "DEMO-EXH-0003", eventId: E, preferredCity: "Agra", name: "Demo Contact C", institution: "Demo Preschool C (fictional)", designation: "Founder", mobile: "9000000013", email: "c@example.invalid", institutionType: "Play school / Preschool", city: "Agra", stallPackage: "basic", stallCount: 2, stage: "New Enquiry" },
  ],
  sponsorEnquiries: [
    { ...demo, id: "DEMO-SPN-0001", name: "Demo Contact S", company: "Demo EdTech Co. (fictional)", designation: "Marketing Head", category: "EdTech", mobile: "9000000021", email: "s@example.invalid", preferredCity: "Agra", stage: "Discussion" },
  ],
  cityInterest: [
    { ...demo, id: "DEMO-CIN-0001", citySlug: "delhi", name: "Demo Person", mobile: "9000000031", role: "Parent" },
  ],
  stalls: stallLayouts[E].map((s) => ({ ...demo, id: `${E}_stall_${s.number}`, eventId: E, number: s.number, category: s.category, zone: s.zone, status: s.number === 16 ? "booking-amount-received" as const : s.status })),
  reservations: [],
  bookings: [
    { ...demo, id: "DEMO-BKG-0001", eventId: E, leadId: "DEMO-EXH-0001", institution: "Demo School A (fictional)", stallNumbers: [16], packageId: "corner", totalInr: 45000, paidInr: 20000, status: "booking_amount_received" },
  ],
  payments: [
    { ...demo, id: "DEMO-PAY-0001", eventId: E, bookingId: "DEMO-BKG-0001", amountInr: 20000, method: "bank_transfer", status: "captured", receiptNumber: "DEMO-RCPT-0001" },
  ],
  communicationLogs: [],
  auditLogs: [],
};
