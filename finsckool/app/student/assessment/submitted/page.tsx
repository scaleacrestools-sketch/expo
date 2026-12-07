'use client';
import Link from 'next/link';
import { CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { Card, KeyValue, buttonClass } from '@/components/ui';
import { ReportLocked, StudentGate } from '@/components/assessment/student-bits';
import { journeyState } from '@/hooks/use-student';
import { fmtDateTime, fmtDuration } from '@/lib/utils';

export default function Submitted() {
  return (
    <StudentGate>
      {({ student, attempt, reportReleased }) => {
        const r = attempt?.result;
        if (student.assessmentStatus !== 'COMPLETED' || !attempt || !r) return <ReportLocked state={journeyState(student)} />;
        const review = student.securityStatus === 'UNDER_REVIEW';
        return (
          <div className="mx-auto max-w-2xl">
            <Card className="p-7 text-center sm:p-9">
              <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${review ? 'bg-warning-soft text-amber-700' : 'bg-success-soft text-success'}`}>{review ? <ShieldAlert className="h-7 w-7" /> : <CheckCircle2 className="h-7 w-7" />}</span>
              <h1 className="mt-4 text-2xl font-bold" data-testid="submitted-title">{r.autoSubmitted ? 'Time is up. Your assessment was submitted.' : 'Your assessment has been submitted'}</h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">{review ? 'Some security events were recorded, so a reviewer will check your attempt before the report is released. This is a routine step and not a finding of malpractice.' : 'Your answers were scored on the server and your Career Readiness Report is ready.'}</p>
              <div className="mt-6 rounded-xl border border-line bg-surface/60 p-5 text-left">
                <KeyValue cols={2} items={[['Attempt ID', <span key="a" className="tabular">{attempt.id}</span>], ['Submitted at', fmtDateTime(r.submittedAt)], ['Time taken', fmtDuration(r.timeTakenSec)], ['Questions answered', `${r.totalQuestions - r.unanswered} of ${r.totalQuestions}`]]} />
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {reportReleased ? (<><Link href="/student/career-report" className={buttonClass('primary', 'lg')} data-testid="view-report">View my Career Readiness Report</Link><Link href="/student/results" className={buttonClass('outline', 'lg')}>View results</Link></>)
                  : (<><Link href="/student/dashboard" className={buttonClass('dark', 'lg')}>Go to dashboard</Link><Link href="/student/support" className={buttonClass('outline', 'lg')}>Report a technical issue</Link></>)}
              </div>
              {review && <p className="mt-5 flex items-center justify-center gap-1.5 text-[12.5px] text-ink-500"><Clock className="h-3.5 w-3.5" />Reviews are usually completed within 2 working days. You will be notified on WhatsApp and email.</p>}
            </Card>
          </div>
        );
      }}
    </StudentGate>
  );
}
