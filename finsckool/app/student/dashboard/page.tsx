'use client';
import Link from 'next/link';
import { ArrowRight, Bell, CalendarClock, CheckCircle2, Circle, ClipboardList, CreditCard, FileText, Mail, MessageCircle, ShieldAlert, UserCircle } from 'lucide-react';
import { Alert, Badge, Card, CardBody, CardHeader, DemoBadge, EmptyState, PageHeader, Progress, StatusBadge, buttonClass } from '@/components/ui';
import { AccessCountdown, StudentGate } from '@/components/assessment/student-bits';
import { ScoreRing } from '@/components/assessment/score-ring';
import { JOURNEY_LABEL, journeyState, type JourneyState } from '@/hooks/use-student';
import { cn, fmtDateTime, inr, relTime } from '@/lib/utils';
import type { Student } from '@/types';

const TONE: Record<JourneyState, 'amber' | 'green' | 'blue' | 'red' | 'slate' | 'purple'> = {
  PAYMENT_PENDING: 'amber', AVAILABLE: 'green', IN_PROGRESS: 'blue', UNDER_REVIEW: 'amber', REPORT_AVAILABLE: 'green', EXPIRED: 'red', INVALIDATED: 'red', REFUNDED: 'slate',
};

function profileCompletion(s: Student) {
  const checks: [string, boolean][] = [
    ['Contact details', !!(s.name && s.email && s.phone)], ['City and state', !!(s.city && s.state)], ['Education', !!s.qualification],
    ['Experience or college', s.candidateType === 'WORKING_PROFESSIONAL' ? !!(s.company && s.designation) : !!s.college],
    ['Finance domains of interest', s.domains.length > 0], ['Career goals', !!s.careerGoals], ['Expected CTC', s.expectedCtc != null],
  ];
  return { checks, pct: Math.round((checks.filter(([, ok]) => ok).length / checks.length) * 100) };
}

export default function StudentDashboard() {
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const state = journeyState(student);
        const a = db.settings.assessment;
        const fee = db.settings.payment.assessmentFeePaise;
        const notifications = db.notifications.filter((n) => n.studentId === student.id && n.status !== 'CANCELLED' && (!n.scheduledFor || Date.parse(n.scheduledFor) <= Date.now())).sort((x, y) => Date.parse(y.sentAt ?? y.queuedAt) - Date.parse(x.sentAt ?? x.queuedAt)).slice(0, 5);
        const booking = db.bookings.filter((b) => b.studentId === student.id && b.status === 'BOOKED' && Date.parse(b.at) > Date.now()).sort((x, y) => Date.parse(x.at) - Date.parse(y.at))[0];
        const counsellor = db.counsellors.find((c) => c.id === booking?.counsellorId);
        const enrolled = db.enrollments.find((e) => e.studentId === student.id && e.status !== 'WITHDRAWN');
        const apps = db.applications.filter((x) => x.studentId === student.id);
        const { checks, pct } = profileCompletion(student);
        const steps: [string, boolean, boolean][] = [
          ['Registered', true, false], ['Fee paid', student.paymentStatus === 'SUCCESS', state === 'PAYMENT_PENDING'],
          ['Assessment completed', student.assessmentStatus === 'COMPLETED', state === 'AVAILABLE' || state === 'IN_PROGRESS'],
          ['Report released', reportReleased, state === 'UNDER_REVIEW'], ['Counselling', db.bookings.some((b) => b.studentId === student.id && b.status === 'COMPLETED'), reportReleased && !enrolled],
          ['Skill building', !!enrolled && enrolled.status === 'COMPLETED', !!enrolled && enrolled.status !== 'COMPLETED'], ['Placement process', apps.some((x) => x.stage === 'JOINED'), apps.length > 0],
        ];
        return (
          <div className="space-y-6">
            <PageHeader eyebrow={`Candidate ID ${student.id}`} title={`Welcome, ${student.name.split(' ')[0]}`} description="Everything about your Finance Career Assessment, in one place."
              actions={<Badge tone={TONE[state]} dot className="px-3 py-1 text-[13px]"><span data-testid="journey-state">{JOURNEY_LABEL[state]}</span></Badge>} />

            {/* Primary status card: one clear next action for each state */}
            <Card className="overflow-hidden">
              <div className="grid lg:grid-cols-[1.5fr_1fr]">
                <div className="p-6 sm:p-7">
                  {state === 'PAYMENT_PENDING' && (<>
                    <p className="eyebrow text-amber-700">Payment pending</p>
                    <h2 className="mt-1.5 text-xl font-bold">Complete your payment to unlock the assessment</h2>
                    <p className="mt-2 max-w-xl text-sm text-ink-500">{student.paymentStatus === 'FAILED' ? 'Your last payment attempt did not go through and no access was granted. You can retry now.' : `Pay the one-time assessment fee of ${inr(fee)}. Your ${a.accessHours}-hour access starts the moment the payment is verified.`}</p>
                    <Link href="/checkout" className={buttonClass('primary', 'lg', 'mt-5')}>Pay {inr(fee)} and unlock<ArrowRight className="h-4 w-4" /></Link>
                  </>)}
                  {state === 'AVAILABLE' && (<>
                    <p className="eyebrow text-success">Assessment available</p>
                    <h2 className="mt-1.5 text-xl font-bold">Your assessment is ready to start</h2>
                    <p className="mt-2 max-w-xl text-sm text-ink-500">{a.totalQuestions} questions in {a.durationMinutes} minutes. Start any time before <span className="font-semibold text-ink-900">{fmtDateTime(student.access?.expiry)}</span>. If you start before then, you get the full {a.durationMinutes} minutes.</p>
                    {student.retestAllowed && <Alert tone="info" className="mt-4" title="Reassessment granted">{student.retestAllowed.reason}</Alert>}
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link href="/student/assessment/instructions" className={buttonClass('primary', 'lg')} data-testid="start-assessment">Start Assessment<ArrowRight className="h-4 w-4" /></Link>
                      <Link href="/student/assessment" className={buttonClass('outline', 'lg')}>Assessment details</Link>
                    </div>
                  </>)}
                  {state === 'IN_PROGRESS' && (<>
                    <p className="eyebrow text-info">Assessment in progress</p>
                    <h2 className="mt-1.5 text-xl font-bold">You have an assessment in progress</h2>
                    <p className="mt-2 max-w-xl text-sm text-ink-500">The timer is running on the server and ends at <span className="font-semibold text-ink-900">{fmtDateTime(attempt?.deadline)}</span>. Your saved answers are waiting for you.</p>
                    <Link href="/student/assessment/exam" className={buttonClass('primary', 'lg', 'mt-5')}>Resume assessment<ArrowRight className="h-4 w-4" /></Link>
                  </>)}
                  {state === 'UNDER_REVIEW' && (<>
                    <p className="eyebrow text-amber-700">Under security review</p>
                    <h2 className="mt-1.5 text-xl font-bold">Your attempt is being reviewed</h2>
                    <p className="mt-2 max-w-xl text-sm text-ink-500">Some security events were recorded during your attempt, so a reviewer will look at it before your report is released. This is a routine check and not a finding of malpractice. Reviews are usually completed within 2 working days.</p>
                    <Link href="/student/support" className={buttonClass('outline', 'md', 'mt-5')}><ShieldAlert className="h-4 w-4" />Report a technical issue or appeal</Link>
                  </>)}
                  {state === 'REPORT_AVAILABLE' && (<>
                    <p className="eyebrow text-success">Report available</p>
                    <h2 className="mt-1.5 text-xl font-bold">Your Career Readiness Report is ready</h2>
                    <p className="mt-2 max-w-xl text-sm text-ink-500">{attempt?.result?.category.label}. Review your subject-wise performance, skill gaps and recommended next steps.</p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link href="/student/career-report" className={buttonClass('primary', 'lg')}>View my report<ArrowRight className="h-4 w-4" /></Link>
                      {!booking && <Link href="/student/counselling" className={buttonClass('outline', 'lg')}>Book counselling</Link>}
                    </div>
                  </>)}
                  {state === 'EXPIRED' && (<>
                    <p className="eyebrow text-danger">Assessment expired</p>
                    <h2 className="mt-1.5 text-xl font-bold">Your assessment access has expired</h2>
                    <p className="mt-2 max-w-xl text-sm text-ink-500">The access window closed on {fmtDateTime(student.access?.expiry)} before the assessment was started. Contact support and we will review your case.</p>
                    <Link href="/student/support" className={buttonClass('dark', 'md', 'mt-5')}>Contact support</Link>
                  </>)}
                  {state === 'INVALIDATED' && (<>
                    <p className="eyebrow text-danger">Attempt invalidated</p>
                    <h2 className="mt-1.5 text-xl font-bold">This attempt was invalidated after a manual review</h2>
                    <p className="mt-2 max-w-xl text-sm text-ink-500">A reviewer made this decision after examining the recorded evidence. If you believe this is wrong or you had a technical problem, you can appeal.</p>
                    <Link href="/student/support" className={buttonClass('dark', 'md', 'mt-5')}>Appeal the decision</Link>
                  </>)}
                  {state === 'REFUNDED' && (<>
                    <p className="eyebrow">Refunded</p>
                    <h2 className="mt-1.5 text-xl font-bold">Your assessment fee was refunded</h2>
                    <p className="mt-2 max-w-xl text-sm text-ink-500">The refund goes back to your original payment method. You can register again whenever you are ready.</p>
                    <Link href="/student/payments" className={buttonClass('outline', 'md', 'mt-5')}>View payment history</Link>
                  </>)}
                </div>
                <div className="flex flex-col justify-center border-t border-line bg-surface/70 p-6 sm:p-7 lg:border-l lg:border-t-0">
                  {state === 'AVAILABLE' && student.access ? (<>
                    <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-400">Time left to start</p>
                    <AccessCountdown expiry={student.access.expiry} className="mt-3" />
                    <p className="mt-3 text-[12.5px] text-ink-500">Access opened {fmtDateTime(student.access.start)}</p>
                  </>) : state === 'REPORT_AVAILABLE' && attempt?.result ? (
                    <div className="flex items-center gap-5"><ScoreRing value={attempt.result.scorePct} size={110} label="Overall" /><div className="text-sm"><p className="text-ink-500">Correct</p><p className="tabular text-lg font-bold text-ink-900">{attempt.result.correct} / {attempt.result.totalQuestions}</p><p className="mt-1 text-ink-500">Marks</p><p className="tabular text-lg font-bold text-ink-900">{attempt.result.marksAwarded} / {attempt.result.totalMarks}</p></div></div>
                  ) : (
                    <dl className="space-y-3 text-sm">
                      <div className="flex items-center justify-between gap-3"><dt className="text-ink-500">Payment</dt><dd><StatusBadge status={student.paymentStatus} /></dd></div>
                      <div className="flex items-center justify-between gap-3"><dt className="text-ink-500">Assessment</dt><dd><StatusBadge status={student.assessmentStatus} /></dd></div>
                      <div className="flex items-center justify-between gap-3"><dt className="text-ink-500">Security review</dt><dd><StatusBadge status={student.securityStatus} /></dd></div>
                    </dl>
                  )}
                </div>
              </div>
            </Card>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader title="Your career pathway" description="Where you are in the Finsckool journey. Training is optional and recommended only when your results show a gap." />
                <CardBody>
                  <ol className="grid gap-3 sm:grid-cols-7">
                    {steps.map(([label, done, current], i) => (
                      <li key={label} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
                        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold', done ? 'border-success bg-success text-white' : current ? 'border-brand bg-brand text-ink-900' : 'border-line bg-white text-ink-400')}>{done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}</span>
                        <span className={cn('text-[12.5px] leading-tight', done || current ? 'font-semibold text-ink-900' : 'text-ink-500')}>{label}</span>
                      </li>
                    ))}
                  </ol>
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Profile completion" action={<Link href="/student/profile" className="text-[13px] font-medium text-ink-700 underline-offset-2 hover:underline">Edit</Link>} />
                <CardBody>
                  <div className="flex items-center justify-between text-sm"><span className="text-ink-500">Completed</span><span className="tabular font-semibold text-ink-900">{pct}%</span></div>
                  <Progress value={pct} tone={pct === 100 ? 'green' : 'brand'} className="mt-2" label="Profile completion" />
                  <ul className="mt-4 space-y-1.5">
                    {checks.filter(([, ok]) => !ok).slice(0, 3).map(([label]) => <li key={label} className="flex items-center gap-2 text-[13px] text-ink-500"><Circle className="h-3.5 w-3.5 text-ink-300" />Add {label.toLowerCase()}</li>)}
                    {pct === 100 && <li className="flex items-center gap-2 text-[13px] text-success"><CheckCircle2 className="h-3.5 w-3.5" />Your profile is complete</li>}
                  </ul>
                  <p className="mt-3 text-[12px] text-ink-400">A fuller profile makes your recommendations more specific.</p>
                </CardBody>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader title="Recent notifications" description="Messages sent to your WhatsApp and email." action={<DemoBadge label="Simulated delivery" />} />
                {notifications.length === 0 ? <EmptyState icon={Bell} title="No notifications yet" description="Payment confirmations, reminders and report alerts will appear here." /> : (
                  <ul className="divide-y divide-line">
                    {notifications.map((n) => (
                      <li key={n.id} className="flex gap-3 px-5 py-3.5">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-700">{n.channel === 'WHATSAPP' ? <MessageCircle className="h-4 w-4" /> : <Mail className="h-4 w-4" />}</span>
                        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink-900">{n.subject ?? n.body.split('\n')[0]}</p><p className="mt-0.5 line-clamp-1 text-[12.5px] text-ink-500">{n.body.replace(/\n+/g, ' ')}</p></div>
                        <span className="shrink-0 text-[12px] text-ink-400">{relTime(n.sentAt ?? n.queuedAt)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <div className="space-y-6">
                <Card>
                  <CardHeader title="Upcoming counselling" />
                  {booking ? (
                    <CardBody><div className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><CalendarClock className="h-5 w-5" /></span><div><p className="text-sm font-semibold text-ink-900">{fmtDateTime(booking.at)}</p><p className="text-[13px] text-ink-500">{booking.mode === 'VIDEO' ? 'Video call' : 'Phone call'} with {counsellor?.name ?? 'your counsellor'}</p></div></div><Link href="/student/counselling" className={buttonClass('outline', 'sm', 'mt-4 w-full')}>Manage session</Link></CardBody>
                  ) : <EmptyState icon={CalendarClock} title="No session booked" description={reportReleased ? 'Discuss your report with a career counsellor.' : 'Counselling opens once your report is ready.'} action={reportReleased ? <Link href="/student/counselling" className={buttonClass('dark', 'sm')}>Book a session</Link> : undefined} className="py-8" />}
                </Card>
                <Card>
                  <CardHeader title="Quick links" />
                  <CardBody className="grid gap-2">
                    {[['/student/assessment', 'Assessment instructions', ClipboardList], ['/student/career-report', 'Career Readiness Report', FileText], ['/student/payments', 'Payment history and receipt', CreditCard], ['/student/profile', 'Profile', UserCircle]].map(([href, label, Icon]: any) => (
                      <Link key={href} href={href} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-700 hover:bg-surface"><Icon className="h-4 w-4 text-ink-400" />{label}<ArrowRight className="ml-auto h-3.5 w-3.5 text-ink-300" /></Link>
                    ))}
                  </CardBody>
                </Card>
              </div>
            </div>
          </div>
        );
      }}
    </StudentGate>
  );
}
