import { describe, expect, it } from 'vitest';
import { SEED_BANK } from '@/features/questions/seed-bank';
import { DEFAULT_BLUEPRINTS, DEFAULT_SETTINGS } from '@/config/defaults';
import { allocate, categoryFor, generatePaper, scoreAttempt, toExamQuestions } from '@/features/assessments/engine';

const byId = new Map(SEED_BANK.map((q) => [q.id, q]));
const cats = DEFAULT_SETTINGS.assessment.categories;
const bp = DEFAULT_BLUEPRINTS.find((b) => b.audience === 'PROFESSIONAL')!;
/** The candidate's displayed index for the correct option(s) of a paper item. */
const correctDisplayed = (p: { qid: string; perm: number[] }) => byId.get(p.qid)!.correct.map((c) => p.perm.indexOf(c));
const score = (paper: ReturnType<typeof generatePaper>, answers: Record<string, number[]>, neg = 0) =>
  scoreAttempt({ attemptId: 'A', candidateId: 'C', paper, byId, answers, startedAt: 0, submittedAt: 600_000, negativeMarking: neg, categories: cats, autoSubmitted: false, late: false });

describe('seed question bank', () => {
  it('has valid, unique, approved questions', () => {
    expect(new Set(SEED_BANK.map((q) => q.id)).size).toBe(SEED_BANK.length);
    for (const q of SEED_BANK) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.correct.length).toBeGreaterThanOrEqual(1);
      for (const c of q.correct) expect(c).toBeLessThan(q.options.length);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.reviewStatus).toBe('APPROVED');
    }
  });
});

describe('paper generation', () => {
  it('allocates whole counts that sum to the total', () => {
    expect(allocate(50, [20, 50, 30]).reduce((a, b) => a + b, 0)).toBe(50);
    expect(allocate(7, [1, 1, 1]).reduce((a, b) => a + b, 0)).toBe(7);
  });
  it('follows the blueprint: 50 unique questions with the configured subject split', () => {
    const paper = generatePaper(SEED_BANK, bp, 12345);
    expect(paper).toHaveLength(50);
    expect(new Set(paper.map((p) => p.qid)).size).toBe(50);
    for (const s of bp.subjects) expect(paper.filter((p) => byId.get(p.qid)!.subject === s.subject)).toHaveLength(s.count);
  });
  it('is deterministic per seed and differs between seeds', () => {
    const a = generatePaper(SEED_BANK, bp, 1), b = generatePaper(SEED_BANK, bp, 1), c = generatePaper(SEED_BANK, bp, 2);
    expect(a).toEqual(b);
    expect(a.map((p) => p.qid).join()).not.toBe(c.map((p) => p.qid).join());
  });
  it('fails loudly when the bank cannot satisfy the blueprint', () => {
    expect(() => generatePaper(SEED_BANK.slice(0, 5), bp, 1)).toThrow();
  });
  it('never sends answers, explanations, difficulty or topics to the candidate', () => {
    const exam = toExamQuestions(generatePaper(SEED_BANK, bp, 7), byId);
    for (const q of exam) expect(Object.keys(q).sort().filter((k) => k !== 'table')).toEqual(['marks', 'n', 'options', 'qid', 'subject', 'text', 'type']);
    const json = JSON.stringify(exam);
    expect(json).not.toContain('"correct"'); expect(json).not.toContain('"explanation"'); expect(json).not.toContain('"difficulty"');
  });
  it('shuffles options without losing any', () => {
    const paper = generatePaper(SEED_BANK, bp, 99); const exam = toExamQuestions(paper, byId);
    paper.forEach((p, i) => expect([...exam[i].options].sort()).toEqual([...byId.get(p.qid)!.options].sort()));
  });
});

describe('server-side scoring', () => {
  const paper = generatePaper(SEED_BANK, bp, 4242);
  it('scores a perfect paper at 100% through the option permutation', () => {
    const r = score(paper, Object.fromEntries(paper.map((p) => [p.qid, correctDisplayed(p)])));
    expect(r.correct).toBe(50); expect(r.scorePct).toBe(100); expect(r.marksAwarded).toBe(100); expect(r.category.key).toBe('ADVANCED');
  });
  it('scores an empty paper at 0 with everything unanswered', () => {
    const r = score(paper, {});
    expect(r.unanswered).toBe(50); expect(r.scorePct).toBe(0); expect(r.category.key).toBe('FOUNDATION');
  });
  it('counts exact marks: 30 correct, 15 wrong, 5 blank', () => {
    const answers: Record<string, number[]> = {};
    paper.forEach((p, i) => { const right = correctDisplayed(p); if (i < 30) answers[p.qid] = right; else if (i < 45) answers[p.qid] = [(right[0] + 1) % p.perm.length]; });
    const r = score(paper, answers);
    expect([r.correct, r.incorrect, r.unanswered]).toEqual([30, 15, 5]);
    expect(r.marksAwarded).toBe(60); expect(r.scorePct).toBe(60); expect(r.category.key).toBe('INTERMEDIATE');
    expect(r.bySubject.reduce((a, b) => a + b.total, 0)).toBe(50);
    expect(r.byDifficulty.reduce((a, b) => a + b.correct, 0)).toBe(30);
  });
  it('applies negative marking only when configured and never goes below zero', () => {
    const wrong = Object.fromEntries(paper.map((p) => [p.qid, [(correctDisplayed(p)[0] + 1) % p.perm.length]]));
    expect(score(paper, wrong, 0).marksAwarded).toBe(0);
    expect(score(paper, wrong, 0.5).marksAwarded).toBe(0);
    const mixed = { ...wrong, [paper[0].qid]: correctDisplayed(paper[0]), [paper[1].qid]: correctDisplayed(paper[1]) };
    expect(score(paper.slice(0, 4), mixed, 0.5).marksAwarded).toBe(3);
  });
  it('ignores malformed and out-of-range answers instead of crashing', () => {
    const r = score(paper, { [paper[0].qid]: [99], [paper[1].qid]: [-1], [paper[2].qid]: 'x' as any, nonsense: [0] });
    expect(r.unanswered).toBe(50);
  });
  it('uses configurable category thresholds', () => {
    expect(categoryFor(59.9, cats).key).toBe('FOUNDATION'); expect(categoryFor(60, cats).key).toBe('INTERMEDIATE');
    expect(categoryFor(79.9, cats).key).toBe('INTERMEDIATE'); expect(categoryFor(80, cats).key).toBe('ADVANCED');
    expect(categoryFor(70, cats.map((c) => (c.key === 'ADVANCED' ? { ...c, min: 70 } : c))).key).toBe('ADVANCED');
  });
});
