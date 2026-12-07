'use client';
// Marketing attribution capture: first touch is written once, last touch on every tagged visit.
// Only campaign parameters are stored - never assessment data or profile details.
import { useEffect } from 'react';
import type { Attribution } from '@/types';

const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'ttclid', 'li_fat_id'] as const;
const FIRST = 'fsk_attr_first', LAST = 'fsk_attr_last';

export function captureAttribution(href: string, referrer: string): Attribution | null {
  const url = new URL(href);
  const a: Attribution = {};
  for (const k of KEYS) { const v = url.searchParams.get(k); if (v) a[k] = v.slice(0, 200); }
  const external = referrer && !referrer.startsWith(url.origin);
  if (!Object.keys(a).length && !external) return null;
  return { ...a, landingPage: url.pathname, referrer: external ? referrer.slice(0, 300) : '', capturedAt: new Date().toISOString() };
}

export function readAttribution(): { first?: Attribution; last?: Attribution } {
  try { return { first: JSON.parse(localStorage.getItem(FIRST) || 'null') ?? undefined, last: JSON.parse(localStorage.getItem(LAST) || 'null') ?? undefined }; } catch { return {}; }
}

export function AttributionCapture() {
  useEffect(() => {
    try {
      const a = captureAttribution(window.location.href, document.referrer);
      if (a) { if (!localStorage.getItem(FIRST)) localStorage.setItem(FIRST, JSON.stringify(a)); localStorage.setItem(LAST, JSON.stringify(a)); }
      else if (!localStorage.getItem(FIRST)) localStorage.setItem(FIRST, JSON.stringify({ landingPage: window.location.pathname, referrer: '', capturedAt: new Date().toISOString() }));
    } catch { /* storage unavailable */ }
  }, []);
  return null;
}
