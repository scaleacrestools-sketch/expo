'use client';
import * as React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { buttonClass } from '@/components/ui';
import { pad2, splitDuration, useNow } from '@/hooks/use-now';
import { JOURNEY_LABEL, type JourneyState } from '@/hooks/use-student';
import { cn } from '@/lib/utils';
import type { BucketScore } from '@/types';

export { StudentGate } from '@/components/assessment/student-bits';

/** Live countdown to the access expiry, as plain tabular text. */
export function Countdown({ expiry, className }: { expiry: string; className?: string }) {
  const now = useNow(1000);
  const left = Date.parse(expiry) - now;
  const { h, m, s } = splitDuration(left);
  return (
    <span className={cn('tabular font-semibold text-ink-900', left < 3600_000 && 'text-danger', className)} role="timer" aria-label="Time left to start the assessment" data-testid="access-countdown">
      {pad2(h)}h {pad2(m)}m {pad2(s)}s
    </span>
  );
}

const STATE_DOT: Record<JourneyState, string> = {
  PAYMENT_PENDING: 'bg-warning', AVAILABLE: 'bg-success', IN_PROGRESS: 'bg-info', UNDER_REVIEW: 'bg-warning',
  REPORT_AVAILABLE: 'bg-success', EXPIRED: 'bg-danger', INVALIDATED: 'bg-danger', REFUNDED: 'bg-ink-400',
};
export function JourneyStatus({ state, testid }: { state: JourneyState; testid?: string }) {
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-ink-900"><span className={cn('h-1.5 w-1.5 rounded-full', STATE_DOT[state])} aria-hidden /><span data-testid={testid}>{JOURNEY_LABEL[state]}</span></span>;
}

const LOCKED: Record<string, [string, string, string, string]> = {
  PAYMENT_PENDING: ['Payment pending', 'This section opens after your assessment. Pay the assessment fee to start your 24-hour access.', '/checkout', 'Complete payment'],
  AVAILABLE: ['Assessment not taken yet', 'This section is produced from your submitted answers. It opens as soon as you submit the assessment.', '/student/assessment', 'Go to My Assessment'],
  IN_PROGRESS: ['Assessment in progress', 'Finish and submit the assessment to open this section.', '/student/assessment/exam', 'Resume assessment'],
  COMPLETED: ['Assessment already completed', 'Each candidate has one attempt. Your outcome is on the Results page.', '/student/results', 'View results'],
  UNDER_REVIEW: ['Your attempt is under security review', 'A reviewer is checking the security events recorded during your attempt. A flag is not a finding of malpractice. This section opens once the review is complete.', '/student/support', 'Contact support or appeal'],
  EXPIRED: ['Assessment access expired', 'The assessment was not started within the access window. Contact support to discuss your options.', '/student/support', 'Contact support'],
  INVALIDATED: ['Attempt invalidated after review', 'You can appeal the decision or report a technical problem from Support.', '/student/support', 'Appeal the decision'],
  REFUNDED: ['Payment refunded', 'Register again whenever you are ready to take the assessment.', '/student/support', 'Contact support'],
};
/** Plain notice shown where a page needs a released result. */
export function Locked({ state }: { state: string }) {
  const [title, description, href, cta] = LOCKED[state] ?? LOCKED.AVAILABLE;
  return (
    <div className="panel flex flex-wrap items-center justify-between gap-4 px-5 py-4" data-testid="locked">
      <div className="min-w-0 max-w-2xl"><p className="text-[14px] font-semibold text-ink-900">{title}</p><p className="mt-0.5 text-[13px] leading-relaxed text-ink-500">{description}</p></div>
      <Link href={href} className={buttonClass('outline', 'md')}>{cta}</Link>
    </div>
  );
}

export interface Step { label: string; state: 'done' | 'current' | 'todo' | 'issue'; note?: React.ReactNode }
/** Vertical journey timeline. Marks are small and neutral; only the current step uses the brand colour. */
export function Timeline({ steps }: { steps: Step[] }) {
  return (
    <ol>
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-3 pb-4 last:pb-0" aria-current={s.state === 'current' ? 'step' : undefined}>
          {i < steps.length - 1 && <span className={cn('absolute left-[8px] top-[18px] h-[calc(100%-18px)] w-px', s.state === 'done' ? 'bg-ink-300' : 'bg-line')} aria-hidden />}
          <span className={cn('relative mt-0.5 flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border',
            s.state === 'done' ? 'border-ink bg-ink text-white' : s.state === 'current' ? 'border-brand bg-brand' : s.state === 'issue' ? 'border-danger bg-danger' : 'border-line-strong bg-white')}>
            {s.state === 'done' && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
          </span>
          <div className="min-w-0"><p className={cn('text-[13.5px] leading-[18px]', s.state === 'todo' ? 'text-ink-500' : 'font-medium text-ink-900')}>{s.label}</p>{s.note && <p className="mt-0.5 text-[12.5px] text-ink-500">{s.note}</p>}</div>
        </li>
      ))}
    </ol>
  );
}

const band = (p: number) => (p >= 80 ? 'bg-success' : p >= 60 ? 'bg-ink' : 'bg-danger');
/** Diagnostic score table: one row per bucket with correct, total, percentage and a thin bar. */
export function ScoreTable({ rows, head, labelFor }: { rows: BucketScore[]; head: string; labelFor?: (k: string) => string }) {
  return (
    <div className="scroll-thin overflow-x-auto">
      <table className="w-full min-w-[420px]">
        <thead><tr className="border-b border-line"><th className="th text-left">{head}</th><th className="th w-16 text-right">Correct</th><th className="th w-16 text-right">Score</th><th className="th w-[38%]"><span className="sr-only">Score bar</span></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-line last:border-0">
              <td className="td font-medium text-ink-900">{labelFor ? labelFor(r.key) : r.key}</td>
              <td className="td tabular text-right text-ink-500">{r.correct}/{r.total}</td>
              <td className="td tabular text-right font-semibold text-ink-900">{r.pct}%</td>
              <td className="td"><div className="relative h-1.5 rounded-sm bg-surface-2" role="progressbar" aria-valuenow={r.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.key} score`}><div className={cn('h-full rounded-sm', band(r.pct))} style={{ width: `${r.pct}%` }} /><span className="absolute -top-0.5 h-2.5 w-px bg-ink-400" style={{ left: '60%' }} aria-hidden /><span className="absolute -top-0.5 h-2.5 w-px bg-ink-400" style={{ left: '80%' }} aria-hidden /></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The three recommendation bands with the candidate's position marked. */
export function BandScale({ score }: { score: number }) {
  const bands: [string, string, number, number][] = [['Below 60%', 'Foundation development recommended', 0, 60], ['60% to 79%', 'Targeted technical upskilling recommended', 60, 80], ['80% and above', 'Eligible for further technical and placement screening', 80, 101]];
  return (
    <div>
      <div className="relative h-2 rounded-sm bg-surface-2">
        <div className="absolute inset-y-0 left-[60%] w-px bg-ink-400" /><div className="absolute inset-y-0 left-[80%] w-px bg-ink-400" />
        <div className="absolute -top-1 h-4 w-[3px] -translate-x-1/2 rounded-sm bg-brand ring-1 ring-ink-900" style={{ left: `${Math.min(100, Math.max(0, score))}%` }} aria-hidden />
      </div>
      <ul className="mt-3 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
        {bands.map(([range, label, lo, hi]) => { const on = score >= lo && score < hi; return (
          <li key={range} className={cn('bg-white px-3 py-2', on && 'bg-brand-50')} aria-current={on ? 'true' : undefined}>
            <p className="tabular text-[12px] text-ink-500">{range}</p><p className={cn('text-[13px] leading-snug', on ? 'font-semibold text-ink-900' : 'text-ink-700')}>{label}</p>
          </li>
        ); })}
      </ul>
    </div>
  );
}

export function StepHeader({ step, total = 3, title, description }: { step: number; total?: number; title: string; description?: string }) {
  return (
    <div className="mb-5">
      <p className="text-[12px] font-medium text-ink-500">Step {step} of {total}</p>
      <h1 className="mt-0.5 text-[22px] font-semibold leading-7 text-ink-900">{title}</h1>
      {description && <p className="mt-1 max-w-2xl text-[13.5px] text-ink-500">{description}</p>}
      <div className="mt-3 flex gap-1" aria-hidden>{Array.from({ length: total }, (_, i) => <span key={i} className={cn('h-1 w-12 rounded-sm', i < step ? 'bg-brand' : 'bg-line')} />)}</div>
    </div>
  );
}
