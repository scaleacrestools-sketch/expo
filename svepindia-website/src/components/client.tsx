"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ArrowUp } from "./icons";

declare global {
  interface Window { dataLayer?: Record<string, unknown>[]; gtag?: (...args: unknown[]) => void; fbq?: (...args: unknown[]) => void }
}

/** Push a conversion event to whichever tag is configured. Does nothing when no tag is loaded. */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer?.push({ event, ...params });
  if (!window.dataLayer && window.gtag) window.gtag("event", event, params);
  if (window.fbq && event === "generate_lead") window.fbq("track", "Lead", params);
}

export function ToTop() {
  return (
    <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
      Back to top <span><ArrowUp /></span>
    </button>
  );
}

/**
 * Scroll reveals ([data-reveal]) and click tracking for phone, email and outbound event links ([data-track]).
 * Elements are visible without JavaScript; the hidden start state only applies once <html> has the `js` class.
 */
export function SiteEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-track]");
      if (!a) return;
      const kind = a.dataset.track;
      const map: Record<string, string> = { phone: "phone_click", email: "email_click", registration: "event_registration_click", stall: "stall_booking_click", sponsorship: "sponsorship_enquiry_click" };
      if (kind && map[kind]) track(map[kind], { link_url: a.getAttribute("href") ?? "", page_path: window.location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
