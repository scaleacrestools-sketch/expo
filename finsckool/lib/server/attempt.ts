import 'server-only';
import { z } from 'zod';
import { SEED_BANK } from '@/features/questions/seed-bank';
import { DEFAULT_BLUEPRINTS, DEFAULT_SETTINGS } from '@/config/defaults';
import type { PaperItem } from '@/features/assessments/engine';
import type { Question } from '@/types';

export const BANK_BY_ID = new Map<string, Question>(SEED_BANK.map((q) => [q.id, q]));

export interface AttemptClaims {
  aid: string; cid: string; paper: PaperItem[]; startedAt: number; deadline: number;
  /** Key used for the single-active-session guard. */
  sk?: string;
  neg: number; cats: { key: string; label: string; min: number; description: string }[]; exp: number;
}

const SERVER_SUBJECTS = new Set(SEED_BANK.map((q) => q.subject));

/** Admin-configured values live in the demo store, so the preview accepts a validated, bounded override. */
export const demoConfigSchema = z.object({
  durationMinutes: z.number().min(1).max(240),
  negativeMarking: z.number().min(0).max(2),
  maxAttempts: z.number().int().min(1).max(5),
  categories: z.array(z.object({ key: z.string().max(40), label: z.string().max(120), min: z.number().min(0).max(100), description: z.string().max(300) })).min(1).max(6),
  blueprint: z.object({
    id: z.string(), name: z.string(), audience: z.enum(['FRESHER', 'PROFESSIONAL']),
    subjects: z.array(z.object({ subject: z.string().refine((s) => SERVER_SUBJECTS.has(s), 'Unknown subject'), count: z.number().int().min(0).max(60) })).min(1).max(12),
    difficulty: z.object({ BEGINNER: z.number().min(0).max(100), INTERMEDIATE: z.number().min(0).max(100), ADVANCED: z.number().min(0).max(100) }),
  }).refine((b) => { const n = b.subjects.reduce((a, s) => a + s.count, 0); return n >= 1 && n <= 100; }, 'Total questions must be 1–100'),
}).partial();

export function resolveConfig(audience: 'FRESHER' | 'PROFESSIONAL', demo?: z.infer<typeof demoConfigSchema>) {
  const a = DEFAULT_SETTINGS.assessment;
  return {
    durationMinutes: demo?.durationMinutes ?? a.durationMinutes,
    negativeMarking: demo?.negativeMarking ?? a.negativeMarking,
    maxAttempts: demo?.maxAttempts ?? a.maxAttempts,
    categories: demo?.categories ?? a.categories,
    blueprint: demo?.blueprint ?? DEFAULT_BLUEPRINTS.find((b) => b.audience === audience)!,
  };
}
