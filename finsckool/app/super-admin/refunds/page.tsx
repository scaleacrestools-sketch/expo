'use client';
import * as React from 'react';
import Link from 'next/link';
import type { Payment } from '@/types';
import { Badge, Button, ConfirmDialog, DemoBadge, Field, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, StatusBadge, Textarea, DefList, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { authorize, useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { decideRefund } from '@/services/mock/actions-finance';
import { money, pctOf, sum } from '@/components/super/bi/shared';
import { fmtDateTime } from '@/lib/utils';

type State = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'PROCESSED';
const STATE_LABEL: Record<State, string> = { REQUESTED: 'Awaiting decision', APPROVED: 'Approved and refunded', REJECTED: 'Rejected', PROCESSED: 'Refunded directly' };
const STATE_STATUS: Record<State, string> = { REQUESTED: 'PENDING', APPROVED: 'REFUNDED', REJECTED: 'REJECTED', PROCESSED: 'REFUNDED' };

export default function RefundsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [decide, setDecide] = React.useState<{ p: Payment; decision: 'APPROVED' | 'REJECTED' } | null>(null);
  const [note, setNote] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  // ConfirmDialog closes itself after onConfirm; hold it open while the note is validated and the server check runs.
  const hold = React.useRef(false);
  if (!db) return <PageSkeleton />;

  const byId = new Map(db.students.map((s) => [s.id, s]));
  const rows = db.payments.filter((p) => p.refundRequest || p.status === 'REFUNDED');
  const stateOf = (p: Payment): State => p.refundRequest?.status ?? 'PROCESSED';
  const name = (p: Payment) => byId.get(p.studentId)?.name ?? p.studentId;
  const hours = db.settings.payment.refundWindowHours;
  const policy = (p: Payment) => {
    const s = byId.get(p.studentId); const at = Date.parse(p.refundRequest?.at ?? p.refundedAt ?? p.createdAt);
    const started = !!s && (s.assessmentStatus === 'IN_PROGRESS' || s.assessmentStatus === 'COMPLETED');
    const inWindow = !!p.capturedAt && at - Date.parse(p.capturedAt) <= hours * 3600_000;
    return { ok: inWindow && !started, why: started ? 'Assessment started' : inWindow ? `Within ${hours} hours, not started` : `After the ${hours}-hour window` };
  };
  const pending = rows.filter((p) => stateOf(p) === 'REQUESTED');
  const refunded = db.payments.filter((p) => p.status === 'REFUNDED');
  const captured = db.payments.filter((p) => p.status === 'CAPTURED' || p.status === 'REFUNDED');

  const cols: Column<Payment>[] = [
    { key: 'at', header: 'Requested', sort: (p) => Date.parse(p.refundRequest?.at ?? p.refundedAt ?? p.createdAt), csv: (p) => p.refundRequest?.at ?? p.refundedAt ?? '', cell: (p) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(p.refundRequest?.at ?? p.refundedAt)}</span> },
    { key: 'candidate', header: 'Candidate', locked: true, sort: name, csv: (p) => `${name(p)} (${p.studentId})`, cell: (p) => <span className="block min-w-[150px]"><Link href={`/admin/candidates/${p.studentId}`} className="block font-medium text-ink-900 hover:underline">{name(p)}</Link><span className="tabular block text-[12px] text-ink-400">{p.studentId}</span></span> },
    { key: 'ref', header: 'Payment reference', csv: (p) => p.gatewayPaymentId ?? p.orderId, cell: (p) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{p.gatewayPaymentId ?? p.orderId}</span> },
    { key: 'amount', header: 'Amount', align: 'right', sort: (p) => p.amountPaise, csv: (p) => p.amountPaise / 100, cell: (p) => <span className="font-medium text-ink-900">{money(p.amountPaise)}</span> },
    { key: 'reason', header: 'Reason', csv: (p) => p.refundRequest?.reason ?? p.refundReason ?? '', cell: (p) => <span className="block min-w-[240px] max-w-[380px] whitespace-normal"><span className="block text-ink-900">{p.refundRequest?.reason ?? p.refundReason ?? '—'}</span>{p.refundRequest && <span className="block text-[12px] text-ink-400">Raised by {p.refundRequest.by}</span>}</span> },
    { key: 'policy', header: 'Refund policy', csv: (p) => (policy(p).ok ? 'Within policy' : 'Outside policy'), cell: (p) => { const r = policy(p); return <span className="block whitespace-nowrap"><Badge tone={r.ok ? 'green' : 'amber'}>{r.ok ? 'Within policy' : 'Outside policy'}</Badge><span className="mt-0.5 block text-[12px] text-ink-400">{r.why}</span></span>; } },
    { key: 'state', header: 'Status', sort: (p) => stateOf(p), csv: (p) => STATE_LABEL[stateOf(p)], cell: (p) => <span className="block"><StatusBadge status={STATE_STATUS[stateOf(p)]} label={STATE_LABEL[stateOf(p)]} />{p.refundRequest?.decidedBy && <span className="mt-0.5 block whitespace-nowrap text-[12px] text-ink-400">{p.refundRequest.decidedBy} · {fmtDateTime(p.refundRequest.decidedAt)}</span>}</span> },
    { key: 'note', header: 'Decision note', defaultHidden: true, csv: (p) => p.refundRequest?.note ?? '', cell: (p) => <span className="block min-w-[200px] max-w-[320px] whitespace-normal">{p.refundRequest?.note ?? '—'}</span> },
    { key: 'actions', header: '', locked: true, cell: (p) => stateOf(p) === 'REQUESTED' && (
      <span className="flex justify-end gap-1.5">
        <Button variant="outline" size="sm" data-testid="refund-reject" onClick={() => { setNote(''); setDecide({ p, decision: 'REJECTED' }); }}>Reject</Button>
        <Button variant="dark" size="sm" data-testid="refund-approve" onClick={() => { setNote(''); setDecide({ p, decision: 'APPROVED' }); }}>Approve</Button>
      </span>
    ) },
  ];
  const filters: Filter<Payment>[] = [{ key: 'state', label: 'Status', options: (Object.keys(STATE_LABEL) as State[]).map((v) => ({ value: v, label: STATE_LABEL[v] })), get: stateOf }];

  const confirm = async () => {
    if (!decide) return;
    hold.current = true;
    if (note.trim().length < 10) { toast({ tone: 'error', title: 'Add a decision note', description: 'Enter at least 10 characters.' }); return; }
    setBusy(true); const a = await authorize('refunds', 'approve'); setBusy(false);
    if (!a.ok) { toast({ tone: 'error', title: 'Not permitted', description: a.message }); setDecide(null); return; }
    const r = decideRefund(decide.p.id, decide.decision, note, actor);
    if (!r.ok) { toast({ tone: 'error', title: 'Could not record the decision', description: r.reason }); return; }
    toast({ tone: 'success', title: decide.decision === 'APPROVED' ? 'Refund approved' : 'Refund request rejected', description: decide.decision === 'APPROVED' ? 'The payment is marked refunded and unused assessment access is withdrawn.' : 'The payment is unchanged.' });
    setDecide(null);
  };
  const d = decide ? policy(decide.p) : null;

  return (
    <div data-testid="super-refunds">
      <PageHeader title="Refunds" description="Refund requests and decisions. Approval is limited to roles with the refunds approve permission, checked on the server." actions={<DemoBadge label="Simulated gateway · no real money" />} />
      <MetricStrip items={[
        { label: 'Awaiting decision', value: pending.length, hint: pending.length ? `${money(sum(pending, (p) => p.amountPaise))} requested` : 'Nothing waiting' },
        { label: 'Refunded', value: money(sum(refunded, (p) => p.amountPaise)), hint: `${refunded.length} payment${refunded.length === 1 ? '' : 's'}` },
        { label: 'Refund rate', value: pctOf(refunded.length, captured.length), hint: 'Refunded ÷ captured payments' },
        { label: 'Rejected requests', value: rows.filter((p) => stateOf(p) === 'REJECTED').length, hint: 'Payment left unchanged' },
        { label: 'Refund window', value: `${hours} hours`, hint: <Link href="/super-admin/products?tab=pricing" className="link">Change policy</Link> },
      ]} />
      <section className="panel mt-4 overflow-hidden" data-testid="refunds-table">
        <DataTable rows={rows} columns={cols} rowKey={(p) => p.id} search={(p) => `${name(p)} ${p.studentId} ${p.orderId} ${p.gatewayPaymentId ?? ''}`} searchPlaceholder="Search candidate or payment reference" filters={filters}
          views={[{ id: 'all', label: 'All refunds' }, { id: 'pending', label: 'Awaiting decision', filters: { state: 'REQUESTED' } }, { id: 'approved', label: 'Approved', filters: { state: 'APPROVED' } }, { id: 'rejected', label: 'Rejected', filters: { state: 'REJECTED' } }]}
          storageKey="fsk_super_refunds" exportName="finsckool-refunds" initialSort={{ key: 'at', dir: 'desc' }} emptyTitle="No refunds match" emptyDescription="Refund requests raised from Transactions or by support appear here." />
      </section>
      <p className="mt-3 text-[12px] leading-relaxed text-ink-500">Policy: a full refund is available within {hours} hours of payment if the assessment has not been started. Requests outside the policy can still be approved at discretion. Every decision needs a note and is written to the audit log. In production an approved refund is sent to the payment gateway and confirmed by webhook before the payment is marked refunded.</p>
      <SampleDataNote className="mt-1.5">Sample data for demonstration, stored in this browser. Every payment and refund shown is simulated.</SampleDataNote>

      <ConfirmDialog open={!!decide} onClose={() => { if (hold.current) { hold.current = false; return; } setDecide(null); }} onConfirm={confirm} tone={decide?.decision === 'REJECTED' ? 'danger' : 'dark'}
        title={decide?.decision === 'APPROVED' ? 'Approve this refund?' : 'Reject this refund request?'} confirmLabel={busy ? 'Checking permission' : decide?.decision === 'APPROVED' ? 'Approve refund' : 'Reject request'}
        description={decide ? `${name(decide.p)} · ${money(decide.p.amountPaise)} · ${decide.p.gatewayPaymentId ?? decide.p.orderId}` : undefined}>
        {decide && d && (
          <div className="space-y-3">
            <DefList items={[['Reason given', <span key="r" className="font-normal">{decide.p.refundRequest?.reason}</span>], ['Refund policy', `${d.ok ? 'Within policy' : 'Outside policy'} (${d.why.toLowerCase()})`], ['Assessment', <StatusBadge key="s" status={byId.get(decide.p.studentId)?.assessmentStatus} />]]} />
            <Field label="Decision note" required hint={decide.decision === 'APPROVED' ? 'The payment will be marked refunded and unused assessment access withdrawn.' : 'The payment stays captured and the candidate keeps any access.'}>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} data-testid="refund-note" />
            </Field>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
