"use client";
/**
 * Tracking abstraction. One call fans out to whichever tags are configured
 * (GTM dataLayer, GA4 gtag, Meta Pixel). With no IDs configured it is a no-op.
 * Conversion events must only be fired after the server confirms a real (non-demo) success.
 * No personal data is passed to advertising platforms from here.
 */
export type TrackEvent =
  | "parent_registration_started" | "parent_registration_completed" | "exhibitor_enquiry_submitted"
  | "stall_booking_started" | "stall_booking_payment_completed" | "sponsorship_enquiry_submitted"
  | "brochure_downloaded" | "whatsapp_clicked" | "phone_clicked" | "city_interest_submitted" | "visitor_checked_in";

type Params = Record<string, string | number | boolean | undefined>;
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void }
}

const metaMap: Partial<Record<TrackEvent, string>> = {
  parent_registration_completed: "CompleteRegistration",
  exhibitor_enquiry_submitted: "Lead",
  sponsorship_enquiry_submitted: "Lead",
  stall_booking_started: "InitiateCheckout",
  stall_booking_payment_completed: "Purchase",
  whatsapp_clicked: "Contact",
  phone_clicked: "Contact",
};

/** eventId lets the server-side Conversions API deduplicate against the browser pixel. */
export function track(event: TrackEvent, params: Params = {}, eventId?: string) {
  if (typeof window === "undefined") return;
  const payload = { ...params, event_id: eventId };
  window.dataLayer?.push({ event, ...payload });
  if (!window.dataLayer && window.gtag) window.gtag("event", event, payload);
  const metaName = metaMap[event];
  if (window.fbq) {
    if (metaName) window.fbq("track", metaName, params, eventId ? { eventID: eventId } : undefined);
    else window.fbq("trackCustom", event, params, eventId ? { eventID: eventId } : undefined);
  }
}

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid", "wbraid", "gbraid"] as const;
const STORE = "sme_attribution";

/** First-touch attribution is kept for the browser session and attached to form submissions. */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    const q = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const k of KEYS) { const v = q.get(k); if (v) found[k] = v.slice(0, 200); }
    if (Object.keys(found).length && !sessionStorage.getItem(STORE)) {
      sessionStorage.setItem(STORE, JSON.stringify({ ...found, landing_page: window.location.pathname, referrer: document.referrer.slice(0, 300) }));
    }
  } catch { /* storage unavailable */ }
}
export function getAttribution(): Record<string, string> {
  try { return JSON.parse(sessionStorage.getItem(STORE) ?? "{}"); } catch { return {}; }
}
