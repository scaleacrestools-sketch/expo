"use client";

import type { Answers } from "./questions";

/** Keys used by the live site — kept identical so existing applicants keep their portal state. */
export const PREFILL_KEY = "pt-prefill";
export const APPLICATION_KEY = "pt-application";
/** New: in-progress answers (the live site lost answers on refresh). */
export const DRAFT_KEY = "pt-application-draft";

export interface Prefill {
  fullName: string;
  email: string;
  phone: string;
  gender: "Male" | "Female";
}

export interface Slot {
  date: string;
  time: string;
  bookedAt: number;
}

export interface Ticket {
  id: string;
  category: string;
  title: string;
  description: string;
  createdAt: number;
  status: "Open" | "Resolved";
}

export interface ApplicationRecord {
  startedAt?: number;
  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  submittedAt?: number;
  lowScore?: boolean;
  result?: "selected";
  slot?: Slot;
  tickets?: Ticket[];
}

export interface Draft {
  answers: Answers;
  section: number;
  savedAt: number;
}

export function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or disabled — the funnel keeps working in memory */
  }
}

export function removeKey(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
