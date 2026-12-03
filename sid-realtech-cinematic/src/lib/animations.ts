"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

let registered = false;

export function registerGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    // Ignore mobile address-bar resizes so pinned scenes do not jump.
    ScrollTrigger.config({ ignoreMobileResize: true });
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True on data-saver or very slow connections: serve posters instead of video. */
export const isLowBandwidth = () => {
  if (typeof navigator === "undefined") return false;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(c?.saveData || (c?.effectiveType && /(^|-)2g$/.test(c.effectiveType)));
};

/** Smoothly scroll to an anchor, honouring reduced motion. */
export function scrollToAnchor(anchor: string) {
  const el = document.getElementById(anchor);
  if (!el) return;
  const { gsap } = registerGsap();
  if (prefersReducedMotion()) {
    el.scrollIntoView();
  } else {
    gsap.to(window, { duration: 1.2, scrollTo: { y: el, autoKill: true }, ease: "power2.inOut" });
  }
  history.replaceState(null, "", `#${anchor}`);
}
