'use client';
import Link from 'next/link';
import { CreditCard, Download } from 'lucide-react';
import { Button, Card, EmptyState, PageHeader, StatusBadge, buttonClass } from '@/components/ui';
import { StudentGate } from '@/components/assessment/student-bits';
import { downloadReceipt } from '@/features/payments/receipt';
import { fmtDateTime, inr } from '@/lib/utils';

export default function Payments() {
  return (
    <StudentGate>
      {({ db, student }) => {
        const rows = db.payments.filter((p) => p.studentId === student.id).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        return (
          <div className="space-y-6">
            <PageHeader title="Payment History" description="Every payment attempt on your account." actions={student.paymentStatus !== 'SUCCESS' && student.paymentStatus !== 'REFUNDED' ? <Link href="/checkout" className={buttonClass('primary', 'md')}>Complete payment</Link> : undefined} />
            <Card className="overflow-hidden">
              {rows.length === 0 ? <EmptyState icon={CreditCard} title="No payments yet" description="Your assessment fee payment will appear here once you check out." action={<Link href="/checkout" className={buttonClass('dark', 'sm')}>Go to checkout</Link>} /> : (
                <div className="scroll-thin overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead><tr className="border-b border-line bg-surface/70"><th className="th">Date</th><th className="th">Description</th><th className="th">Reference</th><th className="th text-right">Amount</th><th className="th">Status</th><th className="th text-right">Receipt</th></tr></thead>
                    <tbody>
                      {rows.map((p) => (
                        <tr key={p.id} className="border-b border-line last:border-0">
                          <td className="td whitespace-nowrap">{fmtDateTime(p.capturedAt ?? p.createdAt)}</td>
                          <td className="td">{p.purpose === 'ASSESSMENT' ? 'Finance Career Assessment fee' : 'Training programme fee'}{p.simulated && <span className="ml-2 rounded bg-warning-soft px-1.5 py-0.5 text-[10.5px] font-semibold uppercase text-amber-800">Simulated</span>}{p.refundReason && <span className="block text-[12px] text-ink-500">Refund: {p.refundReason}</span>}</td>
                          <td className="td tabular text-[12.5px] text-ink-500">{p.gatewayPaymentId ?? p.orderId}</td>
                          <td className="td tabular text-right font-semibold text-ink-900">{inr(p.amountPaise)}</td>
                          <td className="td"><StatusBadge status={p.status} label={p.status === 'CAPTURED' ? 'Paid' : undefined} /></td>
                          <td className="td text-right">{(p.status === 'CAPTURED' || p.status === 'REFUNDED') ? <Button variant="ghost" size="sm" onClick={() => downloadReceipt(student, p)}><Download className="h-4 w-4" />PDF</Button> : <span className="text-ink-300">—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
            <p className="text-[12.5px] text-ink-500">Refunds follow the <Link href="/refund-policy" className="underline">refund policy</Link>. Card and UPI details are handled by the payment gateway and are never stored by Finsckool.</p>
          </div>
        );
      }}
    </StudentGate>
  );
}
