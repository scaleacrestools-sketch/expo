'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Download, Mail, MessageCircle } from 'lucide-react';
import { Alert, Button, Card, DemoBadge, KeyValue, PageSkeleton, buttonClass } from '@/components/ui';
import { useStudent } from '@/hooks/use-student';
import { downloadReceipt } from '@/features/payments/receipt';
import { fmtDateTime, inr } from '@/lib/utils';

export function SuccessClient() {
  const paymentId = useSearchParams().get('payment');
  const { db, student, ready } = useStudent();
  if (!ready) return <div className="container-page py-12"><PageSkeleton /></div>;
  const payment = db!.payments.find((p) => p.gatewayPaymentId === paymentId && p.studentId === student?.id);
  if (!student || !payment || payment.status !== 'CAPTURED') {
    return <div className="container-page max-w-lg py-20 text-center"><h1 className="text-2xl font-bold">We could not find this payment</h1><p className="mt-2 text-sm text-ink-500">If you completed a payment, it will appear in your dashboard once verified.</p><Link href="/student/dashboard" className={buttonClass('dark', 'md', 'mt-6')}>Go to dashboard</Link></div>;
  }
  const wa = db!.notifications.find((n) => n.studentId === student.id && n.template === 'wa_payment_success');
  const em = db!.notifications.find((n) => n.studentId === student.id && n.template === 'em_payment_success');
  return (
    <div className="bg-surface py-10">
      <div className="container-page max-w-4xl">
        <Card className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success-soft text-success"><CheckCircle2 className="h-6 w-6" /></span>
              <div><h1 className="text-2xl font-bold" data-testid="payment-success">Payment verified. Your assessment is ready.</h1><p className="mt-1 text-sm text-ink-500">You can start any time before your access expires. Once you begin, you get the full {db!.settings.assessment.durationMinutes} minutes.</p></div>
            </div>
            {payment.simulated && <DemoBadge label="Simulated payment" />}
          </div>
          <div className="mt-6 rounded-xl border border-line bg-surface/60 p-5">
            <KeyValue cols={3} items={[
              ['Candidate ID', <span key="c" className="tabular" data-testid="candidate-id">{student.id}</span>], ['Amount paid', inr(payment.amountPaise)], ['Payment reference', <span key="p" className="tabular">{payment.gatewayPaymentId}</span>],
              ['Paid at', fmtDateTime(payment.capturedAt)], ['Access opens', fmtDateTime(student.access?.start)], ['Access valid until', <span key="e" className="text-ink-900" data-testid="access-expiry">{fmtDateTime(student.access?.expiry)}</span>],
            ]} />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/student/assessment/instructions" className={buttonClass('primary', 'lg')}>Start My Assessment</Link>
            <Link href="/student/dashboard" className={buttonClass('outline', 'lg')}>Go to dashboard</Link>
            <Button variant="ghost" size="lg" onClick={() => downloadReceipt(student, payment)}><Download className="h-4 w-4" />Download receipt</Button>
          </div>
        </Card>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {[{ n: wa, icon: MessageCircle, title: 'WhatsApp confirmation' }, { n: em, icon: Mail, title: 'Email confirmation' }].map(({ n, icon: Icon, title }) => (
            <Card key={title} className="p-5">
              <div className="flex items-center justify-between"><p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><Icon className="h-4 w-4" />{title}</p><DemoBadge label="Simulated" /></div>
              {n ? (<>
                <p className="mt-1 text-[12px] text-ink-400">To {n.to} · queued instantly at {fmtDateTime(n.queuedAt)} · {n.status.toLowerCase()}</p>
                {n.subject && <p className="mt-3 text-[13px] font-semibold text-ink-900">{n.subject}</p>}
                <pre className="scroll-thin mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-lg bg-surface p-3 font-sans text-[12.5px] leading-relaxed text-ink-700">{n.body}</pre>
                {n.button && <span className="mt-3 inline-flex rounded-md border border-line px-2.5 py-1 text-[12px] font-medium text-ink-700">Button: {n.button.label}</span>}
              </>) : <p className="mt-3 text-[13px] text-ink-500">This channel is disabled in the automation rules.</p>}
            </Card>
          ))}
        </div>
        <Alert tone="info" className="mt-5">In this preview, messages are written to a notification outbox instead of being sent. Connecting the WhatsApp and email providers sends them for real, at any hour, the moment payment is verified.</Alert>
      </div>
    </div>
  );
}
