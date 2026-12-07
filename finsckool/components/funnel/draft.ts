'use client';
// Registration draft. Kept in sessionStorage so an unfinished form survives a refresh or a step change
// on the same device, and disappears when the browser tab is closed. Nothing is sent to the server
// until the candidate confirms the review step.
import * as React from 'react';
import { consentSchema, educationSchema, interestSchema, personalSchema } from '@/features/students/validation';

export const DRAFT_KEY = 'fsk_reg_draft';
export type Draft = Record<string, any>;

export const STEPS = [
  { slug: 'personal-details', label: 'Personal details', schema: personalSchema },
  { slug: 'professional-details', label: 'Professional background', schema: educationSchema },
  { slug: 'career-preferences', label: 'Career preferences', schema: interestSchema },
  { slug: 'review', label: 'Review and payment', schema: consentSchema },
] as const;
export const stepPath = (i: number) => `/register/${STEPS[i].slug}`;

export function readDraft(): Draft {
  try { const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); return d && typeof d === 'object' ? (d.data ?? d) : {}; } catch { return {}; }
}
export function writeDraft(d: Draft) { try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ data: d, savedAt: new Date().toISOString() })); } catch { /* storage unavailable */ } }
export function clearDraft() { try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ } }

/** Index of the first step whose saved answers do not pass validation (3 when the first three are complete). */
export function firstIncomplete(d: Draft): number {
  for (let i = 0; i < 3; i++) if (!STEPS[i].schema.safeParse(d).success) return i;
  return 3;
}

export function useDraft() {
  const [data, setData] = React.useState<Draft | null>(null);
  React.useEffect(() => { setData(readDraft()); }, []);
  const save = React.useCallback((patch: Draft) => { const merged = { ...readDraft(), ...patch }; writeDraft(merged); setData(merged); return merged; }, []);
  return { data: data ?? {}, ready: data !== null, save };
}
