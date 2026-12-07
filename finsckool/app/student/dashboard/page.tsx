'use client';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Alert, DefList, DemoBadge, Section, StatusBadge, buttonClass } from '@/components/ui';
import { Countdown, JourneyStatus, StudentGate, Timeline, type Step } from '@/components/student/bits';
import { journeyState, type JourneyState } from '@/hooks/use-student';
import { fmtDateTime, fmtDuration, inr, relTime } from '@/lib/utils';

export default function StudentDashboard() {
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const state: JourneyState = journeyState(student);
        const a = db.settings.assessment;
        const fee = db.settings.payment.assessmentFeePaise;
        const r = attempt?.result;
        const messages = db.notifications.filter((n) => n.studentId === student.id && n.status !== 'CANCELLED' && (!n.scheduledFor || Date.parse(n.scheduledFor) <= Date.now())).sort((x, y) => Date.parse(y.sentAt ?? y.queuedAt) - Date.parse(x.sentAt ?? x.queuedAt)).slice(0, 5);
        const booking = db.bookings.filter((b) => b.studentId === student.id && b.status === 'BOOKED' && Date.parse(b.at) > Date.now()).sort((x, y) => Date.parse(x.at) - Date.parse(y.at))[0];
        const counsellor = db.counsellors.find((c) => c.id === booking?.counsellorId);
        const counselled = db.bookings.some((b) => b.studentId === student.id && b.status === 'COMPLETED');
        const paid = student.paymentStatus === 'SUCCESS';
        const done = student.assessmentStatus === 'COMPLETED';
        const payment = db.payments.find((p) => p.studentId === student.id && p.status === 'CAPTURED');

        // One stage, one primary action.
        let stage: { title: string; body: React.ReactNode; primary?: [string, string, string?]; secondary?: [string, string] };
        if (state === 'PAYMENT_PENDING') stage = { title: 'Pay the assessment fee to open your access', body: student.paymentStatus === 'FAILED' ? 'Your last payment attempt did not go through and no access was granted. You can retry now.' : `The one-time fee is ${inr(fee)}. Your ${a.accessHours}-hour access starts when the payment is verified.`, primary: ['/checkout', `Pay ${inr(fee)}`] };
        else if (state === 'AVAILABLE') stage = { title: 'Your assessment is ready to start', body: <>Start any time before <span className="font-medium text-ink-900">{fmtDateTime(student.access?.expiry)}</span>. If you start before then, you get the full {a.durationMinutes} minutes.</>, primary: ['/student/assessment/instructions', 'Start Assessment', 'start-assessment'], secondary: ['/student/assessment', 'Assessment details'] };
        else if (state === 'IN_PROGRESS') stage = { title: 'You have an assessment in progress', body: <>The server timer ends at <span className="font-medium text-ink-900">{fmtDateTime(attempt?.deadline)}</span>. Your saved answers are waiting.</>, primary: ['/student/assessment/exam', 'Resume assessment'] };
        else if (state === 'UNDER_REVIEW') stage = { title: 'Your attempt is under security review', body: 'Security events were recorded during your attempt, so a reviewer checks it before your result is released. This is a routine check and not a finding of malpractice. Reviews usually take up to 2 working days.', secondary: ['/student/support', 'Report a technical issue or appeal'] };
        else if (state === 'REPORT_AVAILABLE' && booking) stage = { title: 'Your counselling session is booked', body: <>{booking.mode === 'VIDEO' ? 'Video call' : 'Phone call'} with {counsellor?.name ?? 'your counsellor'} on <span className="font-medium text-ink-900">{fmtDateTime(booking.at)}</span>.</>, primary: ['/student/counselling', 'Manage appointment'], secondary: ['/student/career-report', 'Open Career Report'] };
        else if (state === 'REPORT_AVAILABLE') stage = { title: 'Your result is available', body: `${r?.category.label ?? 'Your Career Report'}. Review your subject-wise performance and recommended next steps.`, primary: ['/student/career-report', 'View Career Report'], secondary: counselled ? ['/student/career-pathway', 'Career Pathway'] : ['/student/counselling', 'Book career consultation'] };
        else if (state === 'EXPIRED') stage = { title: 'Your assessment access has expired', body: `The access window closed on ${fmtDateTime(student.access?.expiry)} before the assessment was started. Contact support and we will review your case.`, primary: ['/student/support', 'Contact support'] };
        else if (state === 'INVALIDATED') stage = { title: 'This attempt was invalidated after a manual review', body: 'A reviewer made this decision after examining the recorded events. If you believe it is wrong or you had a technical problem, you can appeal.', primary: ['/student/support', 'Appeal the decision'] };
        else stage = { title: 'Your assessment fee was refunded', body: 'The refund goes back to your original payment method.', secondary: ['/student/payments', 'View payments'] };

        const steps: Step[] = [
          { label: 'Registration', state: 'done', note: fmtDateTime(student.createdAt) },
          { label: 'Payment', state: paid ? 'done' : state === 'REFUNDED' ? 'issue' : 'current', note: paid ? `${inr(payment?.amountPaise ?? fee)} verified ${fmtDateTime(payment?.capturedAt ?? student.access?.start)}` : state === 'REFUNDED' ? 'Refunded' : student.paymentStatus === 'FAILED' ? 'Last attempt failed' : 'Not paid yet' },
          { label: 'Assessment', state: done ? 'done' : state === 'EXPIRED' ? 'issue' : state === 'AVAILABLE' || state === 'IN_PROGRESS' ? 'current' : 'todo', note: done && r ? `Submitted ${fmtDateTime(r.submittedAt)}` : state === 'EXPIRED' ? 'Access expired' : state === 'IN_PROGRESS' ? 'In progress' : state === 'AVAILABLE' ? `Available until ${fmtDateTime(student.access?.expiry)}` : undefined },
          { label: 'Security review', state: !done ? 'todo' : state === 'UNDER_REVIEW' ? 'current' : state === 'INVALIDATED' ? 'issue' : 'done', note: !done ? undefined : state === 'UNDER_REVIEW' ? 'With a reviewer' : state === 'INVALIDATED' ? 'Attempt invalidated' : student.securityStatus === 'CLEAR' ? 'Clear' : 'Review completed' },
          { label: 'Result and Career Report', state: reportReleased ? 'done' : 'todo', note: reportReleased && r ? `${r.scorePct}% overall` : undefined },
          { label: 'Career consultation', state: counselled ? 'done' : reportReleased ? 'current' : 'todo', note: booking ? `Booked for ${fmtDateTime(booking.at)}` : counselled ? 'Completed' : undefined },
          { label: 'Career pathway', state: counselled ? 'current' : 'todo', note: counselled ? 'Agreed with your counsellor' : undefined },
        ];

        return (
          <div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <div className="min-w-0"><h1 className="truncate text-[22px] font-semibold leading-7 text-ink-900">{student.name}</h1><p className="mt-0.5 text-[13px] text-ink-500">Candidate ID <span className="tabular text-ink-900">{student.id}</span><span className="mx-2 text-ink-300">|</span>{a.name}</p></div>
              <JourneyStatus state={state} testid="journey-state" />
            </div>

            <div className="panel grid lg:grid-cols-[1fr_340px]">
              <div className="p-5 sm:p-6">
                <h2 className="text-[18px] font-semibold leading-6 text-ink-900">{stage.title}</h2>
                <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-ink-500">{stage.body}</p>
                {state === 'AVAILABLE' && student.retestAllowed && <Alert tone="info" className="mt-4" title="Reassessment granted">{student.retestAllowed.reason}</Alert>}
                {(stage.primary || stage.secondary) && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {stage.primary && <Link href={stage.primary[0]} className={buttonClass('primary', 'lg')} data-testid={stage.primary[2] ?? 'primary-action'}>{stage.primary[1]}<ArrowRight className="h-4 w-4" /></Link>}
                    {stage.secondary && <Link href={stage.secondary[0]} className={buttonClass('outline', 'lg')}>{stage.secondary[1]}</Link>}
                  </div>
                )}
              </div>
              <div className="border-t border-line px-5 py-3 lg:border-l lg:border-t-0">
                <DefList items={[
                  ['Payment', <StatusBadge key="p" status={student.paymentStatus} />],
                  ['Assessment', <StatusBadge key="a" status={student.assessmentStatus} />],
                  ...(state === 'AVAILABLE' && student.access ? [['Access expires', fmtDateTime(student.access.expiry)], ['Time left to start', <Countdown key="c" expiry={student.access.expiry} />]] as [React.ReactNode, React.ReactNode][] : []),
                  ...(done ? [['Security review', <StatusBadge key="s" status={student.securityStatus} />]] as [React.ReactNode, React.ReactNode][] : []),
                  ...(reportReleased && r ? [['Overall score', <span key="o" className="tabular">{r.scorePct}%</span>], ['Marks', <span key="m" className="tabular">{r.marksAwarded} / {r.totalMarks}</span>]] as [React.ReactNode, React.ReactNode][] : []),
                ]} />
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[340px_1fr]">
              <Section title="Journey"><Timeline steps={steps} /></Section>
              <div className="space-y-5">
                <Section title="Examination information" actions={<Link href="/student/assessment" className="link text-[13px]">Details</Link>}>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                    {([['Questions', a.totalQuestions], ['Duration', `${a.durationMinutes} min`], ['Total marks', a.totalMarks], ['Negative marking', a.negativeMarking > 0 ? `${a.negativeMarking} per wrong answer` : 'None'], ['Attempts', a.maxAttempts], ['Access window', `${a.accessHours} hours`], ['Device', 'Laptop or desktop'], ['Time taken', r && reportReleased ? fmtDuration(r.timeTakenSec) : 'Not applicable yet']] as [string, React.ReactNode][]).map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd className="tabular mt-0.5 text-[13.5px] text-ink-900">{v}</dd></div>)}
                  </dl>
                </Section>
                <Section title="Recent communication" flush actions={<DemoBadge label="Simulated delivery" />}>
                  {messages.length === 0 ? <p className="px-4 py-5 text-[13px] text-ink-500">No messages yet. Payment confirmations, reminders and result alerts are listed here.</p> : (
                    <table className="w-full">
                      <tbody>
                        {messages.map((n) => (
                          <tr key={n.id} className="border-b border-line last:border-0">
                            <td className="td w-[84px] text-ink-500">{n.channel === 'WHATSAPP' ? 'WhatsApp' : 'Email'}</td>
                            <td className="td"><p className="line-clamp-1 text-ink-900">{n.subject ?? n.body.split('\n')[0]}</p></td>
                            <td className="td hidden w-[110px] sm:table-cell"><StatusBadge status={n.status} /></td>
                            <td className="td w-[96px] whitespace-nowrap text-right text-ink-500">{relTime(n.sentAt ?? n.queuedAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </Section>
                <div className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <p className="text-[13px] text-ink-500">Need help? Write to <a href={`mailto:${db.settings.privacy.supportEmail}`} className="link">{db.settings.privacy.supportEmail}</a> and quote your Candidate ID.</p>
                  <Link href="/student/support" className={buttonClass('outline', 'sm')}>Support</Link>
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </StudentGate>
  );
}
