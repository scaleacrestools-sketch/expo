'use client';
// Demo data service: a small observable store persisted to localStorage.
// DEMO ONLY - browser storage is not a secure database. Production replaces this module
// with API calls backed by PostgreSQL (see services/production and docs/ARCHITECTURE.md).
import { useSyncExternalStore } from 'react';
import type { DemoDB } from '@/types';
import { DB_VERSION, seedDB } from './seed';
import { processQueue, fire } from '@/features/automation/engine';
import { refreshStudent } from './lifecycle';

const KEY = 'fsk_demo_db';
let db: DemoDB | null = null;
const listeners = new Set<() => void>();

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* quota exceeded: keep in memory */ }
}

function load(): DemoDB {
  if (db) return db;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const parsed = JSON.parse(raw) as DemoDB; if (parsed.version === DB_VERSION) db = parsed; }
  } catch { /* corrupted: reseed */ }
  if (!db) { db = seedDB(); persist(); }
  reconcile();
  return db!;
}

/** Time-driven state: expire access windows, deliver due reminders, cancel irrelevant ones. */
export function reconcile(now = Date.now()) {
  if (!db) return;
  const next = structuredClone(db);
  let changed = false;
  for (const s of next.students) {
    if (s.assessmentStatus === 'AVAILABLE' && s.access && now >= Date.parse(s.access.expiry)) {
      s.assessmentStatus = 'EXPIRED'; s.lastActivityAt = s.access.expiry;
      fire(next, 'ACCESS_EXPIRED', s, Date.parse(s.access.expiry));
      refreshStudent(next, s.id, 'System', 'Assessment access expired', Date.parse(s.access.expiry));
      changed = true;
    }
  }
  const q = processQueue(next, now);
  if (changed || q.sent || q.cancelled) { db = next; persist(); listeners.forEach((l) => l()); }
}

export function getDB(): DemoDB { return load(); }

export function mutate(fn: (draft: DemoDB) => void) {
  const next = structuredClone(load());
  fn(next);
  db = next; persist();
  listeners.forEach((l) => l());
}

export function resetDemoData() {
  db = seedDB(); persist();
  try { Object.keys(localStorage).filter((k) => k.startsWith('fsk_') && k !== KEY).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY && e.newValue) { try { db = JSON.parse(e.newValue); cb(); } catch { /* ignore */ } } };
  window.addEventListener('storage', onStorage);
  const timer = window.setInterval(() => reconcile(), 30_000);
  return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage); window.clearInterval(timer); };
}

/** Returns the demo DB, or null during server render / before hydration (render a skeleton). */
export function useDemo(): DemoDB | null {
  return useSyncExternalStore(subscribe, () => load(), () => null);
}
