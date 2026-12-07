'use client';
import * as React from 'react';
import type { Question } from '@/types';
import { api } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { loadQuestionBank } from '@/services/mock/actions';

/**
 * Loads the seeded question bank (with answer keys) through the role-guarded API the first
 * time a content screen opens. Answer keys are never bundled into client JavaScript.
 */
export function useQuestionBank() {
  const db = useDemo();
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const loaded = !!db?.questionsLoaded;
  const requested = React.useRef(false);
  const load = React.useCallback(async () => {
    setLoading(true); setError('');
    const r = await api<{ questions: Question[] }>('/api/questions');
    setLoading(false);
    if (!r.ok) { setError(r.status === 403 || r.status === 401 ? 'Your role cannot view the question bank.' : r.message); return; }
    loadQuestionBank(r.data.questions);
  }, []);
  React.useEffect(() => {
    if (!db || loaded || requested.current) return;
    requested.current = true; load();
  }, [db, loaded, load]);
  return { db, loaded, loading: loading || (!!db && !loaded && !error), error, retry: load };
}

export const ALL_SUBJECTS = [
  'Accounting and Finance Fundamentals', 'Financial Modeling', 'Equity Research', 'Investment Banking', 'Valuation', 'Practical Finance and AI',
  'Corporate Finance', 'Financial Statement Analysis', 'Excel for Finance', 'AI in Finance', 'Practical Finance Case Studies',
];
export const TYPE_LABEL: Record<string, string> = {
  SINGLE: 'Single answer', MULTIPLE: 'Multiple answer', TRUE_FALSE: 'True or False', NUMERICAL: 'Numerical', CALCULATION: 'Financial calculation',
  CASE_STUDY: 'Case study', EXCEL_DATA: 'Excel data', FIN_STATEMENT: 'Financial statement', VALUATION: 'Valuation', SCENARIO: 'Scenario',
};
export const DIFF_LABEL: Record<string, string> = { BEGINNER: 'Beginner', INTERMEDIATE: 'Intermediate', ADVANCED: 'Advanced' };
export const DIFF_TONE = { BEGINNER: 'green', INTERMEDIATE: 'amber', ADVANCED: 'red' } as const;
export const dedupeKey = (q: { text: string; table?: { rows: string[][] } }) => q.text + ' ' + (q.table ? q.table.rows.flat().join(' ') : '');
