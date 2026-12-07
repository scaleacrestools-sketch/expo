'use client';
import { useMemo } from 'react';
import { useSession } from './use-session';
import { useDemo } from '@/services/mock/store';

/** The signed-in candidate's record and related data from the demo data service. */
export function useStudent() {
  const { session, loading } = useSession();
  const db = useDemo();
  return useMemo(() => {
    const student = session?.role === 'STUDENT' ? db?.students.find((s) => s.id === session.userId) : undefined;
    const attempt = student?.attemptId ? db?.attempts.find((a) => a.id === student.attemptId) : undefined;
    const reportReleased = !!student && student.assessmentStatus === 'COMPLETED' && (student.securityStatus === 'CLEAR' || student.securityStatus === 'REVIEW_COMPLETED') && !!attempt?.result;
    return { db, session, student, attempt, reportReleased, ready: !loading && !!db };
  }, [db, session, loading]);
}

export type JourneyState = 'PAYMENT_PENDING' | 'AVAILABLE' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'REPORT_AVAILABLE' | 'EXPIRED' | 'INVALIDATED' | 'REFUNDED';
export function journeyState(s: { paymentStatus: string; assessmentStatus: string; securityStatus: string }): JourneyState {
  if (s.paymentStatus === 'REFUNDED') return 'REFUNDED';
  if (s.paymentStatus !== 'SUCCESS') return 'PAYMENT_PENDING';
  if (s.assessmentStatus === 'AVAILABLE') return 'AVAILABLE';
  if (s.assessmentStatus === 'IN_PROGRESS') return 'IN_PROGRESS';
  if (s.assessmentStatus === 'EXPIRED') return 'EXPIRED';
  if (s.securityStatus === 'UNDER_REVIEW') return 'UNDER_REVIEW';
  if (s.securityStatus === 'INVALIDATED') return 'INVALIDATED';
  return 'REPORT_AVAILABLE';
}
export const JOURNEY_LABEL: Record<JourneyState, string> = {
  PAYMENT_PENDING: 'Payment Pending', AVAILABLE: 'Assessment Available', IN_PROGRESS: 'Assessment In Progress', UNDER_REVIEW: 'Under Security Review',
  REPORT_AVAILABLE: 'Report Available', EXPIRED: 'Assessment Expired', INVALIDATED: 'Attempt Invalidated', REFUNDED: 'Refunded',
};
