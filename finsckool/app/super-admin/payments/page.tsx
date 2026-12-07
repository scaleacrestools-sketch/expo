'use client';
import * as React from 'react';
import { CircleDollarSign, Download, IndianRupee, RotateCcw, XCircle } from 'lucide-react';
import type { Payment } from '@/types';
import { Alert, Badge, Button, Card, DemoBadge, PageHeader, PageSkeleton, SampleDataNote, StatCard, StatusBadge, Tabs } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { downloadReceipt } from '@/features/payments/receipt';
import { SOURCE_LABEL, StudentLink } from '@/components/dashboard/admin-core-shared';
import { RefundDialog } from '@/components/dashboard/admin-core-dialogs';
import { fmtDateTime, inr, titleCase } from '@/lib/utils';

const TABS = ['transactions', 'payments', 'refunds'] as const;

export default function PaymentsPage() {
  const db = useDemo();
  const [tab, setTab] = useTab(TABS);
  const [refund, setRefund] = React.useState<Payment | null>(null);
  if (!db) return <PageSkeleton />;

  const byId = new Map(db.students.map((s) => [s.id, s]));
  const all = db.payments;
  const captured = all.filter((p) => p.status === 'CAPTURED' || p.status === 'REFUNDED');
  const refunds = all.filter((p) => p.status === 'REFUNDED');
  const gross = captured.reduce((a, p) => a + p.amountPaise, 0);
  const refunded = refunds.reduce((a, p) => a + p.amountPaise, 0);
  const failed = all.filter((p) => p.status === 'FAILED').length;
  const open = all.filter((p) => p.status === 'CREATED' || p.status === 'PENDING').length;
  // Reconciliation: a captured payment must map to exactly one candidate with matching payment status.
  const mismatches = all.filter((p) => p.purpose === 'ASSESSMENT' && ((p.status === 'CAPTURED' && byId.get(p.studentId)?.paymentStatus !== 'SUCCESS') || (p.status === 'REFUNDED' && byId.get(p.studentId)?.paymentStatus !== 'REFUNDED')));
  const refs = captured.map((p) => p.gatewayPaymentId).filter(Boolean);
  const duplicates = refs.length - new Set(refs).size;
  const rows = tab === 'transactions' ? all : tab === 'payments' ? all.filter((p) => p.status === 'CAPTURED') : refunds;

  const name = (p: Payment) => byId.get(p.studentId)?.name ?? p.studentId;
  const base: Column<Payment>[] = [
    { key: 'candidate', header: 'Candidate', sort: name, csv: (p) => `${name(p)} (${p.studentId})`, cell: (p) => <span className="block min-w-[150px]"><StudentLink student={byId.get(p.studentId)} /></span> },
    { key: 'order', header: 'Order ID', csv: (p) => p.orderId, cell: (p) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{p.orderId}</span> },
    { key: 'ref', header: 'Payment reference', csv: (p) => p.gatewayPaymentId ?? '', cell: (p) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{p.gatewayPaymentId ?? '—'}</span> },
    { key: 'purpose', header: 'Purpose', sort: (p) => p.purpose, csv: (p) => p.purpose, cell: (p) => <span className="text-ink-700">{titleCase(p.purpose)} fee</span> },
    { key: 'amount', header: 'Amount', align: 'right', sort: (p) => p.amountPaise, csv: (p) => p.amountPaise / 100, cell: (p) => <span className="font-medium text-ink-900">{inr(p.amountPaise)}</span> },
    { key: 'method', header: 'Method', sort: (p) => p.method ?? '', csv: (p) => p.method ?? '', cell: (p) => <span className="text-ink-700">{p.method ?? '—'}</span> },
    { key: 'status', header: 'Status', sort: (p) => p.status, csv: (p) => p.status, cell: (p) => <span className="flex items-center gap-1.5"><StatusBadge status={p.status} label={p.status === 'CREATED' ? 'Order created' : undefined} />{p.simulated && <Badge tone="slate">Simulated</Badge>}</span> },
    { key: 'source', header: 'Lead source', sort: (p) => byId.get(p.studentId)?.leadSource ?? '', csv: (p) => SOURCE_LABEL[byId.get(p.studentId)?.leadSource ?? ''] ?? '', cell: (p) => <span className="whitespace-nowrap text-ink-700">{SOURCE_LABEL[byId.get(p.studentId)?.leadSource ?? ''] ?? '—'}</span> },
    { key: 'created', header: 'Created', sort: (p) => Date.parse(p.createdAt), csv: (p) => p.createdAt, cell: (p) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(p.createdAt)}</span> },
    { key: 'captured', header: 'Captured', sort: (p) => (p.capturedAt ? Date.parse(p.capturedAt) : 0), csv: (p) => p.capturedAt ?? '', cell: (p) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(p.capturedAt)}</span> },
  ];
  const refundCols: Column<Payment>[] = [
    { key: 'refundedAt', header: 'Refunded', sort: (p) => (p.refundedAt ? Date.parse(p.refundedAt) : 0), csv: (p) => p.refundedAt ?? '', cell: (p) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(p.refundedAt)}</span> },
    { key: 'reason', header: 'Refund reason', csv: (p) => p.refundReason ?? '', cell: (p) => <span className="block min-w-[220px] max-w-[340px] whitespace-normal text-ink-700">{p.refundReason ?? '—'}</span> },
  ];
  const actions: Column<Payment> = { key: 'actions', header: '', cell: (p) => (
    <span className="flex justify-end gap-1.5">
      {(p.status === 'CAPTURED' || p.status === 'REFUNDED') && byId.get(p.studentId) && <Button variant="ghost" size="sm" onClick={() => downloadReceipt(byId.get(p.studentId)!, p)}><Download className="h-3.5 w-3.5" />Receipt</Button>}
      {p.status === 'CAPTURED' && <Button variant="outline" size="sm" onClick={() => setRefund(p)}>Mark refunded</Button>}
    </span>
  ) };
  const columns = tab === 'refunds' ? [...base.filter((c) => !['method', 'source', 'created'].includes(c.key)), ...refundCols, actions] : [...base, actions];
  const filters: Filter<Payment>[] = tab === 'transactions'
    ? [{ key: 'status', label: 'Status', options: ['CREATED', 'PENDING', 'CAPTURED', 'FAILED', 'REFUNDED'].map((v) => ({ value: v, label: v === 'CREATED' ? 'Order created' : titleCase(v) })), get: (p) => p.status }, { key: 'purpose', label: 'Purpose', options: [{ value: 'ASSESSMENT', label: 'Assessment fee' }, { value: 'TRAINING', label: 'Training fee' }], get: (p) => p.purpose }, { key: 'source', label: 'Source', options: Object.keys(SOURCE_LABEL).map((k) => ({ value: k, label: SOURCE_LABEL[k] })), get: (p) => byId.get(p.studentId)?.leadSource }]
    : [{ key: 'purpose', label: 'Purpose', options: [{ value: 'ASSESSMENT', label: 'Assessment fee' }, { value: 'TRAINING', label: 'Training fee' }], get: (p) => p.purpose }];

  return (
    <div>
      <PageHeader title={tab === 'refunds' ? 'Refunds' : tab === 'payments' ? 'Payments' : 'Transactions'} description="Orders, captured payments and refunds. Assessment access is granted only after the server verifies the gateway signature, amount and order ownership." actions={<DemoBadge label="Simulated gateway · no real money" />} />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Gross collected" value={inr(gross)} icon={IndianRupee} tone="brand" hint={`${captured.length} captured payment${captured.length === 1 ? '' : 's'}`} />
        <StatCard label="Refunded" value={inr(refunded)} icon={RotateCcw} hint={`${refunds.length} refund${refunds.length === 1 ? '' : 's'}`} />
        <StatCard label="Net revenue" value={inr(gross - refunded)} icon={CircleDollarSign} tone="green" hint={`Assessment fee ${inr(db.settings.payment.assessmentFeePaise)}`} />
        <StatCard label="Failed payments" value={failed} icon={XCircle} tone="red" hint="No access granted" />
        <StatCard label="Open orders" value={open} icon={CircleDollarSign} hint="Created or awaiting bank confirmation" />
      </div>

      <Alert tone={mismatches.length || duplicates ? 'warning' : 'success'} title={mismatches.length || duplicates ? 'Reconciliation needs attention' : 'Reconciliation: records are consistent'} className="mb-5">
        {mismatches.length || duplicates
          ? `${mismatches.length} payment${mismatches.length === 1 ? '' : 's'} do not match the candidate payment status and ${duplicates} gateway reference${duplicates === 1 ? ' is' : 's are'} duplicated. Review before closing the day.`
          : `All ${captured.length} captured and refunded payments map to one candidate each with a matching status, and no gateway payment reference appears twice.`}
        {' '}In production this check compares the platform ledger against the Razorpay settlement report and webhook log. Here it validates the simulated ledger only.
      </Alert>

      <Tabs value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'transactions', label: 'All transactions', count: all.length }, { value: 'payments', label: 'Captured payments', count: all.filter((p) => p.status === 'CAPTURED').length }, { value: 'refunds', label: 'Refunds', count: refunds.length }]} />
      <Card className="mt-4 overflow-hidden">
        <DataTable key={tab} rows={rows} columns={columns} rowKey={(p) => p.id} search={(p) => `${name(p)} ${p.studentId} ${p.orderId} ${p.gatewayPaymentId ?? ''}`} searchPlaceholder="Search candidate, order or reference…" filters={filters}
          exportName={`finsckool-${tab}`} initialSort={{ key: tab === 'refunds' ? 'refundedAt' : 'created', dir: 'desc' }}
          emptyTitle={tab === 'refunds' ? 'No refunds recorded' : 'No transactions yet'} emptyDescription="Try changing the search or filters." />
      </Card>
      <p className="mt-3 text-[12px] leading-relaxed text-ink-400">Refund policy: a full refund is available within {db.settings.payment.refundWindowHours} hours of payment if the assessment has not been started. Marking a refund here requires a reason and is recorded in the audit log. Card and UPI details are never stored on this platform.</p>
      <SampleDataNote className="mt-1.5">Sample data for demonstration. Every payment shown is simulated.</SampleDataNote>
      <RefundDialog db={db} payment={refund} onClose={() => setRefund(null)} />
    </div>
  );
}
