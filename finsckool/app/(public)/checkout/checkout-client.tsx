'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, CircleDashed, Clock, CreditCard, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { Alert, Button, Card, DemoBadge, PageSkeleton, buttonClass } from '@/components/ui';
import { api } from '@/hooks/use-session';
import { useStudent } from '@/hooks/use-student';
import { applyVerifiedPayment, recordOrder, recordPaymentOutcome } from '@/services/mock/actions';
import { inr } from '@/lib/utils';

type Phase = 'idle' | 'order' | 'gateway' | 'verifying' | 'pending';

export function CheckoutClient() {
  const router = useRouter();
  const { db, student, ready, session } = useStudent();
  const [phase, setPhase] = React.useState<Phase>('idle');
  const [error, setError] = React.useState('');
  const [order, setOrder] = React.useState<{ id: string; token: string } | null>(null);

  if (!ready) return <div className="container-page py-12"><PageSkeleton /></div>;
  if (!session || session.role !== 'STUDENT' || !student) {
    return (
      <div className="container-page max-w-lg py-20 text-center">
        <h1 className="text-2xl font-bold">Sign in to continue to payment</h1>
        <p className="mt-2 text-sm text-ink-500">Register for the assessment or log in to your candidate account first.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/register" className={buttonClass('primary')}>Register</Link><Link href="/login?next=/checkout" className={buttonClass('outline')}>Student login</Link></div>
      </div>
    );
  }
  const fee = db!.settings.payment.assessmentFeePaise;
  const a = db!.settings.assessment;

  if (student.paymentStatus === 'SUCCESS') {
    return (
      <div className="container-page max-w-lg py-20 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
        <h1 className="mt-3 text-2xl font-bold">Payment already received</h1>
        <p className="mt-2 text-sm text-ink-500">Your assessment fee has been paid. A second payment is not required.</p>
        <Link href="/student/dashboard" className={buttonClass('dark', 'md', 'mt-6')}>Go to dashboard</Link>
      </div>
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

  return (
    <div className="bg-surface py-10">
      <div className="container-page grid max-w-5xl gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="eyebrow text-brand-700">Step 4 of 4</p>
          <h1 className="mt-1 text-[28px] font-bold">Complete your payment</h1>
          <p className="mt-1 text-sm text-ink-500">Candidate ID <span className="tabular font-semibold text-ink-900">{student.id}</span> · {student.email}</p>
          {student.paymentStatus === 'FAILED' && phase === 'idle' && <Alert tone="warning" className="mt-4" title="Your previous payment attempt did not go through">No money was deducted. You can retry below.</Alert>}
          {error && <Alert tone="error" className="mt-4">{error}</Alert>}

          <Card className="mt-6 p-6">
            {phase === 'idle' || phase === 'order' ? (
              <>
                <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-brand"><CreditCard className="h-5 w-5" /></span><div><p className="text-[15px] font-semibold text-ink-900">Pay securely with Razorpay</p><p className="text-[13px] text-ink-500">UPI, cards, net banking and wallets</p></div></div>
                <Button variant="primary" size="lg" className="mt-6 w-full" onClick={start} loading={phase === 'order'} data-testid="pay-now"><Lock className="h-4 w-4" />Pay {inr(fee)}</Button>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-ink-400"><ShieldCheck className="h-3.5 w-3.5" />Your access is activated only after the server verifies the payment.</p>
              </>
            ) : phase === 'pending' ? (
              <div data-testid="pending-state">
                <div className="flex items-start gap-3"><Clock className="mt-0.5 h-5 w-5 text-warning" /><div><p className="text-[15px] font-semibold text-ink-900">Payment pending confirmation</p><p className="mt-1 text-[13px] leading-relaxed text-ink-500">Your bank has not confirmed this payment yet. Assessment access is not granted until the payment is captured and verified. If the amount was debited, it will be confirmed or auto-refunded by the gateway.</p></div></div>
                <div className="mt-5 flex flex-wrap gap-2"><Button variant="dark" onClick={() => simulate('success')}>Simulate bank confirmation</Button><Button variant="outline" onClick={() => { setOrder(null); setPhase('idle'); }}>Start a new payment</Button></div>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[15px] font-semibold text-ink-900">Simulated Razorpay checkout</p><DemoBadge label="No real money is charged" /></div>
                <p className="mt-1 text-[13px] text-ink-500">Order <span className="tabular">{order?.id}</span> · {inr(fee)}. Choose the outcome you want to demonstrate.</p>
                <div className="mt-5 grid gap-2.5">
                  <button disabled={phase === 'verifying'} onClick={() => simulate('success')} data-testid="sim-success" className="flex items-center gap-3 rounded-lg border border-line p-3.5 text-left transition hover:border-success hover:bg-success-soft disabled:opacity-50"><CheckCircle2 className="h-5 w-5 text-success" /><span><span className="block text-sm font-semibold text-ink-900">Successful payment</span><span className="block text-[12.5px] text-ink-500">Signature, amount and order ownership are verified on the server, then access is granted.</span></span></button>
                  <button disabled={phase === 'verifying'} onClick={() => simulate('failure')} data-testid="sim-failure" className="flex items-center gap-3 rounded-lg border border-line p-3.5 text-left transition hover:border-danger hover:bg-danger-soft disabled:opacity-50"><XCircle className="h-5 w-5 text-danger" /><span><span className="block text-sm font-semibold text-ink-900">Failed payment</span><span className="block text-[12.5px] text-ink-500">Declined by the bank. No access is granted and you can retry.</span></span></button>
                  <button disabled={phase === 'verifying'} onClick={() => simulate('pending')} data-testid="sim-pending" className="flex items-center gap-3 rounded-lg border border-line p-3.5 text-left transition hover:border-warning hover:bg-warning-soft disabled:opacity-50"><CircleDashed className="h-5 w-5 text-warning" /><span><span className="block text-sm font-semibold text-ink-900">Pending payment</span><span className="block text-[12.5px] text-ink-500">Awaiting bank confirmation. Access stays locked until capture.</span></span></button>
                </div>
                {phase === 'verifying' && <p className="mt-4 text-[13px] text-ink-500" role="status">Verifying payment with the server…</p>}
              </div>
            )}
          </Card>
        </div>

        <Card className="h-fit p-6">
          <h2 className="text-[15px] font-semibold text-ink-900">Order summary</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-ink-500">{a.name}</dt><dd className="tabular font-medium text-ink-900">{inr(fee)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3"><dt className="font-semibold text-ink-900">Total payable</dt><dd className="tabular text-lg font-bold text-ink-900">{inr(fee)}</dd></div>
          </dl>
          <ul className="mt-5 space-y-2 border-t border-line pt-4 text-[13px] text-ink-700">
            {[`${a.totalQuestions} questions · ${a.durationMinutes} minutes`, `${a.accessHours}-hour access from payment time`, 'Single attempt', 'Career Readiness Report included'].map((x) => <li key={x} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />{x}</li>)}
          </ul>
          <p className="mt-4 text-[12px] leading-relaxed text-ink-400">Optional paid training may be recommended based on your assessment performance. See the <Link href="/refund-policy" className="underline">refund policy</Link>.</p>
        </Card>
      </div>
    </div>
  );
}
