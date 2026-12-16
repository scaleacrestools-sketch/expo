"use client";

/**
 * Funnel events pushed to the GTM dataLayer. No personal data (name, email, phone, free text)
 * is ever included — only step names and categorical choices that are safe to aggregate.
 * GTM (GTM-KHCGBV72 in production) decides which tags (GA4, Meta, Ads) consume them.
 */
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

const once = new Set<string>();

export function track(event: string, params: Params = {}, opts: { onceKey?: string } = {}) {
  if (typeof window === "undefined") return;
  if (opts.onceKey) {
    if (once.has(opts.onceKey)) return;
    once.add(opts.onceKey);
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, funnel: "placement_track", ...params });
}

export const EVENTS = {
  ctaClick: "pt_cta_click",
  signupSubmit: "pt_signup_submitted",
  signupError: "pt_signup_error",
  enquirySubmit: "pt_enquiry_submitted",
  applicationStart: "pt_application_start",
  sectionComplete: "pt_application_section_complete",
  applicationSubmit: "pt_application_submitted",
  applicationError: "pt_application_error",
  slotBooked: "pt_mentor_call_booked",
  ticketCreated: "pt_support_ticket_created",
  referralShare: "pt_referral_share",
} as const;
