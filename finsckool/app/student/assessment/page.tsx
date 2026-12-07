'use client';
import Link from 'next/link';
import { ArrowRight, CalendarClock, CheckCircle2, Clock, FileQuestion, Laptop, ListChecks, ShieldCheck, Target } from 'lucide-react';
import { Alert, Card, CardBody, CardHeader, KeyValue, PageHeader, StatusBadge, buttonClass } from '@/components/ui';
import { AccessCountdown, ReportLocked, StudentGate } from '@/components/assessment/student-bits';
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
        const facts: [React.ComponentType<{ className?: string }>, string, string][] = [
          [FileQuestion, `${a.totalQuestions} questions`, `${a.marksPerQuestion} marks each, ${a.totalMarks} marks in total`], [Clock, `${a.durationMinutes} minutes`, 'Timed on the server once you start'],
          [Target, a.negativeMarking > 0 ? `Negative marking: ${a.negativeMarking}` : 'No negative marking', 'Attempt every question'], [ListChecks, `${a.maxAttempts} attempt`, 'Make sure you are ready before starting'],
          [CalendarClock, `${a.accessHours}-hour access`, 'Counted from your verified payment time'], [Laptop, 'Laptop or desktop', 'Working webcam and microphone required'],
        ];
        return (
          <div className="space-y-6">
            <PageHeader title="My Assessment" description={a.name} actions={<StatusBadge status={student.assessmentStatus} />} />

            {state === 'AVAILABLE' && student.access && (
              <Card className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-5">
                  <div><p className="eyebrow text-success">Ready when you are</p><h2 className="mt-1 text-lg font-bold">Start before {fmtDateTime(student.access.expiry)}</h2><p className="mt-1 max-w-lg text-sm text-ink-500">If you begin before your access expires, you still get the full {a.durationMinutes} minutes.</p></div>
                  <AccessCountdown expiry={student.access.expiry} />
                </div>
                <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-5">
                  <Link href="/student/assessment/instructions" className={buttonClass('primary', 'lg')}>Read instructions and start<ArrowRight className="h-4 w-4" /></Link>
                </div>
                {(student.access.extensions?.length ?? 0) > 0 && <p className="mt-3 text-[12.5px] text-ink-500">Access updated by an administrator: {student.access.extensions[student.access.extensions.length - 1].reason}</p>}
              </Card>
            )}
            {state === 'IN_PROGRESS' && attempt && (
              <Alert tone="warning" title="Your assessment is in progress">The server timer ends at {fmtDateTime(attempt.deadline)}. <Link href="/student/assessment/exam" className="font-semibold underline">Resume now</Link>.</Alert>
            )}
            {(state === 'PAYMENT_PENDING' || state === 'EXPIRED' || state === 'REFUNDED') && <ReportLocked state={state} />}
            {student.assessmentStatus === 'COMPLETED' && attempt && (
              <Card>
                <CardHeader title="Your attempt" action={<StatusBadge status={student.securityStatus} />} />
                <CardBody>
                  <KeyValue cols={3} items={[['Attempt ID', <span key="a" className="tabular">{attempt.id}</span>], ['Started', fmtDateTime(attempt.startedAt)], ['Submitted', fmtDateTime(attempt.result?.submittedAt)], ['Time taken', attempt.result ? fmtDuration(attempt.result.timeTakenSec) : '—'], ['Submission', attempt.result?.autoSubmitted ? 'Auto-submitted at time limit' : 'Submitted by you'], ['Attempts used', `1 of ${a.maxAttempts}`]]} />
                  <div className="mt-5 flex flex-wrap gap-3"><Link href="/student/results" className={buttonClass('dark', 'md')}>View results</Link><Link href="/student/career-report" className={buttonClass('outline', 'md')}>Career Readiness Report</Link></div>
                </CardBody>
              </Card>
            )}

            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader title="Assessment format" />
                <CardBody className="grid gap-4 sm:grid-cols-2">
                  {facts.map(([Icon, title, sub]) => (
                    <div key={title} className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-700"><Icon className="h-[18px] w-[18px]" /></span><div><p className="text-sm font-semibold text-ink-900">{title}</p><p className="text-[12.5px] text-ink-500">{sub}</p></div></div>
                  ))}
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Subjects covered" description={bp?.name} />
                <CardBody><ul className="space-y-2.5">{bp?.subjects.filter((s) => s.count > 0).map((s) => <li key={s.subject} className="flex items-center justify-between gap-3 text-sm"><span className="text-ink-700">{s.subject}</span><span className="tabular rounded-md bg-surface px-2 py-0.5 text-[12px] font-semibold text-ink-900">{s.count}</span></li>)}</ul></CardBody>
              </Card>
            </div>

            <Card>
              <CardHeader title="How your attempt is kept fair" />
              <CardBody className="grid gap-4 md:grid-cols-3">
                {[['Scored on the server', 'Answer keys never reach your browser. Your score is calculated from your submitted answers.'], ['Monitored, then reviewed by a person', 'Tab switches, loss of focus and leaving full screen are logged. A flag is only a signal for human review.'], ['You can appeal', 'If you face a technical failure or disagree with a review decision, raise it from Help and Support.']].map(([t, d]) => (
                  <div key={t} className="flex gap-3"><ShieldCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-success" /><div><p className="text-sm font-semibold text-ink-900">{t}</p><p className="mt-0.5 text-[13px] leading-relaxed text-ink-500">{d}</p></div></div>
                ))}
              </CardBody>
            </Card>
            <p className="flex items-center gap-2 text-[12.5px] text-ink-400"><CheckCircle2 className="h-3.5 w-3.5" />Need an accessibility accommodation? Contact support before you start.</p>
          </div>
        );
      }}
    </StudentGate>
  );
}
