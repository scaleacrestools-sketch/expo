'use client';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Alert, DefList, PageHeader, Section, StatusBadge, buttonClass } from '@/components/ui';
import { Countdown, Locked, StudentGate } from '@/components/student/bits';
import { journeyState } from '@/hooks/use-student';
import { audienceOf } from '@/features/assessments/client';
import { fmtDateTime, fmtDuration } from '@/lib/utils';

export default function MyAssessment() {
  return (
    <StudentGate>
      {({ db, student, attempt }) => {
        const state = journeyState(student);
        const a = db.settings.assessment;
        const bp = db.blueprints.find((b) => b.audience === audienceOf(student));
        const subjects = bp?.subjects.filter((s) => s.count > 0) ?? [];
        return (
          <div>
            <PageHeader title="My Assessment" description={a.name} actions={<StatusBadge status={student.assessmentStatus} />} />

            {state === 'AVAILABLE' && student.access && (
              <div className="panel mb-5 flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-ink-900">Start before {fmtDateTime(student.access.expiry)}</p>
                  <p className="mt-0.5 text-[13px] text-ink-500">Time left to start: <Countdown expiry={student.access.expiry} />. Starting before expiry gives you the full {a.durationMinutes} minutes.</p>
                  {(student.access.extensions?.length ?? 0) > 0 && <p className="mt-1 text-[12.5px] text-ink-500">Access updated by an administrator: {student.access.extensions[student.access.extensions.length - 1].reason}</p>}
                </div>
                <Link href="/student/assessment/instructions" className={buttonClass('primary', 'lg')}>Read instructions and start<ArrowRight className="h-4 w-4" /></Link>
              </div>
            )}
            {state === 'IN_PROGRESS' && attempt && <Alert tone="warning" className="mb-5" title="Your assessment is in progress">The server timer ends at {fmtDateTime(attempt.deadline)}. <Link href="/student/assessment/exam" className="link">Resume now</Link>.</Alert>}
            {(state === 'PAYMENT_PENDING' || state === 'EXPIRED' || state === 'REFUNDED') && <div className="mb-5"><Locked state={state} /></div>}
            {student.assessmentStatus === 'COMPLETED' && attempt && (
              <Section title="Your attempt" className="mb-5" actions={<><Link href="/student/results" className={buttonClass('outline', 'sm')}>Results</Link><Link href="/student/career-report" className={buttonClass('outline', 'sm')}>Career Report</Link></>}>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-6">
                  {([['Attempt ID', attempt.id], ['Started', fmtDateTime(attempt.startedAt)], ['Submitted', fmtDateTime(attempt.result?.submittedAt)], ['Time taken', attempt.result ? fmtDuration(attempt.result.timeTakenSec) : 'Not recorded'], ['Submission', attempt.result?.autoSubmitted ? 'Automatic at time limit' : 'By candidate'], ['Security review', <StatusBadge key="s" status={student.securityStatus} />]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="min-w-0"><dt className="label">{k}</dt><dd className="tabular mt-0.5 break-words text-[13.5px] text-ink-900">{v}</dd></div>)}
                </dl>
              </Section>
            )}

            <div className="grid gap-5 lg:grid-cols-2">
              <Section title="Format">
                <DefList items={[
                  ['Questions', <span key="q" className="tabular">{a.totalQuestions} multiple choice</span>], ['Marks', <span key="m" className="tabular">{a.totalMarks} ({a.marksPerQuestion} per question)</span>],
                  ['Duration', <span key="d" className="tabular">{a.durationMinutes} minutes, timed on the server</span>], ['Negative marking', a.negativeMarking > 0 ? `${a.negativeMarking} mark per wrong answer` : 'None'],
                  ['Attempts', <span key="t" className="tabular">{a.maxAttempts}</span>], ['Access window', `${a.accessHours} hours from verified payment`], ['Device', 'Laptop or desktop with webcam and microphone'], ['Calculator', a.calculatorAllowed ? 'On-screen calculator provided' : 'Not permitted'],
                ]} />
              </Section>
              <Section title="Subject distribution" description={bp?.name} flush>
                <table className="w-full">
                  <thead><tr className="border-b border-line"><th className="th text-left">Subject</th><th className="th w-24 text-right">Questions</th><th className="th w-20 text-right">Share</th></tr></thead>
                  <tbody>{subjects.map((s) => <tr key={s.subject} className="border-b border-line last:border-0"><td className="td text-ink-900">{s.subject}</td><td className="td tabular text-right">{s.count}</td><td className="td tabular text-right text-ink-500">{Math.round((s.count / a.totalQuestions) * 100)}%</td></tr>)}</tbody>
                </table>
              </Section>
            </div>

            <Section title="Fairness and review" className="mt-5">
              <ul className="grid gap-x-8 gap-y-3 md:grid-cols-3">
                {[['Scored on the server', 'Answer keys never reach your browser. Your score is calculated from your submitted answers and is not adjusted.'], ['Monitored, then reviewed by a person', 'Tab switches, loss of focus and leaving full screen are logged. A flag is a signal for human review, not a decision.'], ['You can appeal', 'For a technical failure or a review decision you disagree with, raise it from Support. Accessibility accommodations are arranged before you start.']].map(([t, d]) => (
                  <li key={t}><p className="text-[13.5px] font-medium text-ink-900">{t}</p><p className="mt-0.5 text-[13px] leading-relaxed text-ink-500">{d}</p></li>
                ))}
              </ul>
            </Section>
          </div>
        );
      }}
    </StudentGate>
  );
}
