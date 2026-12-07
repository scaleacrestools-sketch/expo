'use client';
import { api } from '@/hooks/use-session';
import { setAccessToken } from '@/services/mock/actions';
import type { DemoDB, ExamQuestion, Student } from '@/types';

export interface StartResponse { attemptId: string; attemptToken: string; startedAt: string; deadline: string; serverNow: number; durationMinutes: number; questions: ExamQuestion[] }

/** Admin-configured values live in the browser demo store, so they are sent as a bounded, server-validated override (demo mode only). */
export function demoConfigFor(db: DemoDB, audience: 'FRESHER' | 'PROFESSIONAL') {
  const a = db.settings.assessment;
  return { durationMinutes: a.durationMinutes, negativeMarking: a.negativeMarking, maxAttempts: a.maxAttempts, categories: a.categories, blueprint: db.blueprints.find((b) => b.audience === audience) };
}
export const audienceOf = (s: Student): 'FRESHER' | 'PROFESSIONAL' => (s.candidateType === 'WORKING_PROFESSIONAL' || s.candidateType === 'CAREER_SWITCHER' ? 'PROFESSIONAL' : 'FRESHER');

/** Seeded sample candidates have no server-signed grant; the preview-only endpoint issues one bounded to their seeded window. */
export async function ensureAccessToken(student: Student): Promise<{ ok: true; token: string } | { ok: false; message: string }> {
  if (!student.access) return { ok: false, message: 'Assessment access has not been granted yet.' };
  if (student.access.token !== 'sample') return { ok: true, token: student.access.token };
  const r = await api<{ token: string; start: string; expiry: string }>('/api/assessment-access/demo-grant', { start: student.access.start, expiry: student.access.expiry });
  if (!r.ok) return { ok: false, message: r.message };
  setAccessToken(student.id, r.data);
  return { ok: true, token: r.data.token };
}

export async function startAttempt(db: DemoDB, student: Student) {
  const t = await ensureAccessToken(student);
  if (!t.ok) return { ok: false as const, status: 0, code: 'NO_ACCESS', message: t.message };
  const audience = audienceOf(student);
  return api<StartResponse>('/api/attempts/start', { accessToken: t.token, audience, demoConfig: demoConfigFor(db, audience) });
}
