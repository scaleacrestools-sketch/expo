'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, Download } from 'lucide-react';
import { Button, PageSkeleton, StatusBadge, buttonClass } from '@/components/ui';
import { FunnelFrame } from '@/components/funnel/funnel-frame';
import { useStudent } from '@/hooks/use-student';
import { downloadReceipt } from '@/features/payments/receipt';
import { fmtDateTime, inr } from '@/lib/utils';
import type { NotificationLog } from '@/types';

function Delivery({ n }: { n?: NotificationLog }) {
  if (!n) return <span className="text-ink-500">Not sent (channel disabled)</span>;
  return <span className="inline-flex flex-wrap items-center gap-x-2"><StatusBadge status={n.status} /><span className="break-all text-ink-500">to {n.to}</span></span>;
}

export function SuccessClient() {
  const paymentId = useSearchParams().get('payment');
  const { db, student, ready } = useStudent();
  if (!ready) return <FunnelFrame width="max-w-[720px]"><PageSkeleton /></FunnelFrame>;
  const payment = db!.payments.find((p) => p.gatewayPaymentId === paymentId && p.studentId === student?.id);
  if (!student || !payment || payment.status !== 'CAPTURED') {
    return (
      <FunnelFrame width="max-w-[560px]">
        <div className="panel px-6 py-8">
          <h1 className="text-[20px] font-semibold text-ink-900">We could not find this payment</h1>
          <p className="mt-1.5 text-[14px] text-ink-500">If you completed a payment, it appears in your account once it has been verified.</p>
          <Link href="/student/dashboard" className={buttonClass('outline', 'md', 'mt-5')}>Go to my dashboard</Link>
        </div>
      </FunnelFrame>
    );
  }
  const a = db!.settings.assessment;
  const wa = db!.notifications.find((n) => n.studentId === student.id && n.template === 'wa_payment_success');
  const em = db!.notifications.find((n) => n.studentId === student.id && n.template === 'em_payment_success');
  const rows: [string, React.ReactNode][] = [
    ['Candidate ID', <span key="c" className="tabular" data-testid="candidate-id">{student.id}</span>],
    ['Amount', <span key="a" className="tabular">{inr(payment.amountPaise)}</span>],
    ['Transaction Reference', <span key="t" className="tabular break-all">{payment.gatewayPaymentId}</span>],
    ['Paid at', fmtDateTime(payment.capturedAt)],
    ['Duration', `${a.durationMinutes} minutes, ${a.totalQuestions} questions`],
    ['Access Expiry', <span key="e" className="tabular" data-testid="access-expiry">{fmtDateTime(student.access?.expiry)}</span>],
    ['Email confirmation', <Delivery key="em" n={em} />],
    ['WhatsApp confirmation', <Delivery key="wa" n={wa} />],
  ];
  return (
    <FunnelFrame width="max-w-[720px]" demoLabel={payment.simulated ? 'Demo mode: simulated payment' : undefined}>
      <div className="panel">
        <div className="flex items-start gap-3.5 border-b border-line px-5 py-5 sm:px-6">
          <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success text-white"><Check className="h-4 w-4" strokeWidth={3} /></span>
          <div>
            <h1 className="text-[24px] font-semibold leading-tight text-ink-900" data-testid="payment-success">Payment Successful</h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-700">Your assessment is available for the next {a.accessHours} hours. You can start anytime before your access expires.</p>
          </div>
        </div>
        <dl className="divide-y divide-line px-5 text-[13.5px] sm:px-6">
          {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[124px_1fr] gap-3 py-2.5 sm:grid-cols-[200px_1fr]"><dt className="text-ink-500">{k}</dt><dd className="min-w-0 text-ink-900">{v}</dd></div>)}
        </dl>
        <div className="flex flex-col gap-2.5 border-t border-line px-5 py-4 sm:flex-row sm:px-6">
          <Link href="/student/assessment" className={buttonClass('primary', 'lg')} data-testid="go-assessment">Go to My Assessment</Link>
          <Button variant="outline" size="lg" onClick={() => downloadReceipt(student, payment)} data-testid="download-receipt"><Download className="h-4 w-4" />Download Receipt</Button>
        </div>
      </div>
      <p className="mt-3 text-[12.5px] leading-relaxed text-ink-500">
        Access times are shown in India Standard Time. Once you begin, you get the full {a.durationMinutes} minutes even if the access window closes during your attempt.
        {payment.simulated && ' In this preview, confirmation messages are written to a notification outbox instead of being sent.'}
      </p>
    </FunnelFrame>
  );
}
