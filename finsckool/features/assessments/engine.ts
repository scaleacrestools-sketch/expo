// Pure assessment engine: paper generation, candidate-safe projection and scoring.
// No I/O, so the same code is unit-tested and reused by the demo API routes and
// (later) the production service backed by PostgreSQL.
import type { AssessmentResult, Blueprint, BucketScore, Difficulty, ExamQuestion, Question, QuestionOutcome, Settings } from '@/types';
import { rng, shuffle } from '@/lib/utils';

export interface PaperItem { qid: string; v: number; perm: number[] }   // perm[i] = original option index shown at position i

const DIFFS: Difficulty[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

/** Largest-remainder allocation of `total` across weights (percentages). */
export function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const raw = weights.map((w) => (w / sum) * total);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k++, left--) out[order[k % order.length][1]]++;
  return out;
}

export function eligible(bank: Question[], audience: 'FRESHER' | 'PROFESSIONAL') {
  return bank.filter((q) => q.published && !q.archived && q.reviewStatus === 'APPROVED' && (q.audience === 'ALL' || q.audience === audience));
}

/**
 * Builds a candidate-specific paper: per-subject quotas, per-difficulty quotas inside
 * each subject, no duplicates, random question order and random option order.
 */
export function generatePaper(bank: Question[], blueprint: Blueprint, seed: number): PaperItem[] {
  const rand = rng(seed);
  const pool = eligible(bank, blueprint.audience);
  const used = new Set<string>();
  const picked: Question[] = [];
  const weights = DIFFS.map((d) => blueprint.difficulty[d]);

  for (const { subject, count } of blueprint.subjects) {
    const inSubject = pool.filter((q) => q.subject === subject);
    const quota = allocate(count, weights);
    const chosen: Question[] = [];
    DIFFS.forEach((d, i) => {
      const candidates = shuffle(inSubject.filter((q) => q.difficulty === d && !used.has(q.id)), rand);
      for (const q of candidates.slice(0, quota[i])) { chosen.push(q); used.add(q.id); }
    });
    // Back-fill from the same subject if a difficulty band is short, so the subject quota still holds.
    if (chosen.length < count) {
      for (const q of shuffle(inSubject.filter((x) => !used.has(x.id)), rand)) {
        if (chosen.length >= count) break;
        chosen.push(q); used.add(q.id);
      }
    }
    if (chosen.length < count) throw new Error(`Question bank has too few published questions for "${subject}" (${chosen.length}/${count})`);
    picked.push(...chosen);
  }

  return shuffle(picked, rand).map((q) => ({
    qid: q.id, v: q.version,
    // True/False keeps its natural order; everything else is shuffled.
    perm: q.type === 'TRUE_FALSE' ? q.options.map((_, i) => i) : shuffle(q.options.map((_, i) => i), rand),
  }));
}

/** Projection sent to the browser. Deliberately omits correct answers, explanations, difficulty and topic. */
export function toExamQuestions(paper: PaperItem[], byId: Map<string, Question>): ExamQuestion[] {
  return paper.map((p, i) => {
    const q = byId.get(p.qid)!;
    return { qid: q.id, n: i + 1, subject: q.subject, text: q.text, type: q.type, options: p.perm.map((oi) => q.options[oi]), marks: q.marks, table: q.table };
  });
}

function bucket(key: string, items: QuestionOutcome[]): BucketScore {
  const correct = items.filter((o) => o.outcome === 'CORRECT').length;
  const incorrect = items.filter((o) => o.outcome === 'INCORRECT').length;
  const marks = items.reduce((a, o) => a + o.marks, 0);
  const awarded = items.reduce((a, o) => a + o.awarded, 0);
  return { key, total: items.length, correct, incorrect, unanswered: items.length - correct - incorrect, pct: marks ? Math.max(0, Math.round((awarded / marks) * 1000) / 10) : 0 };
}

export function categoryFor(scorePct: number, categories: Settings['assessment']['categories']) {
  const sorted = [...categories].sort((a, b) => b.min - a.min);
  const hit = sorted.find((c) => scorePct >= c.min) ?? sorted[sorted.length - 1];
  return { key: hit.key, label: hit.label };
}

export interface ScoreInput {
  attemptId: string; candidateId: string; paper: PaperItem[]; byId: Map<string, Question>;
  answers: Record<string, number[]>;         // displayed option indexes chosen by the candidate
  startedAt: number; submittedAt: number; negativeMarking: number;
  categories: Settings['assessment']['categories']; autoSubmitted: boolean; late: boolean;
}

/** Server-side scoring. Candidate answers are positions in the shuffled options; they are mapped back through `perm`. */
export function scoreAttempt(i: ScoreInput): Omit<AssessmentResult, 'resultToken'> {
  const outcomes: QuestionOutcome[] = i.paper.map((p, idx) => {
    const q = i.byId.get(p.qid)!;
    const raw = i.answers[p.qid];
    const chosen = Array.isArray(raw) ? [...new Set(raw.filter((x) => Number.isInteger(x) && x >= 0 && x < p.perm.length).map((x) => p.perm[x]))].sort() : [];
    const key = [...q.correct].sort();
    let outcome: QuestionOutcome['outcome'] = 'UNANSWERED';
    if (chosen.length) outcome = chosen.length === key.length && chosen.every((c, k) => c === key[k]) ? 'CORRECT' : 'INCORRECT';
    const awarded = outcome === 'CORRECT' ? q.marks : outcome === 'INCORRECT' ? -Math.abs(i.negativeMarking) : 0;
    return { n: idx + 1, qid: q.id, version: p.v, subject: q.subject, topic: q.topic, difficulty: q.difficulty, outcome, marks: q.marks, awarded };
  });
  const totalMarks = outcomes.reduce((a, o) => a + o.marks, 0);
  const marksAwarded = Math.max(0, outcomes.reduce((a, o) => a + o.awarded, 0));
  const scorePct = totalMarks ? Math.round((marksAwarded / totalMarks) * 1000) / 10 : 0;
  const subjects = [...new Set(outcomes.map((o) => o.subject))];
  return {
    attemptId: i.attemptId, candidateId: i.candidateId,
    startedAt: new Date(i.startedAt).toISOString(), submittedAt: new Date(i.submittedAt).toISOString(),
    timeTakenSec: Math.max(0, Math.round((i.submittedAt - i.startedAt) / 1000)),
    totalQuestions: outcomes.length,
    correct: outcomes.filter((o) => o.outcome === 'CORRECT').length,
    incorrect: outcomes.filter((o) => o.outcome === 'INCORRECT').length,
    unanswered: outcomes.filter((o) => o.outcome === 'UNANSWERED').length,
    totalMarks, marksAwarded, scorePct,
    bySubject: subjects.map((s) => bucket(s, outcomes.filter((o) => o.subject === s))),
    byDifficulty: DIFFS.map((d) => bucket(d, outcomes.filter((o) => o.difficulty === d))).filter((b) => b.total > 0),
    outcomes, category: categoryFor(scorePct, i.categories), autoSubmitted: i.autoSubmitted, late: i.late,
  };
}
