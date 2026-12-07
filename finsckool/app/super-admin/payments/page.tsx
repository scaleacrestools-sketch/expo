'use client';
import * as React from 'react';
import Link from 'next/link';
import { Download } from 'lucide-react';
import type { DemoDB, Payment } from '@/types';
import { Alert, Badge, Button, DemoBadge, Drawer, Field, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, StatusBadge, Tabs, Textarea, DefList, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { authorize, useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { downloadReceipt } from '@/features/payments/receipt';
import { logFinancialExport, requestRefund } from '@/services/mock/actions-finance';
import { MiniTable, SOURCE_LABEL, istDay, money, pctOf, shortDay, sum } from '@/components/super/bi/shared';
import { downloadFile, fmtDateTime, titleCase, toCsv } from '@/lib/utils';

const TABS = ['transactions', 'reconciliation', 'exports'] as const;
const TITLE: Record<(typeof TABS)[number], [string, string]> = {
  transactions: ['Transactions', 'Every order, payment and refund. Assessment access is granted only after the server verifies the gateway signature, amount and order ownership.'],
  reconciliation: ['Payment Reconciliation', 'Checks that the payment ledger and candidate records agree before the day is closed.'],
  exports: ['Financial Exports', 'Ledger and summary downloads for accounting. Each export is recorded in the audit log.'],
};
const isCaptured = (p: Payment) => p.status === 'CAPTURED' || p.status === 'REFUNDED';
const stateOf = (p: Payment) => (p.status === 'CREATED' || p.status === 'PENDING' ? 'OPEN' : p.status);

export default function PaymentsPage() {
  const db = useDemo();
  const [tab, setTab] = useTab(TABS);
  if (!db) return <PageSkeleton />;
  const pending = db.payments.filter((p) => p.refundRequest?.status === 'REQUESTED').length;
  return (
    <div data-testid="super-payments">
      <PageHeader title={TITLE[tab][0]} description={TITLE[tab][1]} actions={<DemoBadge label="Simulated gateway · no real money" />} />
      <Tabs value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'transactions', label: 'Transactions', count: db.payments.length }, { value: 'reconciliation', label: 'Reconciliation' }, { value: 'exports', label: 'Exports' }]} />
      <div className="mt-4">
        {tab === 'transactions' && <Transactions db={db} pending={pending} />}
        {tab === 'reconciliation' && <Reconciliation db={db} />}
        {tab === 'exports' && <Exports db={db} />}
      </div>
      <SampleDataNote className="mt-4">Sample data for demonstration, stored in this browser. Every payment shown is simulated. Card and UPI details are never stored on this platform.</SampleDataNote>
    </div>
  );
}

// ------------------------------------------------------------------ Transactions
function Transactions({ db, pending }: { db: DemoDB; pending: number }) {
  const actor = useActor();
  const toast = useToast();
  const [ask, setAsk] = React.useState<Payment | null>(null);
  const [reason, setReason] = React.useState('');
  const byId = React.useMemo(() => new Map(db.students.map((s) => [s.id, s])), [db.students]);
  const all = db.payments;
  const cap = all.filter(isCaptured);
  const gross = sum(cap, (p) => p.amountPaise), refunded = sum(all.filter((p) => p.status === 'REFUNDED'), (p) => p.amountPaise);
  const name = (p: Payment) => byId.get(p.studentId)?.name ?? p.studentId;

  const cols: Column<Payment>[] = [
    { key: 'created', header: 'Created', sort: (p) => Date.parse(p.createdAt), csv: (p) => p.createdAt, cell: (p) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(p.createdAt)}</span> },
    { key: 'candidate', header: 'Candidate', locked: true, sort: name, csv: (p) => `${name(p)} (${p.studentId})`, cell: (p) => <span className="block min-w-[150px]"><span className="block font-medium text-ink-900">{name(p)}</span><span className="tabular block text-[12px] text-ink-400">{p.studentId}</span></span> },
    { key: 'order', header: 'Order ID', defaultHidden: true, csv: (p) => p.orderId, cell: (p) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{p.orderId}</span> },
    { key: 'ref', header: 'Payment reference', csv: (p) => p.gatewayPaymentId ?? '', cell: (p) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{p.gatewayPaymentId ?? '—'}</span> },
    { key: 'purpose', header: 'Purpose', defaultHidden: true, sort: (p) => p.purpose, csv: (p) => p.purpose, cell: (p) => `${titleCase(p.purpose)} fee` },
    { key: 'method', header: 'Method', sort: (p) => p.method ?? '', csv: (p) => p.method ?? '', cell: (p) => p.method ?? '—' },
    { key: 'source', header: 'Lead source', defaultHidden: true, csv: (p) => SOURCE_LABEL[byId.get(p.studentId)?.leadSource ?? ''] ?? '', cell: (p) => <span className="whitespace-nowrap">{SOURCE_LABEL[byId.get(p.studentId)?.leadSource ?? ''] ?? '—'}</span> },
    { key: 'amount', header: 'Amount', align: 'right', sort: (p) => p.amountPaise, csv: (p) => p.amountPaise / 100, cell: (p) => <span className="font-medium text-ink-900">{money(p.amountPaise)}</span> },
    { key: 'status', header: 'Status', sort: (p) => p.status, csv: (p) => p.status, cell: (p) => <span className="flex items-center gap-2"><StatusBadge status={p.status} label={p.status === 'CREATED' ? 'Order created' : undefined} />{p.refundRequest?.status === 'REQUESTED' && <Badge tone="amber">Refund requested</Badge>}</span> },
    { key: 'captured', header: 'Captured', defaultHidden: true, sort: (p) => (p.capturedAt ? Date.parse(p.capturedAt) : 0), csv: (p) => p.capturedAt ?? '', cell: (p) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(p.capturedAt)}</span> },
    { key: 'actions', header: '', locked: true, cell: (p) => (
      <span className="flex justify-end gap-1.5">
        {isCaptured(p) && byId.get(p.studentId) && <Button variant="ghost" size="sm" onClick={() => downloadReceipt(byId.get(p.studentId)!, p)}><Download className="h-3.5 w-3.5" />Receipt</Button>}
        {p.status === 'CAPTURED' && !p.refundRequest && <Button variant="outline" size="sm" data-testid="request-refund" onClick={() => { setReason(''); setAsk(p); }}>Request refund</Button>}
      </span>
    ) },
  ];
  const filters: Filter<Payment>[] = [
    { key: 'state', label: 'Status', options: [['CAPTURED', 'Captured'], ['OPEN', 'Open order'], ['FAILED', 'Failed'], ['REFUNDED', 'Refunded']].map(([value, label]) => ({ value, label })), get: stateOf },
    { key: 'purpose', label: 'Purpose', options: [{ value: 'ASSESSMENT', label: 'Assessment fee' }, { value: 'TRAINING', label: 'Training fee' }], get: (p) => p.purpose },
    { key: 'source', label: 'Lead source', options: Object.entries(SOURCE_LABEL).map(([value, label]) => ({ value, label })), get: (p) => byId.get(p.studentId)?.leadSource },
  ];
  const submit = () => {
    if (!ask) return;
    const r = requestRefund(ask.id, reason, actor);
    if (!r.ok) { toast({ tone: 'error', title: 'Could not record the request', description: r.reason }); return; }
    toast({ tone: 'success', title: 'Refund request recorded', description: 'It now waits for a decision under Refunds.' }); setAsk(null);
  };
  const st = ask ? byId.get(ask.studentId) : undefined;
  const withinWindow = ask?.capturedAt ? Date.now() - Date.parse(ask.capturedAt) <= db.settings.payment.refundWindowHours * 3600_000 : false;
  const started = !!st && (st.assessmentStatus === 'IN_PROGRESS' || st.assessmentStatus === 'COMPLETED');

  return (
    <div className="space-y-4">
      <MetricStrip items={[
        { label: 'Gross collected', value: money(gross), hint: `${cap.length} captured payment${cap.length === 1 ? '' : 's'}` },
        { label: 'Refunded', value: money(refunded), hint: `${all.filter((p) => p.status === 'REFUNDED').length} refund${all.filter((p) => p.status === 'REFUNDED').length === 1 ? '' : 's'}` },
        { label: 'Net revenue', value: money(gross - refunded), hint: `Assessment fee ${money(db.settings.payment.assessmentFeePaise)}` },
        { label: 'Failed payments', value: all.filter((p) => p.status === 'FAILED').length, hint: 'No access granted' },
        { label: 'Open orders', value: all.filter((p) => stateOf(p) === 'OPEN').length, hint: 'Created or awaiting confirmation' },
        { label: 'Refund requests', value: pending, hint: <Link href="/super-admin/refunds" className="link">Review requests</Link> },
      ]} />
      <section className="panel overflow-hidden" data-testid="transactions-table">
        <DataTable rows={all} columns={cols} rowKey={(p) => p.id} search={(p) => `${name(p)} ${p.studentId} ${p.orderId} ${p.gatewayPaymentId ?? ''}`} searchPlaceholder="Search candidate, order or payment reference" filters={filters}
          views={[{ id: 'all', label: 'All transactions' }, { id: 'captured', label: 'Captured', filters: { state: 'CAPTURED' } }, { id: 'open', label: 'Open orders', filters: { state: 'OPEN' } }, { id: 'failed', label: 'Failed', filters: { state: 'FAILED' } }, { id: 'refunded', label: 'Refunded', filters: { state: 'REFUNDED' } }]}
          dateOf={(p) => p.createdAt} dateLabel="Created" storageKey="fsk_super_transactions" exportName="finsckool-transactions" initialSort={{ key: 'created', dir: 'desc' }}
          emptyTitle="No transactions match" emptyDescription="Change the view, search or filters." />
      </section>
      <Drawer open={!!ask} onClose={() => setAsk(null)} title="Request a refund" description={ask ? `${name(ask)} · ${ask.gatewayPaymentId ?? ask.orderId}` : undefined}
        footer={<><Button variant="outline" onClick={() => setAsk(null)}>Cancel</Button><Button variant="dark" onClick={submit} disabled={reason.trim().length < 10} data-testid="submit-refund-request">Record request</Button></>}>
        {ask && (
          <div className="space-y-4">
            <DefList items={[['Amount', money(ask.amountPaise)], ['Captured', fmtDateTime(ask.capturedAt)], ['Assessment', <StatusBadge key="a" status={st?.assessmentStatus} />], ['Refund policy', withinWindow && !started ? 'Within policy' : 'Outside policy']]} />
            {(!withinWindow || started) && <Alert tone="warning">{started ? 'The assessment has been started, so the standard refund terms do not apply.' : `The ${db.settings.payment.refundWindowHours}-hour refund window has passed.`} The request can still be recorded for a discretionary decision.</Alert>}
            <Field label="Reason" required hint="At least 10 characters. Shown to the approver and written to the audit log."><Textarea value={reason} onChange={(e) => setReason(e.target.value)} data-testid="refund-request-reason" /></Field>
            <p className="text-[12.5px] text-ink-500">Recording a request moves no money. A Super Admin approves or rejects it under Refunds.</p>
          </div>
        )}
      </Drawer>
    </div>
  );
}

// ------------------------------------------------------------------ Reconciliation
function Reconciliation({ db }: { db: DemoDB }) {
  const byId = new Map(db.students.map((s) => [s.id, s]));
  const all = db.payments.filter((p) => p.purpose === 'ASSESSMENT');
  const cap = all.filter(isCaptured);
  const statusMismatch = all.filter((p) => (p.status === 'CAPTURED' && byId.get(p.studentId)?.paymentStatus !== 'SUCCESS') || (p.status === 'REFUNDED' && byId.get(p.studentId)?.paymentStatus !== 'REFUNDED'));
  const refs = cap.map((p) => p.gatewayPaymentId).filter(Boolean) as string[];
  const dupRefs = cap.filter((p) => p.gatewayPaymentId && refs.filter((r) => r === p.gatewayPaymentId).length > 1);
  const liveByStudent = new Map<string, Payment[]>();
  all.filter((p) => p.status === 'CAPTURED').forEach((p) => liveByStudent.set(p.studentId, [...(liveByStudent.get(p.studentId) ?? []), p]));
  const doublePaid = [...liveByStudent.values()].filter((ps) => ps.length > 1).flat();
  const paidNoLedger = db.students.filter((s) => s.paymentStatus === 'SUCCESS' && !liveByStudent.has(s.id));
  const accessNoPayment = db.students.filter((s) => s.access && s.paymentStatus !== 'SUCCESS');
  const noRef = cap.filter((p) => !p.gatewayPaymentId);
  const checks = [
    { key: 'status', label: 'Captured and refunded payments match the candidate payment status', n: statusMismatch.length, items: statusMismatch.map((p) => `${p.orderId} · ${byId.get(p.studentId)?.name ?? p.studentId}`) },
    { key: 'dup', label: 'No gateway payment reference appears twice', n: dupRefs.length, items: dupRefs.map((p) => `${p.gatewayPaymentId} · ${p.orderId}`) },
    { key: 'double', label: 'No candidate holds more than one captured assessment payment', n: doublePaid.length, items: doublePaid.map((p) => `${p.orderId} · ${byId.get(p.studentId)?.name ?? p.studentId}`) },
    { key: 'ledger', label: 'Every candidate marked as paid has a captured payment in the ledger', n: paidNoLedger.length, items: paidNoLedger.map((s) => `${s.id} · ${s.name}`) },
    { key: 'access', label: 'Assessment access exists only for verified payments', n: accessNoPayment.length, items: accessNoPayment.map((s) => `${s.id} · ${s.name}`) },
    { key: 'ref', label: 'Every captured payment carries a gateway reference', n: noRef.length, items: noRef.map((p) => p.orderId) },
  ];
  const issues = sum(checks, (c) => c.n);

  const days = new Map<string, { day: string; captured: number; gross: number; refunds: number; failed: number }>();
  const dayRow = (iso: string) => { const k = istDay(Date.parse(iso)); if (!days.has(k)) days.set(k, { day: k, captured: 0, gross: 0, refunds: 0, failed: 0 }); return days.get(k)!; };
  db.payments.forEach((p) => {
    if (isCaptured(p) && p.capturedAt) { const d = dayRow(p.capturedAt); d.captured += 1; d.gross += p.amountPaise; }
    if (p.status === 'REFUNDED' && p.refundedAt) dayRow(p.refundedAt).refunds += p.amountPaise;
    if (p.status === 'FAILED') dayRow(p.createdAt).failed += 1;
  });
  const daily = [...days.values()].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 14);

  return (
    <div className="space-y-4" data-testid="reconciliation">
      <Alert tone={issues ? 'warning' : 'success'} title={issues ? `${issues} record${issues === 1 ? '' : 's'} need attention` : 'Ledger and candidate records agree'}>
        {issues ? 'Resolve the failed checks below before closing the day.' : `All ${cap.length} captured and refunded assessment payments passed every check.`} In production this screen also compares the ledger with the Razorpay settlement report and the webhook log. Here it validates the simulated ledger only.
      </Alert>
      <section className="panel overflow-hidden">
        <div className="panel-head"><h3 className="panel-title">Consistency checks</h3><span className="text-[12.5px] text-ink-500">Run against {all.length} assessment order{all.length === 1 ? '' : 's'}</span></div>
        <MiniTable rows={checks} rowKey={(c) => c.key} cols={[
          { key: 'c', header: 'Check', cell: (c) => <div><p className="text-ink-900">{c.label}</p>{c.n > 0 && <p className="mt-0.5 text-[12.5px] text-ink-500">{c.items.slice(0, 4).join('; ')}{c.items.length > 4 ? `; and ${c.items.length - 4} more` : ''}</p>}</div> },
          { key: 'r', header: 'Result', cell: (c) => <StatusBadge status={c.n ? 'FAIL' : 'PASS'} label={c.n ? 'Needs attention' : 'Passed'} /> },
          { key: 'n', header: 'Exceptions', align: 'right', cell: (c) => c.n },
        ]} />
      </section>
      <section className="panel overflow-hidden">
        <div className="panel-head"><div><h3 className="panel-title">Daily collections</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Last {daily.length} day{daily.length === 1 ? '' : 's'} with activity, Indian Standard Time. Expected settlement is collections less refunds, before gateway charges.</p></div></div>
        <MiniTable rows={daily} rowKey={(d) => d.day} empty="No payment activity recorded." cols={[
          { key: 'd', header: 'Date', cell: (d) => <span className="whitespace-nowrap font-medium text-ink-900">{shortDay(d.day)} {d.day.slice(0, 4)}</span> },
          { key: 'c', header: 'Captured', align: 'right', cell: (d) => d.captured },
          { key: 'f', header: 'Failed', align: 'right', cell: (d) => d.failed },
          { key: 'g', header: 'Collections', align: 'right', cell: (d) => money(d.gross) },
          { key: 'r', header: 'Refunds', align: 'right', cell: (d) => money(d.refunds) },
          { key: 'n', header: 'Expected settlement', align: 'right', cell: (d) => <span className="font-medium text-ink-900">{money(d.gross - d.refunds)}</span> },
          { key: 's', header: 'Gateway settlement', cell: () => <span className="text-ink-400">Not connected</span> },
        ]} />
      </section>
    </div>
  );
}

// ------------------------------------------------------------------ Exports
function Exports({ db }: { db: DemoDB }) {
  const actor = useActor();
  const toast = useToast();
  const [busy, setBusy] = React.useState('');
  const byId = new Map(db.students.map((s) => [s.id, s]));
  const ledger = () => db.payments.map((p) => ({ created_at: p.createdAt, captured_at: p.capturedAt ?? '', candidate_id: p.studentId, candidate: byId.get(p.studentId)?.name ?? '', order_id: p.orderId, payment_reference: p.gatewayPaymentId ?? '', purpose: p.purpose, method: p.method ?? '', amount_inr: p.amountPaise / 100, status: p.status, simulated: p.simulated ? 'yes' : 'no' }));
  const refunds = () => db.payments.filter((p) => p.status === 'REFUNDED' || p.refundRequest).map((p) => ({ candidate_id: p.studentId, order_id: p.orderId, payment_reference: p.gatewayPaymentId ?? '', amount_inr: p.amountPaise / 100, requested_at: p.refundRequest?.at ?? '', request_status: p.refundRequest?.status ?? '', refunded_at: p.refundedAt ?? '', reason: p.refundReason ?? p.refundRequest?.reason ?? '', decided_by: p.refundRequest?.decidedBy ?? '' }));
  const daily = () => {
    const m = new Map<string, { date: string; captured: number; collections_inr: number; refunds_inr: number; net_inr: number }>();
    const row = (iso: string) => { const k = istDay(Date.parse(iso)); if (!m.has(k)) m.set(k, { date: k, captured: 0, collections_inr: 0, refunds_inr: 0, net_inr: 0 }); return m.get(k)!; };
    db.payments.forEach((p) => { if (isCaptured(p) && p.capturedAt) { const d = row(p.capturedAt); d.captured += 1; d.collections_inr += p.amountPaise / 100; } if (p.status === 'REFUNDED' && p.refundedAt) row(p.refundedAt).refunds_inr += p.amountPaise / 100; });
    return [...m.values()].map((d) => ({ ...d, net_inr: d.collections_inr - d.refunds_inr })).sort((a, b) => a.date.localeCompare(b.date));
  };
  const bySource = () => Object.keys(SOURCE_LABEL).map((k) => { const ids = new Set(db.students.filter((s) => s.leadSource === k).map((s) => s.id)); const ps = db.payments.filter((p) => ids.has(p.studentId)); const g = sum(ps.filter(isCaptured), (p) => p.amountPaise), r = sum(ps.filter((p) => p.status === 'REFUNDED'), (p) => p.amountPaise); return { source: SOURCE_LABEL[k], registrations: ids.size, captured: ps.filter(isCaptured).length, gross_inr: g / 100, refunds_inr: r / 100, net_inr: (g - r) / 100 }; });
  const exportsList = [
    { id: 'ledger', name: 'Transaction ledger', desc: 'Every order with status, method, amount and gateway reference.', build: ledger },
    { id: 'refunds', name: 'Refund register', desc: 'Refund requests, decisions, reasons and processed refunds.', build: refunds },
    { id: 'daily', name: 'Daily collections summary', desc: 'Collections, refunds and net by day (IST).', build: daily },
    { id: 'source', name: 'Revenue by lead source', desc: 'Registrations, captured payments and net revenue per source.', build: bySource },
  ];
  const run = async (e: (typeof exportsList)[number]) => {
    setBusy(e.id); const a = await authorize('payments', 'export'); setBusy('');
    if (!a.ok) { toast({ tone: 'error', title: 'Not permitted', description: a.message }); return; }
    const rows = e.build();
    if (!rows.length) { toast({ tone: 'info', title: 'Nothing to export', description: 'There are no records for this export yet.' }); return; }
    downloadFile(`finsckool-${e.id}-${istDay(Date.now())}.csv`, toCsv(rows)); logFinancialExport(e.name, rows.length, actor);
    toast({ tone: 'success', title: `${e.name} downloaded`, description: `${rows.length} row${rows.length === 1 ? '' : 's'}` });
  };
  const history = db.audit.filter((x) => x.action === 'FINANCIAL_EXPORT').slice(0, 10);
  return (
    <div className="grid grid-cols-12 gap-4" data-testid="financial-exports">
      <section className="panel col-span-12 overflow-hidden xl:col-span-7">
        <div className="panel-head"><div><h3 className="panel-title">Available exports</h3><p className="mt-0.5 text-[12.5px] text-ink-500">CSV, UTF-8. Cells that start with a formula character are escaped.</p></div></div>
        <MiniTable rows={exportsList} rowKey={(e) => e.id} cols={[
          { key: 'n', header: 'Export', cell: (e) => <div><p className="font-medium text-ink-900">{e.name}</p><p className="mt-0.5 text-[12.5px] text-ink-500">{e.desc}</p></div> },
          { key: 'r', header: 'Rows', align: 'right', cell: (e) => e.build().length },
          { key: 'a', header: '', align: 'right', cell: (e) => <Button variant="outline" size="sm" loading={busy === e.id} onClick={() => run(e)} data-testid={`export-${e.id}`}><Download className="h-3.5 w-3.5" />Download</Button> },
        ]} />
      </section>
      <section className="panel col-span-12 overflow-hidden xl:col-span-5">
        <div className="panel-head"><h3 className="panel-title">Export history</h3><Link href="/super-admin/audit-logs" className="link text-[13px]">Audit logs</Link></div>
        <MiniTable rows={history} rowKey={(h) => h.id} empty="No financial exports have been downloaded yet." cols={[
          { key: 'w', header: 'When', cell: (h) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(h.at)}</span> },
          { key: 'd', header: 'Export', cell: (h) => <span className="text-ink-900">{h.detail}</span> },
          { key: 'b', header: 'By', cell: (h) => <span className="whitespace-nowrap">{h.actor}</span> },
        ]} />
      </section>
      <p className="col-span-12 -mt-1 text-[12px] text-ink-500">Exports contain candidate names and payment references. They are limited to roles with the payments export permission, checked on the server. Tax invoices and gateway settlement files come from the payment gateway once it is connected; {pctOf(db.payments.filter((p) => p.simulated).length, db.payments.length, 0)} of payments here are simulated.</p>
    </div>
  );
}
