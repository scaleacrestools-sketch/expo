// Seeded SAMPLE data for DEMO_MODE. Every record created here is flagged `sample: true`
// (or lives in a collection that the UI labels as sample data). Names, companies and
// outcomes are fictional. Timestamps are generated relative to "now" so that access
// windows, countdowns and reminders are live when the preview is opened.
import type {
  Application, AssessmentResult, Attempt, Booking, Company, DemoDB, Difficulty, Enrollment, Job, Payment,
  ProctoringEvent, QuestionOutcome, Role, SecurityReview, Student,
} from '@/types';
import { BLUEPRINT_SUBJECTS } from '@/config/app';
import { BUILTIN_PERMISSIONS, ROLE_DESCRIPTION, ROLE_LABEL } from '@/config/permissions';
import { DEFAULT_BLUEPRINTS, DEFAULT_CRM_STAGES, DEFAULT_RULES, DEFAULT_SETTINGS, DEFAULT_TAGS, DEFAULT_TEMPLATES } from '@/config/defaults';
import { allocate, categoryFor } from '@/features/assessments/engine';
import { fire, processQueue } from '@/features/automation/engine';
import { hashStr, rng } from '@/lib/utils';
import { refreshStudent } from './lifecycle';

export const DB_VERSION = 6;
const H = 3600_000, D = 24 * H;

const TOPICS: Record<string, string[]> = {
  'Accounting and Finance Fundamentals': ['Cash Flow Statement', 'Working Capital', 'Deferred Tax', 'Three-statement Linkage', 'Return Ratios', 'Leases'],
  'Financial Modeling': ['Debt Schedule', 'Circularity', 'Free Cash Flow', 'Scenario Analysis', 'LBO Returns', 'Excel Functions'],
  'Equity Research': ['Enterprise Value', 'Valuation Multiples', 'Target Price', 'Earnings Quality', 'Justified Multiples', 'Sector Valuation'],
  'Investment Banking': ['Accretion / Dilution', 'Sale Process', 'IPO Process', 'Purchase Accounting', 'Leveraged Buyouts', 'Synergies'],
  'Valuation': ['WACC', 'Terminal Value', 'Beta', 'Trading Comparables', 'Equity Bridge'],
  'Practical Finance and AI': ['Capital Budgeting', 'AI in Finance', 'Case Study: Covenant Test', 'Growth Metrics', 'Break-even Analysis'],
};

/** Synthetic sample result whose aggregates are internally consistent (outcomes sum to the totals). */
export function sampleResult(id: string, aid: string, targetPct: number, submittedAt: number, bias: Record<string, number> = {}): AssessmentResult {
  const rand = rng(hashStr(id));
  const outcomes: QuestionOutcome[] = [];
  const diffs: Difficulty[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
  let n = 0;
  for (const { subject, count } of BLUEPRINT_SUBJECTS) {
    const quota = allocate(count, [20, 50, 30]);
    const subjectPct = Math.min(98, Math.max(8, targetPct + (bias[subject] ?? (rand() - 0.5) * 24)));
    diffs.forEach((d, di) => {
      for (let k = 0; k < quota[di]; k++) {
        n++;
        const pCorrect = Math.min(0.98, Math.max(0.03, subjectPct / 100 + (d === 'BEGINNER' ? 0.15 : d === 'ADVANCED' ? -0.18 : 0)));
        const r = rand();
        const outcome = r < pCorrect ? 'CORRECT' : r < pCorrect + (1 - pCorrect) * 0.82 ? 'INCORRECT' : 'UNANSWERED';
        outcomes.push({ n, qid: `SAMPLE-${n}`, version: 1, subject, topic: TOPICS[subject][(n + k) % TOPICS[subject].length], difficulty: d, outcome, marks: 2, awarded: outcome === 'CORRECT' ? 2 : 0 });
      }
    });
  }
  const bucket = (key: string, items: QuestionOutcome[]) => {
    const correct = items.filter((o) => o.outcome === 'CORRECT').length, incorrect = items.filter((o) => o.outcome === 'INCORRECT').length;
    return { key, total: items.length, correct, incorrect, unanswered: items.length - correct - incorrect, pct: Math.round((correct / items.length) * 1000) / 10 };
  };
  const correct = outcomes.filter((o) => o.outcome === 'CORRECT').length, incorrect = outcomes.filter((o) => o.outcome === 'INCORRECT').length;
  const scorePct = Math.round((correct / outcomes.length) * 1000) / 10;
  const timeTakenSec = 1500 + Math.floor(rand() * 1150);
  return {
    attemptId: aid, candidateId: id, startedAt: new Date(submittedAt - timeTakenSec * 1000).toISOString(), submittedAt: new Date(submittedAt).toISOString(), timeTakenSec,
    totalQuestions: outcomes.length, correct, incorrect, unanswered: outcomes.length - correct - incorrect, totalMarks: outcomes.length * 2, marksAwarded: correct * 2, scorePct,
    bySubject: BLUEPRINT_SUBJECTS.map((s) => bucket(s.subject, outcomes.filter((o) => o.subject === s.subject))),
    byDifficulty: diffs.map((d) => bucket(d, outcomes.filter((o) => o.difficulty === d))),
    outcomes, category: categoryFor(scorePct, DEFAULT_SETTINGS.assessment.categories), autoSubmitted: false, late: false, resultToken: 'sample',
  };
}

type Scn = 'PENDING' | 'FAILED' | 'AVAILABLE' | 'IN_PROGRESS' | 'EXPIRED' | 'DONE' | 'REVIEW' | 'REFUNDED';
interface Spec {
  name: string; city: string; state: string; type: Student['candidateType']; q: string; org: string; role?: string; exp?: number; ctc?: number; ectc?: number;
  dom: string[]; src: Student['leadSource']; scn: Scn; ago: number; /* hours since registration */ score?: number;
  stage?: 'BOOKED' | 'COUNSELLED' | 'ENROLLED' | 'TRAINING' | 'TRAINED' | 'READY' | 'INTERVIEW' | 'OFFER' | 'PLACED'; phone?: string;
}
const W = 'WORKING_PROFESSIONAL', S = 'STUDENT', F = 'FRESHER';
const IB = 'Investment Banking', ER = 'Equity Research', FM = 'Financial Modeling', FA = 'Financial Analysis', VAL = 'Valuation', AI = 'AI in Finance', PM = 'Portfolio Management';

const SPECS: Spec[] = [
  { name: 'Aarav Mehta', city: 'Mumbai', state: 'Maharashtra', type: W, q: 'MBA Finance', org: 'Sample Global Services', role: 'IB Operations Analyst', exp: 3, ctc: 8, ectc: 18, dom: [IB, FM], src: 'META_ADS', scn: 'AVAILABLE', ago: 2 },
  { name: 'Ishita Rao', city: 'Bengaluru', state: 'Karnataka', type: S, q: 'BCom', org: 'Sample University, Bengaluru', dom: [ER, FA], src: 'ORGANIC', scn: 'PENDING', ago: 1 },
  { name: 'Rohan Kulkarni', city: 'Pune', state: 'Maharashtra', type: F, q: 'BBA', org: 'Sample College of Commerce, Pune', dom: [FM], src: 'GOOGLE_ADS', scn: 'PENDING', ago: 20 },
  { name: 'Sneha Iyer', city: 'Chennai', state: 'Tamil Nadu', type: W, q: 'CA', org: 'Sample Audit LLP', role: 'Audit Senior', exp: 4, ctc: 11, ectc: 20, dom: [VAL, IB], src: 'LINKEDIN_ADS', scn: 'FAILED', ago: 5 },
  { name: 'Kabir Malhotra', city: 'Delhi', state: 'Delhi', type: S, q: 'MBA Finance', org: 'Sample Institute of Management, Delhi', dom: [IB, ER], src: 'META_ADS', scn: 'AVAILABLE', ago: 9 },
  { name: 'Ananya Deshpande', city: 'Mumbai', state: 'Maharashtra', type: F, q: 'BCom', org: 'Sample College, Mumbai', dom: [FA, AI], src: 'REFERRAL', scn: 'AVAILABLE', ago: 21.5 },
  { name: 'Vikrant Shetty', city: 'Hyderabad', state: 'Telangana', type: W, q: 'MBA Finance', org: 'Sample Bank Operations', role: 'Reconciliation Analyst', exp: 2, ctc: 6.5, ectc: 12, dom: [ER], src: 'GOOGLE_ADS', scn: 'IN_PROGRESS', ago: 6 },
  { name: 'Meera Nambiar', city: 'Kochi', state: 'Kerala', type: S, q: 'CFA Level 1 Candidate', org: 'Sample University, Kochi', dom: [PM, ER], src: 'ORGANIC', scn: 'EXPIRED', ago: 52 },
  { name: 'Devansh Agarwal', city: 'Jaipur', state: 'Rajasthan', type: F, q: 'BBA', org: 'Sample University, Jaipur', dom: [FM, VAL], src: 'META_ADS', scn: 'EXPIRED', ago: 80 },
  { name: 'Priya Venkatesh', city: 'Chennai', state: 'Tamil Nadu', type: W, q: 'MBA Finance', org: 'Sample KPO', role: 'Research Associate', exp: 3, ctc: 9, ectc: 16, dom: [ER, FM], src: 'LINKEDIN_ADS', scn: 'DONE', ago: 30, score: 86 },
  { name: 'Arjun Bhatia', city: 'Gurugram', state: 'Haryana', type: W, q: 'CA', org: 'Sample Advisory', role: 'Financial Analyst', exp: 5, ctc: 14, ectc: 24, dom: [IB, VAL], src: 'LINKEDIN_ADS', scn: 'DONE', ago: 26 * 24, score: 88, stage: 'PLACED' },
  { name: 'Nidhi Saxena', city: 'Noida', state: 'Uttar Pradesh', type: F, q: 'MBA Finance', org: 'Sample Business School, Noida', dom: [FM, FA], src: 'META_ADS', scn: 'DONE', ago: 40, score: 67 },
  { name: 'Siddharth Jain', city: 'Indore', state: 'Madhya Pradesh', type: S, q: 'BCom', org: 'Sample College, Indore', dom: [FA], src: 'GOOGLE_ADS', scn: 'DONE', ago: 44, score: 41 },
  { name: 'Tanvi Kapoor', city: 'Mumbai', state: 'Maharashtra', type: W, q: 'MBA Finance', org: 'Sample Fund Services', role: 'Fund Accounting Analyst', exp: 2, ctc: 7, ectc: 14, dom: [ER, PM], src: 'META_ADS', scn: 'REVIEW', ago: 28, score: 91 },
  { name: 'Harsh Vardhan', city: 'Lucknow', state: 'Uttar Pradesh', type: F, q: 'BBA', org: 'Sample University, Lucknow', dom: [IB], src: 'ORGANIC', scn: 'REVIEW', ago: 50, score: 74 },
  { name: 'Ritika Banerjee', city: 'Kolkata', state: 'West Bengal', type: W, q: 'CA Inter', org: 'Sample Consulting', role: 'Accounts Executive', exp: 3, ctc: 5.5, ectc: 10, dom: [FA, FM], src: 'GOOGLE_ADS', scn: 'DONE', ago: 3 * 24, score: 58, stage: 'BOOKED' },
  { name: 'Yash Thakkar', city: 'Ahmedabad', state: 'Gujarat', type: S, q: 'MBA Finance', org: 'Sample Institute, Ahmedabad', dom: [IB, FM], src: 'META_ADS', scn: 'DONE', ago: 4 * 24, score: 72, stage: 'COUNSELLED' },
  { name: 'Pooja Reddy', city: 'Hyderabad', state: 'Telangana', type: W, q: 'MBA Finance', org: 'Sample Shared Services', role: 'FP&A Analyst', exp: 4, ctc: 10, ectc: 17, dom: [FM, VAL], src: 'LINKEDIN_ADS', scn: 'DONE', ago: 6 * 24, score: 64, stage: 'ENROLLED' },
  { name: 'Aditya Pillai', city: 'Thiruvananthapuram', state: 'Kerala', type: F, q: 'BCom', org: 'Sample College, Thiruvananthapuram', dom: [ER], src: 'ORGANIC', scn: 'DONE', ago: 35 * 24, score: 55, stage: 'TRAINING' },
  { name: 'Shreya Ghosh', city: 'Kolkata', state: 'West Bengal', type: W, q: 'MBA Finance', org: 'Sample Brokerage', role: 'Dealing Assistant', exp: 2, ctc: 6, ectc: 12, dom: [ER, FA], src: 'META_ADS', scn: 'DONE', ago: 110 * 24, score: 62, stage: 'READY' },
  { name: 'Karan Oberoi', city: 'Chandigarh', state: 'Chandigarh', type: W, q: 'CFA Level 2 Candidate', org: 'Sample Wealth', role: 'Investment Analyst', exp: 4, ctc: 12, ectc: 20, dom: [ER, PM], src: 'REFERRAL', scn: 'DONE', ago: 14 * 24, score: 83, stage: 'INTERVIEW' },
  { name: 'Lavanya Krishnan', city: 'Bengaluru', state: 'Karnataka', type: W, q: 'MBA Finance', org: 'Sample Analytics', role: 'Senior Analyst', exp: 5, ctc: 13, ectc: 22, dom: [FM, AI], src: 'LINKEDIN_ADS', scn: 'DONE', ago: 20 * 24, score: 90, stage: 'OFFER' },
  { name: 'Manav Sethi', city: 'Delhi', state: 'Delhi', type: F, q: 'MBA Finance', org: 'Sample School of Business, Delhi', dom: [IB], src: 'GOOGLE_ADS', scn: 'DONE', ago: 120 * 24, score: 61, stage: 'PLACED' },
  { name: 'Zoya Khan', city: 'Bhopal', state: 'Madhya Pradesh', type: S, q: 'BBA', org: 'Sample University, Bhopal', dom: [FA, AI], src: 'META_ADS', scn: 'REFUNDED', ago: 70 },
  { name: 'Nikhil Joshi', city: 'Nagpur', state: 'Maharashtra', type: W, q: 'BCom', org: 'Sample Manufacturing', role: 'Accountant', exp: 6, ctc: 6, ectc: 11, dom: [FA, FM], src: 'GOOGLE_ADS', scn: 'DONE', ago: 60, score: 48 },
  { name: 'Diya Menon', city: 'Bengaluru', state: 'Karnataka', type: S, q: 'MBA Finance', org: 'Sample Institute, Bengaluru', dom: [ER, VAL], src: 'ORGANIC', scn: 'DONE', ago: 5 * 24, score: 79, stage: 'COUNSELLED' },
  { name: 'Raghav Chawla', city: 'Ludhiana', state: 'Punjab', type: F, q: 'BCom', org: 'Sample College, Ludhiana', dom: [FM], src: 'META_ADS', scn: 'PENDING', ago: 3, phone: '9812340000' },
  { name: 'Simran Gill', city: 'Amritsar', state: 'Punjab', type: W, q: 'MBA Finance', org: 'Sample Insurance', role: 'Underwriting Analyst', exp: 3, ctc: 7.5, ectc: 13, dom: [FA, VAL], src: 'LINKEDIN_ADS', scn: 'AVAILABLE', ago: 14 },
  { name: 'Om Prakash Nair', city: 'Kozhikode', state: 'Kerala', type: W, q: 'CA', org: 'Sample Corporate Finance', role: 'Assistant Manager', exp: 6, ctc: 16, ectc: 26, dom: [IB, VAL], src: 'REFERRAL', scn: 'DONE', ago: 8 * 24, score: 84, stage: 'READY' },
  { name: 'Tara Fernandes', city: 'Panaji', state: 'Goa', type: S, q: 'BCom', org: 'Sample College, Panaji', dom: [FA], src: 'ORGANIC', scn: 'DONE', ago: 9 * 24, score: 52, stage: 'ENROLLED' },
  { name: 'Varun Tiwari', city: 'Patna', state: 'Bihar', type: F, q: 'MBA Finance', org: 'Sample University, Patna', dom: [ER, IB], src: 'META_ADS', scn: 'DONE', ago: 36, score: 70 },
  { name: 'Gauri Patil', city: 'Nashik', state: 'Maharashtra', type: W, q: 'BCom', org: 'Sample Capital Markets Ops', role: 'Settlements Analyst', exp: 3, ctc: 6.8, ectc: 13, dom: [IB, ER], src: 'GOOGLE_ADS', scn: 'DONE', ago: 2 * 24, score: 76 },
  { name: 'Faizan Ahmed', city: 'Hyderabad', state: 'Telangana', type: S, q: 'BBA', org: 'Sample University, Hyderabad', dom: [AI, FM], src: 'META_ADS', scn: 'FAILED', ago: 28 },
  { name: 'Bhavna Solanki', city: 'Surat', state: 'Gujarat', type: F, q: 'BCom', org: 'Sample College, Surat', dom: [FA], src: 'GOOGLE_ADS', scn: 'PENDING', ago: 46 },
  { name: 'Jatin Arora', city: 'Gurugram', state: 'Haryana', type: W, q: 'MBA Finance', org: 'Sample Research', role: 'Research Analyst', exp: 2, ctc: 8.5, ectc: 15, dom: [ER], src: 'LINKEDIN_ADS', scn: 'DONE', ago: 12 * 24, score: 81, stage: 'INTERVIEW' },
  { name: 'Esha Trivedi', city: 'Vadodara', state: 'Gujarat', type: S, q: 'MBA Finance', org: 'Sample University, Vadodara', dom: [VAL, FM], src: 'ORGANIC', scn: 'DONE', ago: 7 * 24, score: 66, stage: 'BOOKED' },
];

const SOURCE_UTM: Record<string, { utm_source: string; utm_medium: string; utm_campaign: string }> = {
  META_ADS: { utm_source: 'facebook', utm_medium: 'paid_social', utm_campaign: 'career_assessment_59_prospecting' },
  GOOGLE_ADS: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'finance_career_search' },
  LINKEDIN_ADS: { utm_source: 'linkedin', utm_medium: 'paid_social', utm_campaign: 'working_professionals_ib' },
  ORGANIC: { utm_source: 'organic', utm_medium: 'seo', utm_campaign: '' },
  REFERRAL: { utm_source: 'referral', utm_medium: 'student_referral', utm_campaign: 'refer_a_friend' },
};

export function seedDB(now = Date.now()): DemoDB {
  const iso = (t: number) => new Date(t).toISOString();
  const db: DemoDB = {
    version: DB_VERSION, seededAt: iso(now),
    students: [], payments: [], attempts: [], questions: [], questionsLoaded: false,
    documents: [
      { id: 'doc_s1', name: 'sample-company-model.xlsx', sizeBytes: 6531, format: 'XLSX', uploadedAt: iso(now - 6 * D), uploadedBy: 'Demo Admin', status: 'GENERATED', preview: '[Income Statement]\nParticulars (₹ Cr) | FY2023 | FY2024 | FY2025\nRevenue | 800 | 920 | 1150\nCOGS | 480 | 540 | 667', tables: 3, generated: 12 },
      { id: 'doc_s2', name: 'sample-valuation-notes.txt', sizeBytes: 1294, format: 'TXT', uploadedAt: iso(now - 4 * D), uploadedBy: 'Demo Admin', status: 'GENERATED', preview: 'Finsckool Study Notes - Valuation Basics…', pages: 1, generated: 7, warnings: ['1 instruction-like line(s) in the document were treated as untrusted data and ignored.'] },
    ],
    events: [], reviews: [], notifications: [], templates: structuredClone(DEFAULT_TEMPLATES), rules: structuredClone(DEFAULT_RULES),
    tags: structuredClone(DEFAULT_TAGS), tagHistory: [],
    counsellors: [
      { id: 'c_1', name: 'Demo Counsellor', email: 'counsellor@demo.finsckool.test', active: true },
      { id: 'c_2', name: 'Sample Counsellor B', email: 'counsellor.b@demo.finsckool.test', active: true },
      { id: 'c_3', name: 'Sample Counsellor C', email: 'counsellor.c@demo.finsckool.test', active: true },
    ],
    bookings: [], followUps: [], enrollments: [], projects: [], companies: [], jobs: [], applications: [],
    audit: [], campaigns: [
      { id: 'cmp_1', name: 'Career Assessment ₹59 – Prospecting', source: 'META_ADS', spendPaise: 42_000_00, budgetPaise: 60_000_00, leads: 610, targetCplPaise: 80_00 },
      { id: 'cmp_2', name: 'Finance Career Search', source: 'GOOGLE_ADS', spendPaise: 28_500_00, budgetPaise: 40_000_00, leads: 290, targetCplPaise: 110_00 },
      { id: 'cmp_3', name: 'Working Professionals – IB', source: 'LINKEDIN_ADS', spendPaise: 19_800_00, budgetPaise: 25_000_00, leads: 96, targetCplPaise: 220_00 },
    ],
    staff: [
      { id: 'staff_super', name: 'Demo Super Admin', email: 'superadmin@demo.finsckool.test', role: 'SUPER_ADMIN', active: true, mfa: true, lastLogin: iso(now - 2 * H), sessions: [{ id: 'ses_s1', device: 'Chrome on macOS', location: 'Mumbai, IN', at: iso(now - 2 * H) }] },
      { id: 'staff_admin', name: 'Demo Admin', email: 'admin@demo.finsckool.test', role: 'ADMIN', active: true, mfa: true, lastLogin: iso(now - 5 * H), teamId: 'team_ops', sessions: [{ id: 'ses_a1', device: 'Chrome on Windows', location: 'Mumbai, IN', at: iso(now - 5 * H) }] },
      { id: 'staff_content', name: 'Demo Content Manager', email: 'content@demo.finsckool.test', role: 'CONTENT_MANAGER', active: true, mfa: false },
      { id: 'staff_assess', name: 'Demo Assessment Manager', email: 'assessments@demo.finsckool.test', role: 'ASSESSMENT_MANAGER', active: true, mfa: false },
      { id: 'staff_security', name: 'Demo Security Reviewer', email: 'security@demo.finsckool.test', role: 'SECURITY_REVIEWER', active: true, mfa: true },
      { id: 'c_1', name: 'Demo Counsellor', email: 'counsellor@demo.finsckool.test', role: 'COUNSELLOR', active: true, mfa: false, lastLogin: iso(now - 26 * H) },
      { id: 'staff_trainer', name: 'Demo Trainer', email: 'trainer@demo.finsckool.test', role: 'TRAINER', active: true, mfa: false },
      { id: 'staff_placement', name: 'Demo Placement Manager', email: 'placements@demo.finsckool.test', role: 'PLACEMENT_MANAGER', active: true, mfa: false },
      { id: 'co_1', name: 'Demo Employer', email: 'hr@demo-employer.test', role: 'EMPLOYER', active: true, mfa: false },
    ],
    blueprints: structuredClone(DEFAULT_BLUEPRINTS), crmStages: [...DEFAULT_CRM_STAGES], settings: structuredClone(DEFAULT_SETTINGS), trackingEvents: [],
    roles: (Object.keys(BUILTIN_PERMISSIONS) as Role[]).filter((r) => r !== 'STUDENT' && r !== 'EMPLOYER').map((r) => ({ id: `role_${r.toLowerCase()}`, name: ROLE_LABEL[r], description: ROLE_DESCRIPTION[r], builtIn: true, base: r, permissions: structuredClone(BUILTIN_PERMISSIONS[r]) })),
    teams: [
      { id: 'team_ops', name: 'Assessment Operations', purpose: 'Assessments, question bank and results', leadId: 'staff_admin', memberIds: ['staff_admin', 'staff_assess', 'staff_content'] },
      { id: 'team_security', name: 'Examination Security', purpose: 'Proctoring review and reassessment decisions', leadId: 'staff_security', memberIds: ['staff_security'] },
      { id: 'team_careers', name: 'Career Services', purpose: 'Counselling, training and placement', leadId: 'c_1', memberIds: ['c_1', 'staff_trainer', 'staff_placement'] },
    ],
    products: [
      { id: 'prod_fca', kind: 'ASSESSMENT', name: 'Finance Career Assessment', description: '50 questions, 45 minutes, one attempt, 24-hour access after verified payment.', pricePaise: DEFAULT_SETTINGS.payment.assessmentFeePaise, status: 'ACTIVE', meta: 'Default assessment' },
      { id: 'prod_accel', kind: 'TRAINING', name: '90-Day Finance Career Accelerator', description: 'Optional upskilling programme recommended from assessment results.', pricePaise: null, status: 'DRAFT', meta: 'Fee not approved yet' },
      { id: 'path_foundation', kind: 'PATHWAY', name: 'Foundation development', description: 'Below 60%. Core concepts first, then role-specific preparation.', pricePaise: null, status: 'ACTIVE', meta: 'Score below 60%' },
      { id: 'path_upskill', kind: 'PATHWAY', name: 'Targeted technical upskilling', description: '60% to 79%. Close specific gaps, then technical screening.', pricePaise: null, status: 'ACTIVE', meta: 'Score 60% to 79%' },
      { id: 'path_screening', kind: 'PATHWAY', name: 'Technical and placement screening', description: '80% and above. Practical assignment, technical interview, employer screening.', pricePaise: null, status: 'ACTIVE', meta: 'Score 80% and above' },
    ],
    accessLogs: [
      { id: 'al_1', at: iso(now - 2 * H), actor: 'Demo Super Admin', role: 'Super Admin', event: 'LOGIN', detail: 'Signed in with MFA' },
      { id: 'al_2', at: iso(now - 5 * H), actor: 'Demo Admin', role: 'Admin', event: 'LOGIN', detail: 'Signed in with MFA' },
      { id: 'al_3', at: iso(now - 9 * H), actor: 'Demo Content Manager', role: 'Content Manager', event: 'PERMISSION_DENIED', detail: 'Tried to open Proctoring Reviews' },
      { id: 'al_4', at: iso(now - 26 * H), actor: 'Demo Counsellor', role: 'Counsellor', event: 'LOGIN', detail: 'Signed in' },
      { id: 'al_5', at: iso(now - 30 * H), actor: 'trainer@demo.finsckool.test', role: 'Trainer', event: 'FAILED_LOGIN', detail: 'Wrong one-time code' },
      { id: 'al_6', at: iso(now - 49 * H), actor: 'Demo Security Reviewer', role: 'Security Reviewer', event: 'LOGOUT', detail: 'Session ended' },
    ],
  };

  const companies: Company[] = [
    { id: 'co_1', name: 'Sample Capital Advisors', industry: 'Investment Banking', website: 'https://example.com', hrName: 'Demo Employer', email: 'hr@demo-employer.test', phone: '9000000001', status: 'ACTIVE', sample: true },
    { id: 'co_2', name: 'Sample Equity Research LLP', industry: 'Equity Research', website: 'https://example.org', hrName: 'Sample HR Contact', email: 'talent@sample-research.test', phone: '9000000002', status: 'ACTIVE', sample: true },
    { id: 'co_3', name: 'Sample Valuation Partners', industry: 'Valuation Advisory', website: 'https://example.net', hrName: 'Sample HR Contact', email: 'careers@sample-valuation.test', phone: '9000000003', status: 'IN_DISCUSSION', sample: true },
    { id: 'co_4', name: 'Sample FP&A Services', industry: 'Financial Planning and Analysis', website: 'https://example.com', hrName: 'Sample HR Contact', email: 'people@sample-fpa.test', phone: '9000000004', status: 'PROSPECT', sample: true },
  ];
  const jobs: Job[] = [
    { id: 'job_1', companyId: 'co_1', title: 'Investment Banking Analyst', description: 'Support live M&A and fundraising mandates: financial models, valuation and pitch materials.', skills: ['Financial Modeling', 'Valuation', 'Pitch Books'], minExperience: 0, location: 'Mumbai', salaryMin: 8, salaryMax: 14, deadline: iso(now + 20 * D), status: 'OPEN' },
    { id: 'job_2', companyId: 'co_2', title: 'Equity Research Associate', description: 'Build and maintain company models, write research notes and support the lead analyst.', skills: ['Equity Research', 'Financial Modeling', 'Report Writing'], minExperience: 1, location: 'Bengaluru', salaryMin: 7, salaryMax: 12, deadline: iso(now + 12 * D), status: 'OPEN' },
    { id: 'job_3', companyId: 'co_3', title: 'Valuation Analyst', description: 'DCF, trading and transaction comparables for financial reporting and deal advisory.', skills: ['DCF', 'Comparable Analysis', 'Excel'], minExperience: 1, location: 'Gurugram', salaryMin: 7, salaryMax: 11, deadline: iso(now + 30 * D), status: 'OPEN' },
    { id: 'job_4', companyId: 'co_1', title: 'Associate, Corporate Finance', description: 'Lead execution workstreams on mid-market transactions.', skills: ['M&A', 'Financial Modeling', 'Due Diligence'], minExperience: 3, location: 'Mumbai', salaryMin: 16, salaryMax: 24, deadline: iso(now + 9 * D), status: 'ON_HOLD' },
    { id: 'job_5', companyId: 'co_4', title: 'FP&A Analyst', description: 'Budgeting, forecasting and management reporting.', skills: ['Financial Analysis', 'Excel', 'Forecasting'], minExperience: 0, location: 'Pune', salaryMin: 5, salaryMax: 8, deadline: iso(now - 3 * D), status: 'CLOSED' },
  ];
  db.companies = companies; db.jobs = jobs;

  SPECS.forEach((sp, i) => {
    const id = i === 0 ? 'FSK-DEMO-0001' : `FSK-2611-${10231 + i * 137}`;
    const rand = rng(hashStr(id));
    const reg = now - sp.ago * H;
    const email = sp.name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com';
    const utm = SOURCE_UTM[sp.src];
    const touch = { ...utm, landingPage: '/assessment', referrer: sp.src === 'ORGANIC' ? 'https://www.google.com/' : '', capturedAt: iso(reg - 6 * 60_000), ...(sp.src === 'META_ADS' ? { fbclid: 'sample_fbclid' } : sp.src === 'GOOGLE_ADS' ? { gclid: 'sample_gclid' } : {}) };
    const s: Student = {
      id, name: sp.name, email, phone: sp.phone ?? `9${String(100000000 + Math.floor(rand() * 899999999)).slice(0, 9)}`, city: sp.city, state: sp.state,
      candidateType: sp.type, qualification: sp.q,
      college: sp.type === W ? undefined : sp.org, graduationYear: sp.type === S ? 2027 : sp.type === F ? 2026 : 2026 - (sp.exp ?? 2) - 1,
      company: sp.type === W ? sp.org : undefined, designation: sp.role, experienceYears: sp.exp, currentCtc: sp.ctc, expectedCtc: sp.ectc ?? (sp.type === W ? undefined : 6 + Math.round(rand() * 4)),
      domains: sp.dom, careerGoals: sp.type === W ? `Move into a core ${sp.dom[0].toLowerCase()} role within 12 months.` : `Start my career in ${sp.dom[0].toLowerCase()}.`,
      preferredIndustry: 'Financial Services', knowledgeLevel: sp.score && sp.score >= 80 ? 'Advanced' : sp.type === W ? 'Intermediate' : 'Basic', previousTraining: sp.score && sp.score > 75 ? 'Self-study and an online financial modeling course' : 'None',
      leadSource: sp.src, firstTouch: touch, lastTouch: touch,
      paymentStatus: 'PENDING', assessmentStatus: 'NOT_AVAILABLE', securityStatus: 'NA',
      crmStage: 'Payment Pending', priority: sp.score && sp.score >= 80 ? 'HIGH' : sp.type === W ? 'MEDIUM' : 'LOW',
      counsellorId: sp.scn === 'DONE' || sp.scn === 'REVIEW' ? db.counsellors[i % 3].id : undefined,
      tags: [], notes: [], consents: { terms: true, proctoring: true, marketing: i % 3 !== 0, employerSharing: !!sp.stage && ['READY', 'INTERVIEW', 'OFFER', 'PLACED'].includes(sp.stage), trainingDisclosure: true, at: iso(reg) },
      createdAt: iso(reg), lastActivityAt: iso(reg), sample: true,
    };
    db.students.push(s);
    fire(db, 'REGISTRATION_COMPLETED', s, reg);

    const fee = 5900;
    const pay = (status: Payment['status'], at: number): Payment => ({ id: `pay_s${i}_${status[0]}`, orderId: `order_SAMPLE${1000 + i}`, studentId: id, purpose: 'ASSESSMENT', amountPaise: fee, status, method: 'UPI', gatewayPaymentId: status === 'CREATED' ? undefined : `pay_SAMPLE${5000 + i}`, createdAt: iso(at), capturedAt: status === 'CAPTURED' || status === 'REFUNDED' ? iso(at) : undefined, simulated: true });

    if (sp.scn === 'PENDING') { db.payments.push(pay('CREATED', reg + 4 * 60_000)); return; }
    if (sp.scn === 'FAILED') { s.paymentStatus = 'FAILED'; db.payments.push(pay('FAILED', reg + 5 * 60_000)); s.lastActivityAt = iso(reg + 5 * 60_000); return; }

    const paidAt = reg + 8 * 60_000;
    s.paymentStatus = 'SUCCESS'; s.assessmentStatus = 'AVAILABLE';
    s.access = { token: 'sample', start: iso(paidAt), expiry: iso(paidAt + 24 * H), extensions: [] };
    db.payments.push(pay('CAPTURED', paidAt)); s.lastActivityAt = iso(paidAt);
    fire(db, 'PAYMENT_SUCCESS', s, paidAt);

    if (sp.scn === 'REFUNDED') {
      s.paymentStatus = 'REFUNDED'; s.assessmentStatus = 'NOT_AVAILABLE'; s.access = undefined;
      const p = db.payments[db.payments.length - 1]; p.status = 'REFUNDED'; p.refundedAt = iso(paidAt + 5 * H); p.refundReason = 'Candidate requested a refund before starting the assessment (sample).';
      s.lastActivityAt = p.refundedAt; return;
    }
    if (sp.scn === 'AVAILABLE') return;
    if (sp.scn === 'EXPIRED') { s.assessmentStatus = 'EXPIRED'; fire(db, 'ACCESS_EXPIRED', s, paidAt + 24 * H); s.lastActivityAt = iso(paidAt + 24 * H); return; }

    const aid = `ATT-SAMPLE-${100 + i}`;
    s.attemptId = aid;
    if (sp.scn === 'IN_PROGRESS') {
      const st = now - 14 * 60_000;
      s.assessmentStatus = 'IN_PROGRESS'; s.lastActivityAt = iso(now - 60_000);
      db.attempts.push({ id: aid, studentId: id, token: 'sample', questions: [], answers: {}, marked: [], visited: [], startedAt: iso(st), deadline: iso(st + 45 * 60_000), status: 'IN_PROGRESS', lastSavedAt: iso(now - 60_000), sample: true });
      db.events.push({ id: `ev_${i}_1`, attemptId: aid, studentId: id, at: iso(now - 6 * 60_000), type: 'FOCUS_LOSS', severity: 'LOW', detail: 'Window lost focus for 3 seconds', source: 'BROWSER' });
      return;
    }

    // completed attempts
    const submitted = Math.min(now - 30 * 60_000, paidAt + (2 + rand() * 9) * H);
    const result = sampleResult(id, aid, sp.score!, submitted);
    s.assessmentStatus = 'COMPLETED'; s.scorePct = result.scorePct; s.securityStatus = sp.scn === 'REVIEW' ? 'UNDER_REVIEW' : 'CLEAR'; s.lastActivityAt = iso(submitted);
    const attempt: Attempt = { id: aid, studentId: id, token: 'sample', questions: [], answers: {}, marked: [], visited: [], startedAt: result.startedAt, deadline: iso(Date.parse(result.startedAt) + 45 * 60_000), status: 'SUBMITTED', lastSavedAt: result.submittedAt, result, sample: true, deviceCheck: { browser: 'pass', os: 'pass', network: 'pass', webcam: 'pass', microphone: 'pass', fullscreen: 'pass' } };
    db.attempts.push(attempt);
    fire(db, 'TEST_COMPLETED', s, submitted);

    const st = Date.parse(result.startedAt);
    const ev = (m: number, type: string, severity: ProctoringEvent['severity'], detail: string, source: ProctoringEvent['source'] = 'BROWSER') => db.events.push({ id: `ev_${i}_${db.events.length}`, attemptId: aid, studentId: id, at: iso(st + m * 60_000), type, severity, detail, source });
    if (sp.scn === 'REVIEW') {
      if (sp.name.startsWith('Tanvi')) {
        ev(4, 'TAB_SWITCH', 'MEDIUM', 'Page hidden for 11 seconds'); ev(9, 'TAB_SWITCH', 'MEDIUM', 'Page hidden for 24 seconds'); ev(12, 'FULLSCREEN_EXIT', 'MEDIUM', 'Exited full screen');
        ev(17, 'MULTIPLE_FACES', 'HIGH', 'Sample AI flag: second face detected for ~6 seconds (not verified)', 'AI_SAMPLE'); ev(22, 'TAB_SWITCH', 'MEDIUM', 'Page hidden for 40 seconds'); ev(23, 'SUSPICIOUS_TIMING', 'MEDIUM', '6 advanced questions answered in under 8 seconds each', 'SYSTEM');
      } else {
        ev(6, 'NETWORK_OFFLINE', 'INFO', 'Connection lost'); ev(8, 'NETWORK_RESTORED', 'INFO', 'Connection restored after 2 minutes'); ev(8, 'PAGE_REFRESH', 'LOW', 'Page reloaded during the attempt');
        ev(15, 'WEBCAM_DISCONNECTED', 'HIGH', 'Camera stream ended'); ev(19, 'FULLSCREEN_EXIT', 'MEDIUM', 'Exited full screen'); ev(20, 'FACE_NOT_VISIBLE', 'MEDIUM', 'Sample AI flag: candidate not in frame for ~20 seconds (not verified)', 'AI_SAMPLE');
      }
      const review: SecurityReview = { id: `rev_${i}`, attemptId: aid, studentId: id, status: 'PENDING', openedAt: iso(submitted) };
      if (sp.name.startsWith('Harsh')) review.appeal = { at: iso(submitted + 3 * H), text: 'My internet dropped and my laptop camera stopped after the page reloaded. I did not leave the test on purpose. Please review.', status: 'OPEN' };
      db.reviews.push(review);
      return;
    }
    if (rand() < 0.45) ev(11, 'FOCUS_LOSS', 'LOW', 'Window lost focus for 2 seconds');
    fire(db, 'REPORT_AVAILABLE', s, submitted + 5 * 60_000);

    const cId = s.counsellorId!;
    const book = (status: Booking['status'], at: number, outcome?: string) => { const b: Booking = { id: `bk_${i}`, studentId: id, counsellorId: cId, at: iso(at), mode: i % 2 ? 'VIDEO' : 'PHONE', status, outcome, notes: outcome ? 'Reviewed the report with the candidate (sample note).' : undefined }; db.bookings.push(b); fire(db, 'COUNSELLING_BOOKED', s, Math.min(now, submitted + 2 * H), { session_datetime: new Date(at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), counsellor_name: db.counsellors.find((c) => c.id === cId)!.name }); };
    const enroll = (status: Enrollment['status'], progress: number, at: number) => { db.enrollments.push({ id: `enr_${i}`, studentId: id, program: '90-Day Finance Career Accelerator', status, feePaise: 0, paidPaise: 0, startedAt: iso(at), progressPct: progress, lmsSynced: false }); fire(db, 'TRAINING_ENROLLED', s, at); };
    const apply = (jobId: string, stage: Application['stage'], extra: Partial<Application> = {}) => db.applications.push({ id: `app_${i}_${jobId}`, jobId, studentId: id, stage, updatedAt: iso(now - (1 + rand() * 4) * D), consentToShare: true, ...extra });
    const note = (text: string, kind: 'NOTE' | 'CALL' = 'NOTE', at = submitted + 3 * H) => s.notes.push({ id: `n_${i}_${s.notes.length}`, at: iso(at), by: db.counsellors.find((c) => c.id === cId)!.name, kind, text });
    const project = (title: string, type: string, status: 'ASSIGNED' | 'SUBMITTED' | 'REVIEWED', score?: number) => db.projects.push({ id: `prj_${i}_${db.projects.length}`, studentId: id, title, type, status, dueAt: iso(now + 6 * D), score });

    switch (sp.stage) {
      case 'BOOKED': book('BOOKED', now + (20 + i) * H); break;
      case 'COUNSELLED': book('COMPLETED', submitted + 26 * H, result.scorePct >= 80 ? 'Proceed to technical interview' : 'Training recommended; candidate considering'); note('Called to walk through the report. Candidate wants to compare options before deciding.', 'CALL', submitted + 27 * H); s.crmStage = 'Counselling Completed'; db.followUps.push({ id: `fu_${i}`, studentId: id, counsellorId: cId, dueAt: iso(now + 20 * H), note: 'Share accelerator curriculum and check decision', done: false }); break;
      case 'ENROLLED': book('COMPLETED', submitted + 24 * H, 'Enrolled in the accelerator'); enroll('ENROLLED', 0, now - 2 * D); break;
      case 'TRAINING': book('COMPLETED', submitted + 24 * H, 'Enrolled in the accelerator'); enroll('IN_PROGRESS', 38, now - 30 * D); project('Three-statement model: sample FMCG company', 'Financial Modeling', 'REVIEWED', 78); project('Initiation note: sample IT services company', 'Equity Research', 'ASSIGNED'); break;
      case 'READY': book('COMPLETED', submitted + 24 * H, result.scorePct >= 80 ? 'Proceed to placement screening' : 'Completed accelerator'); if (result.scorePct < 80) { enroll('COMPLETED', 100, now - 100 * D); project('DCF valuation: sample auto ancillary', 'Valuation', 'REVIEWED', 84); } s.crmStage = 'Placement Ready'; apply('job_2', 'APPLIED'); break;
      case 'INTERVIEW': book('COMPLETED', submitted + 24 * H, 'Proceed to placement screening'); apply(i % 2 ? 'job_2' : 'job_1', 'TECHNICAL', { feedback: 'Shortlisted on assessment and practical assignment (sample).' }); fire(db, 'INTERVIEW_SCHEDULED', s, now - 2 * D, { company_name: 'Sample Equity Research LLP', session_datetime: new Date(now + 2 * D).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) }); break;
      case 'OFFER': book('COMPLETED', submitted + 24 * H, 'Proceed to placement screening'); apply('job_1', 'OFFER', { feedback: 'Strong modeling test and case discussion (sample).', finalCtc: 13.5 }); break;
      case 'PLACED': book('COMPLETED', submitted + 24 * H, result.scorePct >= 80 ? 'Proceed to placement screening' : 'Completed accelerator'); if (result.scorePct < 80) enroll('COMPLETED', 100, now - 110 * D); apply(result.scorePct >= 80 ? 'job_1' : 'job_3', 'JOINED', { feedback: 'Joined (sample outcome).', finalCtc: result.scorePct >= 80 ? 19 : 7.5 }); break;
      default: break;
    }
  });

  // Derive tags + CRM stage from authoritative state for every sample candidate, then run the queue.
  for (const s of db.students) refreshStudent(db, s.id, 'System (seed)', 'Initial sample data', Date.parse(s.lastActivityAt));
  processQueue(db, now);
  // Sample refund requests awaiting a finance decision (Super Admin > Refunds).
  const refundAsk = (name: string, hoursAfter: number, by: string, reason: string) => {
    const st = db.students.find((x) => x.name === name); const p = st && db.payments.find((x) => x.studentId === st.id && x.status === 'CAPTURED');
    if (p) p.refundRequest = { at: iso(Date.parse(p.capturedAt!) + hoursAfter * H), by, reason, status: 'REQUESTED' };
  };
  refundAsk('Kabir Malhotra', 3, 'Candidate (support email)', 'Paid twice by mistake from two UPI apps; has not started the assessment (sample).');
  refundAsk('Meera Nambiar', 30, 'Candidate (WhatsApp)', 'Could not attempt within 24 hours because of a hospital visit; asks for a refund (sample).');
  db.audit.push(
    { id: 'aud_1', at: iso(now - 6 * D), actor: 'Demo Admin', role: 'ADMIN', action: 'DOCUMENT_UPLOADED', entity: 'uploaded_documents', entityId: 'doc_s1', detail: 'sample-company-model.xlsx' },
    { id: 'aud_2', at: iso(now - 6 * D + 10 * 60_000), actor: 'Demo Admin', role: 'ADMIN', action: 'QUESTIONS_APPROVED', entity: 'questions', detail: '12 AI-generated questions approved after review' },
    { id: 'aud_3', at: iso(now - 3 * D), actor: 'Demo Super Admin', role: 'SUPER_ADMIN', action: 'SETTINGS_UPDATED', entity: 'system_settings', detail: 'Proctoring retention set to 90 days' },
    { id: 'aud_4', at: iso(now - 70 * H + 5 * H), actor: 'Demo Admin', role: 'ADMIN', action: 'REFUND_PROCESSED', entity: 'refunds', entityId: db.students.find((s) => s.paymentStatus === 'REFUNDED')?.id, detail: 'Refund before assessment start (sample)' },
  );
  return db;
}
