'use client';
import Link from 'next/link';
import { DefList, StatusBadge, buttonClass } from '@/components/ui';
import { Locked, StudentGate } from '@/components/student/bits';
import { journeyState } from '@/hooks/use-student';
import { fmtDateTime, fmtDuration } from '@/lib/utils';

export default function Submitted() {
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const r = attempt?.result;
        if (student.assessmentStatus !== 'COMPLETED' || !attempt || !r) return <Locked state={journeyState(student)} />;
        const review = student.securityStatus === 'UNDER_REVIEW';
        const invalid = student.securityStatus === 'INVALIDATED';
        return (
          <div className="mx-auto max-w-[640px]">
            <div className="panel">
              <div className="border-b border-line px-5 py-4 sm:px-6">
                <p className="text-[12px] font-medium text-ink-500">{db.settings.assessment.name}</p>
                <h1 className="mt-0.5 text-[22px] font-semibold leading-7 text-ink-900" data-testid="submitted-title">{r.autoSubmitted ? 'Time is up. Your assessment was submitted.' : 'Assessment submitted'}</h1>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-500">{review ? 'Security events were recorded, so a reviewer checks your attempt before the result is released. This is a routine step and not a finding of malpractice. Reviews usually take up to 2 working days and you are notified on WhatsApp and email.' : invalid ? 'This attempt was invalidated after a manual review. You can appeal from Support.' : 'Your answers were scored on the server. Your result and Career Report are available now.'}</p>
              </div>
              <div className="px-5 py-2 sm:px-6">
                <DefList items={[
                  ['Answered', <span key="a" className="tabular" data-testid="submitted-answered">{r.totalQuestions - r.unanswered} of {r.totalQuestions}</span>],
                  ['Unanswered', <span key="u" className="tabular">{r.unanswered}</span>],
                  ['Time taken', <span key="t" className="tabular">{fmtDuration(r.timeTakenSec)}</span>],
                  ['Submitted at', `${fmtDateTime(r.submittedAt)}${r.autoSubmitted ? ' (automatic)' : ''}`],
                  ['Attempt ID', <span key="i" className="tabular">{attempt.id}</span>],
                  ['Result processing', <StatusBadge key="p" status={reportReleased ? 'COMPLETED' : 'PENDING'} label={reportReleased ? 'Result available' : invalid ? 'Not released' : 'Held until review completes'} />],
                  ['Security review', <StatusBadge key="s" status={student.securityStatus} />],
                ]} />
              </div>
              <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4 sm:px-6">
                {reportReleased ? (<><Link href="/student/career-report" className={buttonClass('primary', 'lg')} data-testid="view-report">View Career Report</Link><Link href="/student/results" className={buttonClass('outline', 'lg')}>View results</Link></>)
                  : (<><Link href="/student/dashboard" className={buttonClass('dark', 'lg')}>Go to Overview</Link><Link href="/student/support" className={buttonClass('outline', 'lg')}>{invalid ? 'Appeal the decision' : 'Report a technical issue'}</Link></>)}
              </div>
            </div>
          </div>
        );
      }}
    </StudentGate>
  );
}
