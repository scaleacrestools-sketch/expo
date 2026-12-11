/**
 * Persistent data models. Each interface maps to one collection
 * (see docs/database-schema.md). Records carry `eventId` / `citySlug` wherever
 * relevant so editions never mix, and `isDemo` separates seeded demonstration
 * records from production data.
 */
import type { StallStatus } from "@/lib/types";

export type Role = "super_admin" | "event_manager" | "sales_executive" | "registration_staff" | "finance_manager" | "content_manager";

interface Base { id: string; createdAt: string; updatedAt?: string; isDemo?: boolean }
export type Attribution = Record<string, string>;

export interface User extends Base { email: string; name: string; role: Role; passwordHash: string; active: boolean }

export interface ParentRegistration extends Base {
  eventId: string; citySlug: string; name: string; mobile: string; email?: string; locality: string;
  classSought: string; schoolType: string; preferredDay: string;
  consent: { event: boolean; shareWithExhibitors: boolean; marketing: boolean; recordedAt: string };
  attribution?: Attribution; checkedInAt?: string;
}
export interface ConsentRecord extends Base { subjectType: "parent" | "exhibitor" | "sponsor" | "city_interest"; subjectId: string; purpose: string; granted: boolean; source: string }
export interface QrPass extends Base { registrationId: string; eventId: string; token: string; revoked: boolean }
export interface CheckIn extends Base { registrationId: string; eventId: string; scannedBy: string; day: string }

export const EXHIBITOR_STAGES = ["New Enquiry", "Contacted", "Interested", "Booking Amount Pending", "Booking Amount Received", "Balance Pending", "Fully Paid", "Stall Allocated", "Confirmed"] as const;
export interface ExhibitorLead extends Base {
  eventId?: string; preferredCity: string; name: string; institution: string; designation: string; mobile: string; email: string;
  institutionType: string; city: string; stallPackage: string; stallCount: number; preferredStall?: number; requirements?: string;
  stage: (typeof EXHIBITOR_STAGES)[number]; assignedTo?: string; attribution?: Attribution;
  paymentReference?: string; receiptNumber?: string; invoiceNumber?: string;
}

export const SPONSOR_STAGES = ["New Enquiry", "Contacted", "Discussion", "Proposal Shared", "Negotiation", "Confirmed", "Closed"] as const;
export interface SponsorEnquiry extends Base {
  name: string; company: string; designation: string; category: string; mobile: string; email: string; preferredCity: string;
  interest?: string; requirements?: string; stage: (typeof SPONSOR_STAGES)[number]; attribution?: Attribution;
}
export interface CityInterest extends Base { citySlug: string; name: string; mobile: string; role: string; attribution?: Attribution }

export interface StallRecord extends Base { eventId: string; number: number; category: "basic" | "corner"; zone: string; status: StallStatus; bookingId?: string; reservedUntil?: string }
export interface Reservation extends Base { eventId: string; stallNumber: number; leadId: string; expiresAt: string; status: "active" | "expired" | "converted" }
export interface Booking extends Base { eventId: string; leadId: string; institution: string; stallNumbers: number[]; packageId: string; totalInr: number; paidInr: number; status: "booking_amount_pending" | "booking_amount_received" | "fully_paid" | "cancelled" | "transferred" }
export interface Payment extends Base { eventId: string; bookingId: string; amountInr: number; method: "razorpay" | "bank_transfer" | "cheque" | "cash"; providerOrderId?: string; providerPaymentId?: string; status: "created" | "captured" | "failed" | "refunded"; receiptNumber?: string; invoiceNumber?: string }
export interface CommunicationLog extends Base { channel: "whatsapp" | "email" | "sms"; template: string; recipientRef: string; eventId?: string; status: "queued" | "sent" | "delivered" | "failed"; providerMessageId?: string }
export interface AuditLog extends Base { actor: string; action: string; entity: string; entityId?: string; meta?: Record<string, unknown> }

export interface Collections {
  users: User; parentRegistrations: ParentRegistration; consentRecords: ConsentRecord; qrPasses: QrPass; checkIns: CheckIn;
  exhibitorLeads: ExhibitorLead; sponsorEnquiries: SponsorEnquiry; cityInterest: CityInterest;
  stalls: StallRecord; reservations: Reservation; bookings: Booking; payments: Payment;
  communicationLogs: CommunicationLog; auditLogs: AuditLog;
}
export type CollectionName = keyof Collections;
