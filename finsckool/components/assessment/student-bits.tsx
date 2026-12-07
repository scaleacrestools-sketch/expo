'use client';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { Card, EmptyState, PageSkeleton, buttonClass } from '@/components/ui';
import { pad2, splitDuration, useNow } from '@/hooks/use-now';
import { useStudent } from '@/hooks/use-student';
import { cn } from '@/lib/utils';

/** Live countdown to the access expiry. */
export function AccessCountdown({ expiry, className }: { expiry: string; className?: string }) {
  const now = useNow(1000);
  const { h, m, s } = splitDuration(Date.parse(expiry) - now);
  return (
    <div className={cn('flex items-end gap-2', className)} role="timer" aria-label="Time left to start the assessment" data-testid="access-countdown">
      {[[h, 'hrs'], [m, 'min'], [s, 'sec']].map(([v, l]) => (
        <div key={l as string} className="min-w-[58px] rounded-lg bg-ink-900 px-2.5 py-2 text-center">
          <p className="tabular font-display text-2xl font-bold text-white">{pad2(v as number)}</p>
          <p className="text-[10px] uppercase tracking-wider text-white/50">{l}</p>
        </div>
      ))}
    </div>
  );
}

/** Wrapper for student pages: handles loading and a missing candidate record. */
export function StudentGate({ children }: { children: (ctx: ReturnType<typeof useStudent> & { student: NonNullable<ReturnType<typeof useStudent>['student']>; db: NonNullable<ReturnType<typeof useStudent>['db']> }) => React.ReactNode }) {
  const ctx = useStudent();
  if (!ctx.ready) return <PageSkeleton />;
  if (!ctx.student || !ctx.db) {
    return <Card><EmptyState title="Candidate record not found in this browser" description="This preview keeps data in your browser. Sign in again from the login page, or register as a new candidate." action={<Link href="/login" className={buttonClass('dark', 'sm')}>Go to login</Link>} /></Card>;
  }
  return <>{children({ ...ctx, student: ctx.student, db: ctx.db })}</>;
}

/** Shown where a feature needs a released report. */
export function ReportLocked({ state }: { state: string }) {
  const copy: Record<string, [string, string, string, string]> = {
    PAYMENT_PENDING: ['Complete your payment to begin', 'Your report is generated from your assessment. Pay the assessment fee to unlock your 24-hour access.', '/checkout', 'Complete payment'],
    AVAILABLE: ['Take the assessment to unlock this', 'Your report is created from your actual answers as soon as you submit.', '/student/assessment', 'Go to my assessment'],
    IN_PROGRESS: ['Your assessment is in progress', 'Finish and submit the assessment to see this.', '/student/assessment', 'Resume assessment'],
    COMPLETED: ['You have already completed the assessment', 'Each candidate gets one attempt. Your results are in your dashboard.', '/student/results', 'View results'],
    UNDER_REVIEW: ['Your attempt is under security review', 'A reviewer is checking the security events recorded during your attempt. A flag is not a finding of malpractice. Your report is released once the review is complete.', '/student/support', 'Contact support or appeal'],
    EXPIRED: ['Your assessment access expired', 'You did not start the assessment within the access window. Contact support to discuss your options.', '/student/support', 'Contact support'],
    INVALIDATED: ['This attempt was invalidated after review', 'You can appeal the decision or report a technical problem from the help page.', '/student/support', 'Appeal the decision'],
    REFUNDED: ['Your payment was refunded', 'Register again whenever you are ready to take the assessment.', '/student/support', 'Contact support'],
  };
  const [title, description, href, cta] = copy[state] ?? copy.AVAILABLE;
  return <Card><EmptyState icon={Lock} title={title} description={description} action={<Link href={href} className={buttonClass('dark', 'sm')}>{cta}</Link>} /></Card>;
}
