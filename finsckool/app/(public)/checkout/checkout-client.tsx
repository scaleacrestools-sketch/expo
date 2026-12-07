'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { Alert, Button, DemoBadge, PageSkeleton, buttonClass } from '@/components/ui';
import { FunnelFrame } from '@/components/funnel/funnel-frame';
import { DEMO_MODE } from '@/config/app';
import { api } from '@/hooks/use-session';
import { useStudent } from '@/hooks/use-student';
import { applyVerifiedPayment, recordOrder, recordPaymentOutcome } from '@/services/mock/actions';
import { cn, inr } from '@/lib/utils';

type Phase = 'idle' | 'order' | 'gateway' | 'verifying' | 'pending';

export function CheckoutClient() {
  const router = useRouter();
  const { db, student, ready, session } = useStudent();
  const [phase, setPhase] = React.useState<Phase>('idle');
  const [error, setError] = React.useState('');
  const [order, setOrder] = React.useState<{ id: string; token: string } | null>(null);

  if (!ready) return <FunnelFrame><PageSkeleton /></FunnelFrame>;
  if (!session || session.role !== 'STUDENT' || !student) {
    return (
      <FunnelFrame width="max-w-[560px]">
        <div className="panel px-6 py-8">
          <h1 className="text-[20px] font-semibold text-ink-900">Sign in to continue to payment</h1>
          <p className="mt-1.5 text-[14px] text-ink-500">Complete registration or sign in to your candidate account first.</p>
          <div className="mt-5 flex flex-wrap gap-2.5"><Link href="/register" className={buttonClass('primary')}>Register</Link><Link href="/login?next=/checkout" className={buttonClass('outline')}>Sign in</Link></div>
        </div>
      </FunnelFrame>
    );
  }
  const fee = db!.settings.payment.assessmentFeePaise;
  const a = db!.settings.assessment;

  if (student.paymentStatus === 'SUCCESS') {
    return (
      <FunnelFrame width="max-w-[560px]">
        <div className="panel px-6 py-8">
          <h1 className="text-[20px] font-semibold text-ink-900">Payment already received</h1>
          <p className="mt-1.5 text-[14px] text-ink-500">Your assessment fee has been paid. A second payment is not required.</p>
          <Link href="/student/assessment" className={buttonClass('primary', 'md', 'mt-5')}>Go to My Assessment</Link>
        </div>
      </FunnelFrame>
    );
  }

  const start = async () => {
    setError(''); setPhase('order');
    const r = await api<{ order: { id: string; amountPaise: number }; orderToken: string }>('/api/payments/order', { purpose: 'ASSESSMENT', demoFeePaise: fee });
    if (!r.ok) { setError(r.message); setPhase('idle'); return; }
    recordOrder(student.id, r.data.order.id, r.data.order.amountPaise);
    setOrder({ id: r.data.order.id, token: r.data.orderToken }); setPhase('gateway');
  };

  const simulate = async (outcome: 'success' | 'failure' | 'pending') => {
    if (!order) return;
    setError(''); setPhase('verifying');
    const sim = await api<any>('/api/payments/simulate', { orderToken: order.token, outcome });
    if (!sim.ok) { setError(sim.message); setPhase('gateway'); return; }
    if (sim.data.status === 'failed') { recordPaymentOutcome(student.id, order.id, 'FAILED', sim.data.razorpay_payment_id); router.push(`/payment/failed?order=${order.id}&reason=${encodeURIComponent(sim.data.error.description)}`); return; }
    if (sim.data.status === 'pending') { recordPaymentOutcome(student.id, order.id, 'PENDING', sim.data.razorpay_payment_id); setPhase('pending'); return; }
    // The browser callback alone grants nothing: access is applied only from the server's verification response.
    const v = await api<any>('/api/payments/verify', { orderToken: order.token, razorpay_order_id: sim.data.razorpay_order_id, razorpay_payment_id: sim.data.razorpay_payment_id, razorpay_signature: sim.data.razorpay_signature, gatewayRecord: sim.data.gatewayRecord, demoAccessHours: a.accessHours });
    if (!v.ok) { recordPaymentOutcome(student.id, order.id, 'FAILED'); router.push(`/payment/failed?order=${order.id}&reason=${encodeURIComponent(v.message)}`); return; }
    applyVerifiedPayment(student.id, v.data);
    router.push(`/payment/success?payment=${v.data.payment.id}`);
  };

  const busy = phase === 'verifying';
  const outcomes = [
    { k: 'success' as const, t: 'Successful payment', d: 'Signature, amount and order ownership are verified on the server, then access is granted.', dot: 'bg-success' },
    { k: 'failure' as const, t: 'Failed payment', d: 'Declined by the bank. No access is granted and you can retry.', dot: 'bg-danger' },
    { k: 'pending' as const, t: 'Pending payment', d: 'Awaiting bank confirmation. Access stays locked until capture.', dot: 'bg-warning' },
  ];
  const H = ({ children }: { children: React.ReactNode }) => <h2 className="text-[14px] font-semibold text-ink-900">{children}</h2>;

  return (
    <FunnelFrame demoLabel="Demo mode: simulated payment">
      <div className="mb-5">
        <h1 className="text-[24px] font-semibold text-ink-900">Checkout</h1>
        <p className="mt-1 text-[14px] text-ink-500">Registration complete. Pay the assessment fee to open your {a.accessHours}-hour access window.</p>
      </div>
      {student.paymentStatus === 'FAILED' && phase === 'idle' && <Alert tone="warning" className="mb-4" title="Your previous payment attempt did not go through">No assessment access was granted. You can retry below.</Alert>}
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <div className="panel divide-y divide-line">
          <section className="p-5">
            <H>Candidate</H>
            <dl className="mt-3 grid gap-x-6 gap-y-3 text-[13.5px] sm:grid-cols-2">
              {([['Name', student.name], ['Candidate ID', <span key="i" className="tabular">{student.id}</span>], ['Email', student.email], ['WhatsApp', `+91 ${student.phone}`]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[12.5px] text-ink-500">{k}</dt><dd className="mt-0.5 break-words text-ink-900">{v}</dd></div>)}
            </dl>
          </section>

          <section className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><H>Payment method</H>{phase !== 'idle' && phase !== 'order' && DEMO_MODE && <DemoBadge label="No real money is charged" />}</div>
            {phase === 'idle' || phase === 'order' ? (
              <>
                <div className="mt-3 flex items-start gap-3 rounded-md border border-brand bg-brand-50 px-3.5 py-3">
                  <span aria-hidden className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[5px] border-ink-900 bg-white" />
                  <div><p className="text-[14px] font-medium text-ink-900">Razorpay</p><p className="text-[12.5px] text-ink-500">UPI, debit and credit cards, net banking and wallets</p></div>
                </div>
                {DEMO_MODE && <p className="mt-2.5 text-[12.5px] text-ink-500">This preview uses a simulated gateway. The next screen lets you choose a payment outcome; no real money is charged.</p>}
                <Button variant="primary" size="lg" className="mt-5 w-full sm:w-auto sm:min-w-[220px]" onClick={start} loading={phase === 'order'} data-testid="pay-now"><Lock className="h-4 w-4" />Pay {inr(fee)}</Button>
              </>
            ) : phase === 'pending' ? (
              <div data-testid="pending-state" className="mt-3">
                <Alert tone="warning" title="Payment pending confirmation">Your bank has not confirmed this payment yet. Assessment access is not granted until the payment is captured and verified. If the amount was debited, it is confirmed or reversed by the gateway.</Alert>
                <div className="mt-4 flex flex-wrap gap-2.5"><Button variant="dark" onClick={() => simulate('success')} data-testid="sim-confirm">Simulate bank confirmation</Button><Button variant="outline" onClick={() => { setOrder(null); setPhase('idle'); }}>Start a new payment</Button></div>
              </div>
            ) : (
              <div className="mt-3">
                <p className="text-[13.5px] text-ink-700">Simulated Razorpay checkout for order <span className="tabular text-ink-900">{order?.id}</span>, {inr(fee)}. Choose the outcome to demonstrate.</p>
                <div className="mt-3 divide-y divide-line overflow-hidden rounded-md border border-line-strong">
                  {outcomes.map((o) => (
                    <button key={o.k} type="button" disabled={busy} onClick={() => simulate(o.k)} data-testid={`sim-${o.k}`} className="flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors hover:bg-surface disabled:opacity-50">
                      <span aria-hidden className={cn('mt-[7px] h-2 w-2 shrink-0 rounded-full', o.dot)} />
                      <span><span className="block text-[14px] font-medium text-ink-900">{o.t}</span><span className="block text-[12.5px] text-ink-500">{o.d}</span></span>
                    </button>
                  ))}
                </div>
                {busy && <p className="mt-3 text-[13px] text-ink-500" role="status">Verifying payment with the server…</p>}
              </div>
            )}
          </section>

          <section className="p-5">
            <H>Secure payment</H>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-ink-700">
              <li>Card, UPI and bank details are entered on the payment gateway. Finsckool never sees or stores them.</li>
              <li>Assessment access is activated only after the server verifies the payment, not when the payment window closes.</li>
              <li>Do not refresh or close this page while the payment is being verified.</li>
              <li>If money is debited and the payment fails, your bank reverses it, usually within 5 to 7 working days.</li>
            </ul>
          </section>
        </div>

        <aside className="panel lg:sticky lg:top-6" aria-label="Order summary">
          <div className="p-5">
            <H>Order summary</H>
            <dl className="mt-3 text-[13.5px]">
              <div className="flex justify-between gap-4 py-1.5"><dt className="text-ink-700">{a.name}</dt><dd className="tabular text-ink-900">{inr(fee)}</dd></div>
              <div className="flex justify-between gap-4 py-1.5"><dt className="text-ink-500">Taxes and charges</dt><dd className="text-ink-500">Included</dd></div>
              <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-line pt-3"><dt className="font-medium text-ink-900">Total payable</dt><dd className="tabular text-[20px] font-semibold text-ink-900" data-testid="order-total">{inr(fee)}</dd></div>
            </dl>
          </div>
          <div className="border-t border-line p-5">
            <H>Examination details</H>
            <dl className="mt-2 divide-y divide-line text-[13.5px]">
              {([['Validity', `${a.accessHours} hours from payment`], ['Duration', `${a.durationMinutes} minutes`], ['Questions', String(a.totalQuestions)], ['Total marks', String(a.totalMarks)], ['Attempts', a.maxAttempts === 1 ? 'Single attempt' : String(a.maxAttempts)], ['Format', 'Online, proctored']] as [string, string][]).map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-ink-500">{k}</dt><dd className="tabular text-right text-ink-900">{v}</dd></div>)}
            </dl>
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-500">Optional paid training may be recommended based on your assessment performance. Refundable within {db!.settings.payment.refundWindowHours} hours if the assessment has not been started. <Link href="/refund-policy" className="link">Refund policy</Link></p>
          </div>
        </aside>
      </div>
    </FunnelFrame>
  );
}
