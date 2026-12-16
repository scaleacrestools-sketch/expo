"use client";

/**
 * Campaign attribution. The live funnel dropped UTM parameters as soon as the visitor clicked
 * an internal link, so `sourceOfLead` on the application lead rarely carried campaign data.
 * We keep first-touch params in sessionStorage and re-append them to funnel links, so the
 * existing `sourceOfLead: window.location.href` contract now includes them — no API change.
 */
const KEY = "pt-attribution";
export const ATTRIBUTION_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "source",
  "ref",
] as const;

export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    const found: Record<string, string> = {};
    ATTRIBUTION_PARAMS.forEach((p) => {
      const v = url.searchParams.get(p);
      if (v) found[p] = v.slice(0, 200);
    });
    if (Object.keys(found).length && !sessionStorage.getItem(KEY)) {
      sessionStorage.setItem(KEY, JSON.stringify(found));
    }
  } catch {
    /* ignore */
  }
}

export function getAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  // Capture first: child effects can run before ClientBoot's, so never rely on call order.
  captureAttribution();
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

/** Append stored attribution params to an internal href (never overwrites existing params). */
export function withAttribution(href: string) {
  if (typeof window === "undefined") return href;
  const attr = getAttribution();
  if (!Object.keys(attr).length) return href;
  const url = new URL(href, window.location.origin);
  Object.entries(attr).forEach(([k, v]) => {
    if (!url.searchParams.has(k)) url.searchParams.set(k, v);
  });
  return url.origin === window.location.origin ? url.pathname + url.search + url.hash : url.toString();
}

/** Current URL with attribution merged in — used as sourceOfLead / sourceUrl. */
export function sourceUrl() {
  const { origin, pathname, search, hash } = window.location;
  return origin + withAttribution(pathname + search + hash);
}
