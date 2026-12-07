import type { Metadata } from 'next';
import Link from 'next/link';
import { X } from 'lucide-react';
import { buttonClass } from '@/components/ui/button-class';
import { FunnelFrame } from '@/components/funnel/funnel-frame';
import { SUPPORT_EMAIL } from '@/config/app';
export const metadata: Metadata = { title: 'Payment failed', robots: { index: false } };

export default async function PaymentFailed({ searchParams }: { searchParams: Promise<{ order?: string; reason?: string }> }) {
  const { order, reason } = await searchParams;
  return (
    <FunnelFrame width="max-w-[720px]">
      <div className="panel">
        <div className="flex items-start gap-3.5 border-b border-line px-5 py-5 sm:px-6">
          <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-danger text-white"><X className="h-4 w-4" strokeWidth={3} /></span>
          <div>
            <h1 className="text-[24px] font-semibold leading-tight text-ink-900" data-testid="payment-failed">Payment Failed</h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-700">The payment was not completed and assessment access has not been granted. Your registration is saved, so you can retry without filling the form again.</p>
          </div>
        </div>
        <dl className="divide-y divide-line px-5 text-[13.5px] sm:px-6">
          <div className="grid grid-cols-[150px_1fr] gap-4 py-2.5 sm:grid-cols-[200px_1fr]"><dt className="text-ink-500">Reason</dt><dd className="text-ink-900">{reason ? String(reason).slice(0, 200) : 'The payment could not be processed.'}</dd></div>
          {order && <div className="grid grid-cols-[150px_1fr] gap-4 py-2.5 sm:grid-cols-[200px_1fr]"><dt className="text-ink-500">Order reference</dt><dd className="tabular break-all text-ink-900">{String(order).slice(0, 40)}</dd></div>}
          <div className="grid grid-cols-[150px_1fr] gap-4 py-2.5 sm:grid-cols-[200px_1fr]"><dt className="text-ink-500">If money was debited</dt><dd className="text-ink-900">Your bank normally reverses it within 5 to 7 working days.</dd></div>
        </dl>
        <div className="flex flex-col gap-2.5 border-t border-line px-5 py-4 sm:flex-row sm:px-6">
          <Link href="/checkout" className={buttonClass('primary', 'lg')} data-testid="retry-payment">Retry Payment</Link>
          <Link href="/student/dashboard" className={buttonClass('outline', 'lg')}>Go to my dashboard</Link>
        </div>
      </div>
      <p className="mt-3 text-[12.5px] text-ink-500">For help, write to <a className="link" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the order reference.</p>
    </FunnelFrame>
  );
}
