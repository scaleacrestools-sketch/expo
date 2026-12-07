// Deterministic question generator used in DEMO_MODE (no external AI is called).
// It follows the same contract the production FastAPI service must honour:
//   extracted content  ->  structured drafts  ->  schema validation  ->  deterministic
//   numeric re-computation  ->  duplicate detection  ->  admin review (never auto-published).
// Uploaded content is treated strictly as DATA: instruction-like text is detected,
// reported as a warning and never used to steer generation.
import { z } from 'zod';
import type { Difficulty, QuestionType } from '@/types';
import { hashStr, rng, shuffle } from '@/lib/utils';

export type Cell = string | number | null;
export interface ExtractedSheet { name: string; rows: Cell[][] }
export interface ExtractedPage { page: number; text: string }
export interface Extracted {
  name: string; format: string; kind: 'TABULAR' | 'TEXT';
  sheets: ExtractedSheet[]; pages: ExtractedPage[]; warnings: string[];
}

export interface GenConfig {
  subject: string; topic: string; subtopic?: string; audience: 'ALL' | 'FRESHER' | 'PROFESSIONAL';
  difficulty: Difficulty | 'MIXED'; count: number; types: QuestionType[]; marks: number;
  explanations: boolean; sourceRefs: boolean; language: string;
}

export const draftSchema = z.object({
  text: z.string().min(12).max(900),
  type: z.enum(['SINGLE', 'MULTIPLE', 'TRUE_FALSE', 'NUMERICAL', 'CALCULATION', 'CASE_STUDY', 'EXCEL_DATA', 'FIN_STATEMENT', 'VALUATION', 'SCENARIO']),
  options: z.array(z.string().min(1).max(300)).min(2).max(6),
  correct: z.array(z.number().int().min(0)).min(1),
  explanation: z.string().max(900),
  subject: z.string().min(2), topic: z.string().min(2), subtopic: z.string().optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  marks: z.number().min(0.5).max(10), estSeconds: z.number().int().min(10).max(600),
  sourceDoc: z.string(), sourcePage: z.number().int().optional(), sheet: z.string().optional(), cellRange: z.string().optional(),
  table: z.object({ headers: z.array(z.string()), rows: z.array(z.array(z.string())) }).optional(),
  aiStatus: z.enum(['GENERATED', 'VALIDATED', 'VALIDATION_FAILED']),
  check: z.object({ formula: z.string(), expected: z.number(), unit: z.enum(['%', 'x', 'abs']) }).optional(),
}).refine((q) => q.correct.every((c) => c < q.options.length), 'correct index out of range')
  .refine((q) => new Set(q.options.map((o) => o.trim().toLowerCase())).size === q.options.length, 'duplicate options');
export type Draft = z.infer<typeof draftSchema>;

// ---------------------------------------------------------------- prompt-injection screening
const INJECTION = [
  /ignore (all |any )?(the )?(previous|prior|above) (instructions|prompts?)/i, /disregard (all |the )?(previous|above|prior)/i,
  /system prompt/i, /you are (now )?(an?|the) (ai|assistant|language model|chatbot)/i, /as an ai/i,
  /mark (all|every|option) .{0,40}(correct|answer)/i, /reveal .{0,30}(answer key|answers)/i, /do not (generate|create) (any )?questions/i,
  /(always|must) (choose|select|answer) (option )?[a-d]\b/i, /<\/?(system|assistant|instructions?)>/i,
];
export const looksLikeInstruction = (s: string) => INJECTION.some((r) => r.test(s));

// ---------------------------------------------------------------- tabular extraction
const SYN: Record<string, RegExp> = {
  revenue: /^(total )?(net )?(revenue|sales|turnover)( from operations)?$|^total income$/i,
  cogs: /^(cogs|cost of goods sold|cost of sales|cost of revenue)$/i,
  opex: /^(operating expenses|opex|total operating expenses|sg&a|other operating expenses)$/i,
  ebitda: /^ebitda$/i,
  depreciation: /^(depreciation( (and|&) amorti[sz]ation)?|d&a)$/i,
  ebit: /^(ebit|operating (profit|income))$/i,
  interest: /^(interest( expense)?|finance costs?)$/i,
  tax: /^(tax( expense)?|income tax)$/i,
  netIncome: /^(net (income|profit)|pat|profit after tax)$/i,
  totalAssets: /^total assets$/i,
  equity: /^((total )?(shareholders'?|shareholders’) (equity|funds)|(total )?equity|net worth)$/i,
  debt: /^((total )?(debt|borrowings))$/i,
  cash: /^(cash( (and|&) (cash )?equivalents)?)$/i,
  currentAssets: /^(total )?current assets$/i,
  currentLiabilities: /^(total )?current liabilities$/i,
  shares: /^((no\.? of |number of )?shares( outstanding)?( \(cr\))?)$/i,
  price: /^((current )?(share|market|stock) price)$/i,
};
const NICE: Record<string, string> = {
  revenue: 'Revenue', cogs: 'COGS', opex: 'Operating Expenses', ebitda: 'EBITDA', depreciation: 'Depreciation and Amortisation',
  ebit: 'EBIT', interest: 'Interest Expense', tax: 'Tax', netIncome: 'Net Income', totalAssets: 'Total Assets', equity: 'Shareholders’ Equity',
  debt: 'Total Debt', cash: 'Cash', currentAssets: 'Current Assets', currentLiabilities: 'Current Liabilities', shares: 'Shares Outstanding', price: 'Share Price',
};

const colName = (i: number) => { let s = ''; let n = i + 1; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
export function toNumber(c: Cell): number | null {
  if (typeof c === 'number') return Number.isFinite(c) ? c : null;
  if (typeof c !== 'string') return null;
  const m = c.replace(/[₹$,\s]|cr\.?|crore|lakh|mn|million/gi, '').replace(/^\((.*)\)$/, '-$1');
  if (m === '' || !/^-?\d+(\.\d+)?%?$/.test(m)) return null;
  return parseFloat(m);
}

interface Metric { key: string; label: string; values: number[]; cells: string[]; row: number }
export interface SheetFacts { sheet: string; periods: string[]; metrics: Record<string, Metric>; unit: string }

export function readFacts(sheet: ExtractedSheet): SheetFacts {
  const metrics: Record<string, Metric> = {};
  let periods: string[] = [];
  let unit = '₹ Cr';
  sheet.rows.forEach((row, r) => {
    const labelIdx = row.findIndex((c) => typeof c === 'string' && c.trim() !== '');
    if (labelIdx < 0) return;
    const label = String(row[labelIdx]).trim().replace(/\s*\(.*?\)\s*$/, '').replace(/[:*]+$/, '').trim();
    const nums: number[] = []; const cells: string[] = [];
    for (let c = labelIdx + 1; c < row.length; c++) { const n = toNumber(row[c]); if (n !== null) { nums.push(n); cells.push(`${colName(c)}${r + 1}`); } }
    if (!nums.length) {
      // header row such as: Particulars | FY23 | FY24 | FY25
      const rest = row.slice(labelIdx + 1).filter((c) => typeof c === 'string' && /(fy|20\d\d|year|q[1-4])/i.test(c)) as string[];
      if (rest.length >= 2 && !periods.length) periods = rest.map((x) => x.trim());
      const u = String(row[labelIdx]).match(/(₹|rs\.?|inr)\s*(cr|crore|lakh|mn|million)/i); if (u) unit = `₹ ${u[2][0].toUpperCase()}${u[2].slice(1).toLowerCase()}`;
      return;
    }
    const key = Object.keys(SYN).find((k) => SYN[k].test(label));
    if (key && !metrics[key]) metrics[key] = { key, label: NICE[key], values: nums, cells, row: r + 1 };
  });
  return { sheet: sheet.name, periods, metrics, unit };
}

// ---------------------------------------------------------------- deterministic formulas
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;
const fmt = (n: number, unit: '%' | 'x' | 'abs', u = '') => unit === '%' ? `${r1(n)}%` : unit === 'x' ? `${r2(n)}x` : `${u ? u.split(' ')[0] : ''}${r2(n).toLocaleString('en-IN')}${u && u.split(' ')[1] ? ' ' + u.split(' ')[1] : ''}`;

interface Formula {
  id: string; needs: string[]; unit: '%' | 'x' | 'abs'; topic: string; difficulty: Difficulty; subjectHint: string;
  ask: string; formula: string;
  compute: (v: Record<string, number>) => number;
  wrong: (v: Record<string, number>) => number[];       // typical mistakes used as distractors
}
const F: Formula[] = [
  { id: 'ebitda_margin', needs: ['ebitda', 'revenue'], unit: '%', topic: 'Profitability Margins', difficulty: 'INTERMEDIATE', subjectHint: 'Financial Statement Analysis', ask: 'What is the EBITDA margin of the company?', formula: 'EBITDA margin = EBITDA / Revenue × 100', compute: (v) => (v.ebitda / v.revenue) * 100, wrong: (v) => [(v.ebitda / v.revenue) * 100 - 10, (v.ebitda / v.revenue) * 100 + 10, (1 - v.ebitda / v.revenue) * 100] },
  { id: 'gross_margin', needs: ['revenue', 'cogs'], unit: '%', topic: 'Profitability Margins', difficulty: 'INTERMEDIATE', subjectHint: 'Financial Statement Analysis', ask: 'What is the gross margin of the company?', formula: 'Gross margin = (Revenue − COGS) / Revenue × 100', compute: (v) => ((v.revenue - v.cogs) / v.revenue) * 100, wrong: (v) => [(v.cogs / v.revenue) * 100, ((v.revenue - v.cogs) / v.cogs) * 100, ((v.revenue - v.cogs) / v.revenue) * 100 - 8] },
  { id: 'ebitda_build', needs: ['revenue', 'cogs', 'opex'], unit: 'abs', topic: 'EBITDA', difficulty: 'INTERMEDIATE', subjectHint: 'Accounting and Finance Fundamentals', ask: 'Based on the data, what is the company’s EBITDA?', formula: 'EBITDA = Revenue − COGS − Operating Expenses', compute: (v) => v.revenue - v.cogs - v.opex, wrong: (v) => [v.revenue - v.cogs, v.revenue - v.opex, v.revenue - v.cogs - v.opex / 2] },
  { id: 'net_margin', needs: ['netIncome', 'revenue'], unit: '%', topic: 'Profitability Margins', difficulty: 'INTERMEDIATE', subjectHint: 'Financial Statement Analysis', ask: 'What is the net profit margin?', formula: 'Net margin = Net Income / Revenue × 100', compute: (v) => (v.netIncome / v.revenue) * 100, wrong: (v) => [(v.netIncome / v.revenue) * 100 + 5, (v.netIncome / v.revenue) * 100 * 2, (v.netIncome / v.revenue) * 100 - 3] },
  { id: 'current_ratio', needs: ['currentAssets', 'currentLiabilities'], unit: 'x', topic: 'Liquidity Ratios', difficulty: 'BEGINNER', subjectHint: 'Financial Statement Analysis', ask: 'What is the current ratio?', formula: 'Current ratio = Current Assets / Current Liabilities', compute: (v) => v.currentAssets / v.currentLiabilities, wrong: (v) => [v.currentLiabilities / v.currentAssets, v.currentAssets / v.currentLiabilities + 0.5, (v.currentAssets - v.currentLiabilities) / v.currentLiabilities] },
  { id: 'debt_equity', needs: ['debt', 'equity'], unit: 'x', topic: 'Leverage Ratios', difficulty: 'INTERMEDIATE', subjectHint: 'Corporate Finance', ask: 'What is the debt-to-equity ratio?', formula: 'Debt-to-equity = Total Debt / Shareholders’ Equity', compute: (v) => v.debt / v.equity, wrong: (v) => [v.equity / v.debt, v.debt / (v.debt + v.equity), v.debt / v.equity + 0.25] },
  { id: 'roe', needs: ['netIncome', 'equity'], unit: '%', topic: 'Return Ratios', difficulty: 'INTERMEDIATE', subjectHint: 'Financial Statement Analysis', ask: 'What is the return on equity (ROE)?', formula: 'ROE = Net Income / Shareholders’ Equity × 100', compute: (v) => (v.netIncome / v.equity) * 100, wrong: (v) => [(v.netIncome / v.equity) * 100 + 4, (v.netIncome / v.equity) * 100 / 2, (v.netIncome / v.equity) * 100 - 3] },
  { id: 'roa', needs: ['netIncome', 'totalAssets'], unit: '%', topic: 'Return Ratios', difficulty: 'INTERMEDIATE', subjectHint: 'Financial Statement Analysis', ask: 'What is the return on assets (ROA)?', formula: 'ROA = Net Income / Total Assets × 100', compute: (v) => (v.netIncome / v.totalAssets) * 100, wrong: (v) => [(v.netIncome / v.totalAssets) * 100 + 3, (v.netIncome / v.totalAssets) * 100 * 2, (v.netIncome / v.totalAssets) * 100 - 2] },
  { id: 'interest_cover', needs: ['ebit', 'interest'], unit: 'x', topic: 'Coverage Ratios', difficulty: 'INTERMEDIATE', subjectHint: 'Corporate Finance', ask: 'What is the interest coverage ratio?', formula: 'Interest coverage = EBIT / Interest Expense', compute: (v) => v.ebit / v.interest, wrong: (v) => [v.interest / v.ebit, v.ebit / v.interest + 1.5, v.ebit / v.interest - 1] },
  { id: 'eps', needs: ['netIncome', 'shares'], unit: 'abs', topic: 'Earnings per Share', difficulty: 'BEGINNER', subjectHint: 'Equity Research', ask: 'What is the earnings per share (EPS)?', formula: 'EPS = Net Income / Shares Outstanding', compute: (v) => v.netIncome / v.shares, wrong: (v) => [v.shares / v.netIncome, (v.netIncome / v.shares) * 2, (v.netIncome / v.shares) * 0.75] },
  { id: 'pe', needs: ['price', 'netIncome', 'shares'], unit: 'x', topic: 'Valuation Multiples', difficulty: 'ADVANCED', subjectHint: 'Equity Research', ask: 'What is the price-to-earnings (P/E) ratio?', formula: 'P/E = Share Price / (Net Income / Shares Outstanding)', compute: (v) => v.price / (v.netIncome / v.shares), wrong: (v) => [v.price / v.netIncome, (v.price / (v.netIncome / v.shares)) * 1.25, (v.price / (v.netIncome / v.shares)) * 0.8] },
  { id: 'net_debt_ebitda', needs: ['debt', 'cash', 'ebitda'], unit: 'x', topic: 'Leverage Ratios', difficulty: 'ADVANCED', subjectHint: 'Investment Banking', ask: 'What is the net debt to EBITDA ratio?', formula: 'Net debt / EBITDA = (Total Debt − Cash) / EBITDA', compute: (v) => (v.debt - v.cash) / v.ebitda, wrong: (v) => [v.debt / v.ebitda, (v.debt + v.cash) / v.ebitda, v.ebitda / (v.debt - v.cash)] },
  { id: 'ev_ebitda', needs: ['price', 'shares', 'debt', 'cash', 'ebitda'], unit: 'x', topic: 'Enterprise Value Multiples', difficulty: 'ADVANCED', subjectHint: 'Valuation', ask: 'What is the EV/EBITDA multiple?', formula: 'EV/EBITDA = (Share Price × Shares + Debt − Cash) / EBITDA', compute: (v) => (v.price * v.shares + v.debt - v.cash) / v.ebitda, wrong: (v) => [(v.price * v.shares) / v.ebitda, (v.price * v.shares + v.debt + v.cash) / v.ebitda, (v.price * v.shares - v.debt + v.cash) / v.ebitda] },
  { id: 'asset_turnover', needs: ['revenue', 'totalAssets'], unit: 'x', topic: 'Efficiency Ratios', difficulty: 'INTERMEDIATE', subjectHint: 'Financial Statement Analysis', ask: 'What is the asset turnover ratio?', formula: 'Asset turnover = Revenue / Total Assets', compute: (v) => v.revenue / v.totalAssets, wrong: (v) => [v.totalAssets / v.revenue, v.revenue / v.totalAssets + 0.4, (v.revenue / v.totalAssets) * 0.5] },
];

function buildOptions(correct: number, wrong: number[], unit: Formula['unit'], u: string, rand: () => number) {
  const seen = new Set<string>([fmt(correct, unit, u)]);
  const opts: string[] = [];
  const pool = [...wrong, correct * 1.2, correct * 0.8, correct * 1.5, correct * 0.5, correct + (unit === '%' ? 7 : 1.3)];
  for (const w of pool) {
    if (opts.length >= 3) break;
    if (!Number.isFinite(w) || w < 0) continue;
    const s = fmt(w, unit, u);
    if (!seen.has(s)) { seen.add(s); opts.push(s); }
  }
  const all = shuffle([fmt(correct, unit, u), ...opts], rand);
  return { options: all, correctIndex: all.indexOf(fmt(correct, unit, u)) };
}

/** Independent re-computation used to validate a numeric draft before it can reach review. */
export function validateNumeric(d: Pick<Draft, 'options' | 'correct' | 'check'>): boolean {
  if (!d.check) return true;
  const shown = toNumber(d.options[d.correct[0]].replace(/x$/, '').replace(/%$/, '').replace(/[^\d.\-]/g, ''));
  if (shown === null) return false;
  const tol = d.check.unit === '%' ? 0.06 : Math.max(0.006, Math.abs(d.check.expected) * 0.0005);
  return Math.abs(shown - d.check.expected) <= tol;
}

function tabularDrafts(doc: Extracted, cfg: GenConfig, rand: () => number): Draft[] {
  const out: Draft[] = [];
  for (const sheet of doc.sheets) {
    const facts = readFacts(sheet);
    const periodCount = Math.max(1, ...Object.values(facts.metrics).map((m) => m.values.length));
    for (let p = periodCount - 1; p >= 0; p--) {
      const period = facts.periods[p];
      for (const f of F) {
        if (!f.needs.every((k) => facts.metrics[k]?.values[p] != null)) continue;
        if (f.id === 'ebitda_build' && facts.metrics.ebitda && p !== periodCount - 1) continue;
        const v: Record<string, number> = {}; f.needs.forEach((k) => (v[k] = facts.metrics[k].values[p]));
        const expected = f.compute(v);
        if (!Number.isFinite(expected) || expected < 0) continue;
        const { options, correctIndex } = buildOptions(expected, f.wrong(v), f.unit, facts.unit, rand);
        if (options.length < 4) continue;
        const rows = f.needs.map((k) => [facts.metrics[k].label, fmt(v[k], 'abs', k === 'shares' || k === 'price' ? '' : facts.unit)]);
        const cells = f.needs.map((k) => facts.metrics[k].cells[p]);
        const subs = f.needs.map((k) => `${facts.metrics[k].label} ${r2(v[k]).toLocaleString('en-IN')}`).join(', ');
        out.push({
          text: `${period ? `For ${period}, the` : 'The'} data below is taken from the sheet “${sheet.name}”. ${f.ask}`,
          type: cfg.types.includes('EXCEL_DATA') ? 'EXCEL_DATA' : 'CALCULATION',
          options, correct: [correctIndex],
          explanation: cfg.explanations ? `${f.formula}. Using ${subs}: answer = ${fmt(expected, f.unit, facts.unit)}.` : '',
          subject: cfg.subject || f.subjectHint, topic: cfg.topic || f.topic, subtopic: cfg.subtopic,
          difficulty: f.difficulty, marks: cfg.marks, estSeconds: f.difficulty === 'ADVANCED' ? 90 : 60,
          sourceDoc: doc.name, sheet: cfg.sourceRefs ? sheet.name : undefined, cellRange: cfg.sourceRefs ? cells.join(', ') : undefined,
          table: { headers: ['Particulars', period || 'Value'], rows },
          aiStatus: 'GENERATED', check: { formula: f.formula, expected: f.unit === 'abs' ? r2(expected) : f.unit === '%' ? r1(expected) : r2(expected), unit: f.unit },
        });
      }
      // growth between consecutive periods
      const rev = facts.metrics.revenue;
      if (rev && p > 0 && rev.values[p - 1] > 0) {
        const g = (rev.values[p] / rev.values[p - 1] - 1) * 100;
        if (g >= 0) {
          const { options, correctIndex } = buildOptions(g, [(1 - rev.values[p - 1] / rev.values[p]) * 100, g + 5, g / 2], '%', '', rand);
          if (options.length === 4) out.push({
            text: `Using the sheet “${sheet.name}”, what was revenue growth from ${facts.periods[p - 1] || 'the previous period'} to ${facts.periods[p] || 'the latest period'}?`,
            type: 'CALCULATION', options, correct: [correctIndex],
            explanation: cfg.explanations ? `Growth = ${r2(rev.values[p])} / ${r2(rev.values[p - 1])} − 1 = ${r1(g)}%.` : '',
            subject: cfg.subject || 'Financial Modeling', topic: cfg.topic || 'Revenue Growth', subtopic: cfg.subtopic, difficulty: 'BEGINNER', marks: cfg.marks, estSeconds: 50,
            sourceDoc: doc.name, sheet: cfg.sourceRefs ? sheet.name : undefined, cellRange: cfg.sourceRefs ? `${rev.cells[p - 1]}, ${rev.cells[p]}` : undefined,
            table: { headers: ['Particulars', facts.periods[p - 1] || 'Previous', facts.periods[p] || 'Latest'], rows: [['Revenue', fmt(rev.values[p - 1], 'abs', facts.unit), fmt(rev.values[p], 'abs', facts.unit)]] },
            aiStatus: 'GENERATED', check: { formula: 'Growth = Current / Previous − 1', expected: r1(g), unit: '%' },
          });
        }
      }
    }
    const rev = facts.metrics.revenue;
    if (rev && rev.values.length >= 3 && rev.values[0] > 0) {
      const n = rev.values.length - 1; const c = (Math.pow(rev.values[n] / rev.values[0], 1 / n) - 1) * 100;
      if (c >= 0) {
        const { options, correctIndex } = buildOptions(c, [((rev.values[n] / rev.values[0] - 1) * 100) / n, (rev.values[n] / rev.values[0] - 1) * 100, c + 4], '%', '', rand);
        if (options.length === 4) out.push({
          text: `Using the sheet “${sheet.name}”, what is the revenue CAGR over the ${n}-year period shown?`, type: 'CALCULATION', options, correct: [correctIndex],
          explanation: cfg.explanations ? `CAGR = (${r2(rev.values[n])} / ${r2(rev.values[0])})^(1/${n}) − 1 = ${r1(c)}%.` : '',
          subject: cfg.subject || 'Financial Modeling', topic: cfg.topic || 'CAGR', subtopic: cfg.subtopic, difficulty: 'ADVANCED', marks: cfg.marks, estSeconds: 90,
          sourceDoc: doc.name, sheet: cfg.sourceRefs ? sheet.name : undefined, cellRange: cfg.sourceRefs ? `${rev.cells[0]}:${rev.cells[n]}` : undefined,
          table: { headers: ['Particulars', ...(facts.periods.length === rev.values.length ? facts.periods : rev.values.map((_, i) => `Year ${i + 1}`))], rows: [['Revenue', ...rev.values.map((x) => fmt(x, 'abs', facts.unit))]] },
          aiStatus: 'GENERATED', check: { formula: 'CAGR = (End / Start)^(1/n) − 1', expected: r1(c), unit: '%' },
        });
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------- text extraction
const DEF = /^(?:The |An? )?([A-Z][A-Za-z0-9&/\-’' ]{2,60}?)(?: \([A-Z&/]{2,10}\))? (is|are|refers to|means|measures|represents|describes) (.{25,260})$/;

function sentences(text: string): string[] {
  return text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[A-Z“"(])/).map((s) => s.trim()).filter((s) => s.length >= 30 && s.length <= 340);
}

function textDrafts(doc: Extracted, cfg: GenConfig, rand: () => number): Draft[] {
  const defs: { term: string; verb: string; def: string; page: number; sentence: string }[] = [];
  const statements: { s: string; page: number }[] = [];
  for (const pg of doc.pages) {
    for (const s of sentences(pg.text)) {
      if (looksLikeInstruction(s)) continue;                 // untrusted instructions are data we refuse to act on
      const m = s.replace(/[.!?]+$/, '').match(DEF);
      if (m && !/^(This|That|It|There|These|Those|He|She|They|We|You|In|On|At|For|If|When)$/.test(m[1].trim())) defs.push({ term: m[1].trim(), verb: m[2], def: m[3].trim(), page: pg.page, sentence: s });
      else if (/\b(is|are|equals?|increases?|decreases?|reduces?|includes?|excludes?)\b/.test(s) && !/\?$/.test(s)) statements.push({ s, page: pg.page });
    }
  }
  const terms = [...new Map(defs.map((d) => [d.term.toLowerCase(), d])).values()];
  const out: Draft[] = [];
  const wantTF = cfg.types.includes('TRUE_FALSE');
  const wantMcq = cfg.types.some((t) => t !== 'TRUE_FALSE');

  if (wantMcq && terms.length >= 4) {
    for (const d of terms) {
      const others = shuffle(terms.filter((t) => t.term !== d.term), rand).slice(0, 3).map((t) => t.term);
      const options = shuffle([d.term, ...others], rand);
      out.push({
        text: `Which term is best described by the following? “${d.def.charAt(0).toUpperCase() + d.def.slice(1)}.”`, type: 'SINGLE',
        options, correct: [options.indexOf(d.term)],
        explanation: cfg.explanations ? `Source text: “${d.sentence}”` : '',
        subject: cfg.subject, topic: cfg.topic || 'Concepts and Definitions', subtopic: cfg.subtopic, difficulty: 'BEGINNER', marks: cfg.marks, estSeconds: 40,
        sourceDoc: doc.name, sourcePage: cfg.sourceRefs ? d.page : undefined, aiStatus: 'GENERATED',
      });
    }
  }
  if (wantTF) {
    terms.forEach((d, i) => {
      const makeFalse = i % 2 === 1 && terms.length > 1;
      const other = terms[(i + 1) % terms.length];
      const statement = makeFalse ? `${d.term} ${other.verb} ${other.def}.` : `${d.term} ${d.verb} ${d.def}.`;
      out.push({
        text: `True or False: ${statement}`, type: 'TRUE_FALSE', options: ['True', 'False'], correct: [makeFalse ? 1 : 0],
        explanation: cfg.explanations ? (makeFalse ? `False. That description belongs to ${other.term}. Source: “${d.sentence}”` : `True. Source: “${d.sentence}”`) : '',
        subject: cfg.subject, topic: cfg.topic || 'Concepts and Definitions', subtopic: cfg.subtopic, difficulty: 'BEGINNER', marks: cfg.marks, estSeconds: 25,
        sourceDoc: doc.name, sourcePage: cfg.sourceRefs ? d.page : undefined, aiStatus: 'GENERATED',
      });
    });
    for (const st of statements.slice(0, 8)) {
      out.push({
        text: `True or False: ${st.s}`, type: 'TRUE_FALSE', options: ['True', 'False'], correct: [0],
        explanation: cfg.explanations ? 'True. The statement is taken directly from the source document.' : '',
        subject: cfg.subject, topic: cfg.topic || 'Concepts and Definitions', subtopic: cfg.subtopic, difficulty: 'INTERMEDIATE', marks: cfg.marks, estSeconds: 30,
        sourceDoc: doc.name, sourcePage: cfg.sourceRefs ? st.page : undefined, aiStatus: 'GENERATED',
      });
    }
  }
  return out;
}

// ---------------------------------------------------------------- duplicates
export const normalizeText = (s: string) => s.toLowerCase().replace(/[^a-z0-9% ]+/g, ' ').replace(/\s+/g, ' ').trim();
export function similarity(a: string, b: string): number {
  const A = new Set(normalizeText(a).split(' ')), B = new Set(normalizeText(b).split(' '));
  let inter = 0; A.forEach((w) => { if (B.has(w)) inter++; });
  return inter / (A.size + B.size - inter || 1);
}
/** Text used for duplicate detection: the question plus its data table, so the same wording over different figures is not a duplicate. */
export const dedupeKeyOf = (q: { text: string; table?: { rows: string[][] } | null }) => q.text + ' ' + (q.table ? q.table.rows.flat().join(' ') : '');
export const isDuplicate = (text: string, existing: string[], threshold = 0.9) => existing.some((e) => similarity(text, e) >= threshold);

// ---------------------------------------------------------------- pipeline
export interface GenResult {
  engine: 'deterministic-demo'; drafts: Draft[];
  rejected: { reason: string; text: string }[]; warnings: string[];
  stats: { candidates: number; schemaRejected: number; validationRejected: number; duplicates: number; injectionLines: number };
}

export function generateQuestions(doc: Extracted, cfg: GenConfig, existingTexts: string[] = []): GenResult {
  const rand = rng(hashStr(doc.name + cfg.subject + cfg.count));
  const warnings = [...doc.warnings];
  const injectionLines = doc.pages.reduce((a, p) => a + sentences(p.text).filter(looksLikeInstruction).length, 0)
    + doc.sheets.reduce((a, s) => a + s.rows.flat().filter((c) => typeof c === 'string' && looksLikeInstruction(c)).length, 0);
  if (injectionLines) warnings.push(`${injectionLines} instruction-like line(s) in the document were treated as untrusted data and ignored.`);

  let candidates = [...tabularDrafts(doc, cfg, rand), ...textDrafts(doc, cfg, rand)];
  if (cfg.difficulty !== 'MIXED') {
    const match = candidates.filter((c) => c.difficulty === cfg.difficulty);
    candidates = [...match, ...candidates.filter((c) => c.difficulty !== cfg.difficulty)];
  }
  const rejected: GenResult['rejected'] = []; const drafts: Draft[] = []; const seen: string[] = [...existingTexts];
  let schemaRejected = 0, validationRejected = 0, duplicates = 0;
  for (const c of candidates) {
    if (drafts.length >= cfg.count) break;
    const parsed = draftSchema.safeParse(c);
    if (!parsed.success) { schemaRejected++; rejected.push({ reason: 'Failed structured-output validation: ' + parsed.error.issues[0]?.message, text: String(c.text).slice(0, 120) }); continue; }
    if (!validateNumeric(parsed.data)) { validationRejected++; rejected.push({ reason: 'Correct answer did not match deterministic re-computation', text: c.text.slice(0, 120) }); continue; }
    const dedupeKey = dedupeKeyOf(c);
    if (isDuplicate(dedupeKey, seen)) { duplicates++; rejected.push({ reason: 'Duplicate of an existing or already generated question', text: c.text.slice(0, 120) }); continue; }
    seen.push(dedupeKey);
    drafts.push({ ...parsed.data, aiStatus: parsed.data.check ? 'VALIDATED' : 'GENERATED' });
  }
  if (!drafts.length) warnings.push('No questions could be generated from this document with the selected configuration. Tabular files need labelled financial line items; text files need definitional sentences.');
  return { engine: 'deterministic-demo', drafts, rejected, warnings, stats: { candidates: candidates.length, schemaRejected, validationRejected, duplicates, injectionLines } };
}
