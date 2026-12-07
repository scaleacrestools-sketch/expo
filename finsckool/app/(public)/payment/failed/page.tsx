import type { Metadata } from 'next';
import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { buttonClass } from '@/components/ui/button-class';
import { SUPPORT_EMAIL } from '@/config/app';
export const metadata: Metadata = { title: 'Payment failed', robots: { index: false } };

export default async function PaymentFailed({ searchParams }: { searchParams: Promise<{ order?: string; reason?: string }> }) {
  const { order, reason } = await searchParams;
  return (
    <div className="bg-surface py-16">
      <div className="container-page max-w-lg">
        <div className="rounded-xl border border-line bg-white p-8 text-center shadow-card">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger"><XCircle className="h-6 w-6" /></span>
          <h1 className="mt-4 text-2xl font-bold" data-testid="payment-failed">Payment was not completed</h1>
          <p className="mt-2 text-sm text-ink-500">{reason ? String(reason).slice(0, 200) : 'The payment could not be processed.'} Assessment access has not been granted.</p>
          {order && <p className="tabular mt-3 text-[12px] text-ink-400">Order reference: {String(order).slice(0, 40)}</p>}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link href="/checkout" className={buttonClass('primary', 'md')}>Retry payment</Link>
            <Link href="/student/dashboard" className={buttonClass('outline', 'md')}>Go to dashboard</Link>
          </div>
          <p className="mt-6 border-t border-line pt-4 text-[12.5px] leading-relaxed text-ink-500">If money was debited from your account, your bank normally reverses it within 5–7 working days. For help, write to <a className="font-medium underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the order reference.</p>
        </div>
      </div>
    </div>
  );
}
