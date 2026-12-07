// Evidence-based career recommendation engine. Every statement produced here is traceable
// to the candidate's actual result and profile; nothing is randomised or pre-determined.
import type { AssessmentResult, BucketScore, Settings, Student } from '@/types';

export interface Recommendation {
  readinessKey: string; readinessLabel: string; readinessDescription: string;
  strengths: { subject: string; pct: number; note: string }[];
  improvements: { subject: string; pct: number; note: string; priority: 'High' | 'Medium' }[];
  recommendedPath: string; pathRationale: string[];
  trainingRecommended: boolean; trainingFocus: string[];
  nextSteps: string[];
  roadmap: { phase: string; title: string; items: string[] }[];
  disclaimer: string;
}

const STRONG = 75, WEAK = 60;

const SUBJECT_ROLE: Record<string, string> = {
  'Financial Modeling': 'Financial Modeling and FP&A Analyst roles', 'Equity Research': 'Equity Research Associate roles',
  'Investment Banking': 'Investment Banking Analyst roles', 'Valuation': 'Valuation and Transaction Advisory roles',
  'Accounting and Finance Fundamentals': 'Financial Analysis and Reporting roles', 'Practical Finance and AI': 'Financial Analysis roles using AI tools',
};
const DOMAIN_SUBJECT: Record<string, string> = {
  'Investment Banking': 'Investment Banking', 'Equity Research': 'Equity Research', 'Financial Modeling': 'Financial Modeling',
  'Valuation': 'Valuation', 'Financial Analysis': 'Accounting and Finance Fundamentals', 'AI in Finance': 'Practical Finance and AI',
};

function weakestTopics(result: AssessmentResult, subject: string): string[] {
  const missed = result.outcomes.filter((o) => o.subject === subject && o.outcome !== 'CORRECT').map((o) => o.topic);
  return [...new Set(missed)].slice(0, 3);
}

export function buildRecommendation(student: Student, result: AssessmentResult, settings: Settings): Recommendation {
  const cats = [...settings.assessment.categories].sort((a, b) => b.min - a.min);
  const cat = cats.find((c) => result.scorePct >= c.min) ?? cats[cats.length - 1];
  const sorted = [...result.bySubject].sort((a, b) => b.pct - a.pct);
  const adv = result.byDifficulty.find((d) => d.key === 'ADVANCED');

  const strengths = sorted.filter((s) => s.pct >= STRONG).map((s) => ({ subject: s.key, pct: s.pct, note: `${s.correct} of ${s.total} correct` }));
  const improvements = [...sorted].reverse().filter((s) => s.pct < STRONG).map((s: BucketScore) => {
    const topics = weakestTopics(result, s.key);
    return { subject: s.key, pct: s.pct, priority: (s.pct < WEAK ? 'High' : 'Medium') as 'High' | 'Medium', note: topics.length ? `Revisit: ${topics.join(', ')}` : `${s.correct} of ${s.total} correct` };
  });

  // Recommended path: the candidate's stated interests, ranked by their measured performance in the matching subject.
  const interestSubjects = student.domains.map((d) => DOMAIN_SUBJECT[d]).filter(Boolean);
  const ranked = sorted.filter((s) => interestSubjects.includes(s.key));
  const best = ranked[0] ?? sorted[0];
  const recommendedPath = SUBJECT_ROLE[best.key] ?? 'Core finance analyst roles';
  const pathRationale: string[] = [];
  if (ranked.length) pathRationale.push(`You selected ${student.domains.slice(0, 3).join(', ')} as career interests; your strongest result among these was ${best.key} (${best.pct}%).`);
  else pathRationale.push(`Your strongest subject was ${best.key} (${best.pct}%).`);
  if (student.candidateType === 'WORKING_PROFESSIONAL' && student.experienceYears != null) pathRationale.push(`With ${student.experienceYears} year(s) of experience${student.designation ? ` as ${student.designation}` : ''}, a lateral move builds on your existing exposure.`);
  if (adv) pathRationale.push(`You answered ${adv.correct} of ${adv.total} advanced-level questions correctly.`);
  if (student.currentCtc != null && student.expectedCtc != null && student.expectedCtc > student.currentCtc) pathRationale.push(`Your stated goal is to move from ₹${student.currentCtc} LPA to ₹${student.expectedCtc} LPA. Salary outcomes depend on role, employer and interview performance and are not guaranteed.`);

  const trainingRecommended = cat.key !== 'ADVANCED';
  const trainingFocus = improvements.filter((i) => i.priority === 'High').map((i) => i.subject);
  if (trainingRecommended && !trainingFocus.length) trainingFocus.push(...improvements.slice(0, 2).map((i) => i.subject));

  const nextSteps: string[] = [];
  if (cat.key === 'ADVANCED') {
    nextSteps.push('Book a career counselling session to plan your technical interview.', 'Complete the practical assignment (model or research note) for placement screening.', 'Prepare for a technical interview focused on ' + best.key + '.');
    if (improvements[0]) nextSteps.push(`Close the remaining gap in ${improvements[0].subject} before employer interviews.`);
  } else if (cat.key === 'INTERMEDIATE') {
    nextSteps.push('Book a career counselling session to review this report in detail.', `Prioritise ${trainingFocus.slice(0, 2).join(' and ') || 'your weaker subjects'} with focused practice.`, 'Consider the optional 90-Day Finance Career Accelerator for structured, project-based preparation.', 'Re-test your readiness with a practical assignment after upskilling.');
  } else {
    nextSteps.push('Book a career counselling session to map a realistic preparation plan.', 'Rebuild core accounting and financial statement concepts first.', `Then work on ${trainingFocus.slice(0, 2).join(' and ') || 'role-specific skills'}.`, 'The optional 90-Day Finance Career Accelerator covers these foundations with guided projects.');
  }

  const focus = trainingFocus.length ? trainingFocus : improvements.slice(0, 2).map((i) => i.subject);
  const roadmap = cat.key === 'ADVANCED'
    ? [
        { phase: 'Weeks 1–2', title: 'Screening preparation', items: ['Counselling session and profile review', 'Practical assignment in ' + best.key, ...(improvements[0] ? [`Targeted revision: ${improvements[0].subject}`] : [])] },
        { phase: 'Weeks 3–4', title: 'Technical interview', items: ['Mock technical interview', 'Resume and LinkedIn optimisation', 'Technical interview with Finsckool panel'] },
        { phase: 'Week 5 onward', title: 'Placement assistance', items: ['Profile shared with employers (with your consent)', 'Employer interviews as openings arise', 'Offer and joining support'] },
      ]
    : [
        { phase: 'Month 1', title: 'Technical skill acceleration', items: [...focus.slice(0, 3), 'Advanced Excel and financial statements'] },
        { phase: 'Month 2', title: 'Practical industry execution', items: ['Financial modeling project', 'Equity research or valuation report', 'AI in finance case studies'] },
        { phase: 'Month 3', title: 'Career launch', items: ['Finance portfolio and resume optimisation', 'Mock and technical interviews', 'Placement assistance (not a guaranteed offer)'] },
      ];

  return {
    readinessKey: cat.key, readinessLabel: cat.label, readinessDescription: cat.description,
    strengths, improvements, recommendedPath, pathRationale, trainingRecommended, trainingFocus, nextSteps, roadmap,
    disclaimer: 'These are provisional internal screening categories based on a single assessment. They are not a universal employer eligibility standard and do not guarantee employment, interviews or a specific salary.',
  };
}
