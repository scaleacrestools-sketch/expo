'use client';
import * as React from 'react';
import Link from 'next/link';
import type { DemoDB, Product } from '@/types';
import { Alert, Button, ConfirmDialog, DefList, DemoBadge, Dialog, Field, Input, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Skeleton, StatusBadge, Tabs, useToast } from '@/components/ui';
import { authorize, useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { useQuestionBank } from '@/features/questions/use-question-bank';
import { setAssessmentFee, setProductStatus, setRefundWindow, setTrainingFee } from '@/services/mock/actions-finance';
import { Bar, MiniTable, avg, countBy, money, pctOf, sum } from '@/components/super/bi/shared';
import { fmtDateTime, titleCase } from '@/lib/utils';

const TABS = ['assessments', 'pricing', 'training', 'pathways', 'questions'] as const;
const TITLE: Record<(typeof TABS)[number], [string, string]> = {
  assessments: ['Assessment Products', 'What is sold, how it is configured and how it performs.'],
  pricing: ['Assessment Pricing', 'Fees and refund terms shown to candidates before payment.'],
  training: ['Training Products', 'Optional upskilling programmes. Fees stay hidden from candidates until one is approved here.'],
  pathways: ['Career Pathways', 'Next steps offered from the scored result. Thresholds come from the published assessment.'],
  questions: ['Global Question Bank', 'Coverage and review state of the question inventory behind every assessment.'],
};
const isCaptured = (s: string) => s === 'CAPTURED' || s === 'REFUNDED';

export default function ProductsPage() {
  const db = useDemo();
  const [tab, setTab] = useTab(TABS);
  if (!db) return <PageSkeleton />;
  return (
    <div data-testid="super-products">
      <PageHeader title={TITLE[tab][0]} description={TITLE[tab][1]} />
      <Tabs value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'assessments', label: 'Assessments' }, { value: 'pricing', label: 'Pricing' }, { value: 'training', label: 'Training' }, { value: 'pathways', label: 'Career pathways' }, { value: 'questions', label: 'Question bank' }]} />
      <div className="mt-4">
        {tab === 'assessments' && <Assessments db={db} />}
        {tab === 'pricing' && <Pricing db={db} />}
        {tab === 'training' && <Training db={db} />}
        {tab === 'pathways' && <Pathways db={db} />}
        {tab === 'questions' && <Questions />}
      </div>
      <SampleDataNote className="mt-4">Sample data for demonstration, stored in this browser. Sales and enrolment figures are fictional.</SampleDataNote>
    </div>
  );
}

/** Runs the server permission check, then the change. Shows the server's refusal when the role is not allowed. */
function useGuarded() {
  const toast = useToast();
  const [busy, setBusy] = React.useState(false);
  const run = async (module: Parameters<typeof authorize>[0], action: Parameters<typeof authorize>[1], change: () => { ok: boolean; reason?: string }, done: string) => {
    setBusy(true); const a = await authorize(module, action); setBusy(false);
    if (!a.ok) { toast({ tone: 'error', title: 'Not permitted', description: a.message }); return false; }
    const r = change();
    if (!r.ok) { toast({ tone: 'error', title: 'Could not save', description: r.reason }); return false; }
    toast({ tone: 'success', title: done }); return true;
  };
  return { busy, run };
}

// ------------------------------------------------------------------ Assessments
function Assessments({ db }: { db: DemoDB }) {
  const a = db.settings.assessment;
  const pays = db.payments.filter((p) => p.purpose === 'ASSESSMENT');
  const sold = pays.filter((p) => isCaptured(p.status)).length;
  const net = sum(pays.filter((p) => p.status === 'CAPTURED'), (p) => p.amountPaise);
  const completed = db.students.filter((s) => s.assessmentStatus === 'COMPLETED');
  const score = avg(completed.filter((s) => s.scorePct != null).map((s) => s.scorePct!));
  const products = db.products.filter((p) => p.kind === 'ASSESSMENT');
  return (
    <div className="space-y-4">
      <MetricStrip items={[
        { label: 'Active assessment products', value: products.filter((p) => p.status === 'ACTIVE').length, hint: `${products.length} in catalogue` },
        { label: 'Units sold', value: sold, hint: 'Verified payments, all time' },
        { label: 'Net revenue', value: money(net), hint: 'After refunds' },
        { label: 'Completion rate', value: pctOf(completed.length, sold), hint: `${completed.length} completed` },
        { label: 'Average score', value: score == null ? '—' : `${score.toFixed(1)}%`, hint: 'Completed attempts' },
      ]} />
      <section className="panel overflow-hidden">
        <div className="panel-head"><h3 className="panel-title">Catalogue</h3><Link href="/admin/assessment-builder" className="link text-[13px]">Open Assessment Builder</Link></div>
        <MiniTable rows={products} rowKey={(p) => p.id} cols={[
          { key: 'n', header: 'Product', cell: (p) => <div className="min-w-[240px]"><p className="font-medium text-ink-900">{p.name}</p><p className="mt-0.5 text-[12.5px] text-ink-500">{p.description}</p></div> },
          { key: 's', header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
          { key: 'p', header: 'Price', align: 'right', cell: (p) => money(p.pricePaise) },
          { key: 'u', header: 'Units sold', align: 'right', cell: () => sold },
          { key: 'r', header: 'Net revenue', align: 'right', cell: () => money(net) },
          { key: 'c', header: 'Completion', align: 'right', cell: () => pctOf(completed.length, sold) },
        ]} />
      </section>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="panel">
          <div className="panel-head"><div><h3 className="panel-title">Published configuration</h3><p className="mt-0.5 text-[12.5px] text-ink-500">{a.name}</p></div><StatusBadge status={a.status} /></div>
          <div className="px-4 py-1">
            <DefList items={[
              ['Questions', a.totalQuestions], ['Total marks', a.totalMarks], ['Duration', `${a.durationMinutes} minutes`],
              ['Negative marking', a.negativeMarking ? `${a.negativeMarking} per incorrect answer` : 'None'],
              ['Attempts allowed', a.maxAttempts], ['Access validity', `${a.accessHours} hours after verified payment`],
              ['Question order', a.randomise ? 'Randomised per candidate' : 'Fixed'],
              ['Result publishing', a.resultPublishing === 'IMMEDIATE' ? 'Immediately after submission' : 'After security review'],
            ]} />
          </div>
          <p className="border-t border-line px-4 py-2.5 text-[12px] text-ink-500">Configuration is edited in the Operations portal. Changes never alter an attempt that has already started.</p>
        </section>
        <section className="panel overflow-hidden">
          <div className="panel-head"><div><h3 className="panel-title">Blueprints</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Subject and difficulty mix used to assemble each paper.</p></div></div>
          <MiniTable rows={db.blueprints} rowKey={(b) => b.id} cols={[
            { key: 'n', header: 'Blueprint', cell: (b) => <span className="font-medium text-ink-900">{b.name}</span> },
            { key: 'a', header: 'Audience', cell: (b) => titleCase(b.audience) },
            { key: 'q', header: 'Questions', align: 'right', cell: (b) => sum(b.subjects, (s) => s.count) },
            { key: 's', header: 'Subjects', align: 'right', cell: (b) => b.subjects.length },
            { key: 'd', header: 'Beginner / Intermediate / Advanced', align: 'right', cell: (b) => `${b.difficulty.BEGINNER}% / ${b.difficulty.INTERMEDIATE}% / ${b.difficulty.ADVANCED}%` },
          ]} />
        </section>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Pricing
function Pricing({ db }: { db: DemoDB }) {
  const actor = useActor();
  const { busy, run } = useGuarded();
  const pay = db.settings.payment;
  const [fee, setFee] = React.useState(String(pay.assessmentFeePaise / 100));
  const [win, setWin] = React.useState(String(pay.refundWindowHours));
  const [confirm, setConfirm] = React.useState(false);
  const feePaise = Math.round(Number(fee) * 100);
  const feeChanged = Number.isFinite(feePaise) && feePaise !== pay.assessmentFeePaise;
  const history = db.audit.filter((x) => x.action === 'PRICE_CHANGED' || x.action === 'REFUND_POLICY_CHANGED').slice(0, 8);
  const open = db.payments.filter((p) => p.status === 'CREATED' || p.status === 'PENDING').length;
  return (
    <div className="grid grid-cols-12 gap-4">
      <section className="panel col-span-12 xl:col-span-5" data-testid="pricing-form">
        <div className="panel-head"><h3 className="panel-title">Assessment fee</h3><DemoBadge label="Simulated gateway" /></div>
        <div className="space-y-4 p-4">
          <Field label="Fee charged per candidate (₹)" hint={`Currently ${money(pay.assessmentFeePaise)}, inclusive of taxes. The amount is fixed on the server when an order is created.`}>
            <Input inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} data-testid="assessment-fee" className="max-w-[180px]" />
          </Field>
          <Button variant="dark" disabled={!feeChanged || !(feePaise > 0)} onClick={() => setConfirm(true)} data-testid="save-fee">Update fee</Button>
          <div className="border-t border-line pt-4">
            <Field label="Refund window (hours)" hint="A full refund is available within this window if the assessment has not been started.">
              <div className="flex items-center gap-2"><Input inputMode="numeric" value={win} onChange={(e) => setWin(e.target.value)} className="max-w-[120px]" data-testid="refund-window" />
                <Button variant="outline" loading={busy} disabled={Number(win) === pay.refundWindowHours || win.trim() === ''} onClick={() => run('payments', 'configure', () => setRefundWindow(Number(win), actor), 'Refund window updated')}>Save</Button></div>
            </Field>
          </div>
        </div>
      </section>
      <div className="col-span-12 space-y-4 xl:col-span-7">
        <section className="panel overflow-hidden">
          <div className="panel-head"><h3 className="panel-title">Price list</h3></div>
          <MiniTable rows={db.products.filter((p) => p.kind !== 'PATHWAY')} rowKey={(p) => p.id} cols={[
            { key: 'n', header: 'Product', cell: (p) => <span className="font-medium text-ink-900">{p.name}</span> },
            { key: 'k', header: 'Type', cell: (p) => titleCase(p.kind) },
            { key: 's', header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
            { key: 'p', header: 'Price', align: 'right', cell: (p) => (p.pricePaise == null ? <span className="text-ink-400">Not configured</span> : <span className="font-medium text-ink-900">{money(p.pricePaise)}</span>) },
          ]} />
        </section>
        <section className="panel overflow-hidden">
          <div className="panel-head"><div><h3 className="panel-title">Price and policy changes</h3><p className="mt-0.5 text-[12.5px] text-ink-500">From the audit log.</p></div></div>
          <MiniTable rows={history} rowKey={(h) => h.id} empty="No price or refund policy changes have been recorded." cols={[
            { key: 'a', header: 'When', cell: (h) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(h.at)}</span> },
            { key: 'd', header: 'Change', cell: (h) => <span className="text-ink-900">{h.detail}</span> },
            { key: 'b', header: 'By', cell: (h) => <span className="whitespace-nowrap">{h.actor}</span> },
          ]} />
        </section>
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} title="Update the assessment fee?" confirmLabel="Update fee" tone="dark"
        description={`New orders will be charged ${money(feePaise)} instead of ${money(pay.assessmentFeePaise)}.`}
        onConfirm={async () => { setConfirm(false); await run('payments', 'configure', () => setAssessmentFee(feePaise, actor), 'Assessment fee updated'); }}>
        <p className="text-[13px] text-ink-500">Captured payments are not changed.{open ? ` ${open} open order${open === 1 ? ' keeps' : 's keep'} the amount fixed when it was created.` : ''} The registration and checkout screens show the new fee immediately.</p>
      </ConfirmDialog>
    </div>
  );
}

// ------------------------------------------------------------------ Training
function Training({ db }: { db: DemoDB }) {
  const actor = useActor();
  const { busy, run } = useGuarded();
  const [edit, setEdit] = React.useState<{ p: Product; fee: string } | null>(null);
  const products = db.products.filter((p) => p.kind === 'TRAINING');
  const enr = db.enrollments;
  const status = countBy(enr, (e) => e.status);
  return (
    <div className="space-y-4">
      {products.some((p) => p.pricePaise == null) && <Alert tone="warning" title="Training fee not configured">No fee has been approved for the training programme, so candidates are not shown a price and no training payment can be taken. Counsellors can still discuss the programme as part of a personalised pathway.</Alert>}
      <section className="panel overflow-hidden" data-testid="training-products">
        <div className="panel-head"><h3 className="panel-title">Programmes</h3></div>
        <MiniTable rows={products} rowKey={(p) => p.id} cols={[
          { key: 'n', header: 'Programme', cell: (p) => <div className="min-w-[240px]"><p className="font-medium text-ink-900">{p.name}</p><p className="mt-0.5 text-[12.5px] text-ink-500">{p.description}</p></div> },
          { key: 's', header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
          { key: 'f', header: 'Approved fee', align: 'right', cell: (p) => (p.pricePaise == null ? <span className="text-ink-400" data-testid="training-fee-unset">Not configured</span> : <span className="font-medium text-ink-900">{money(p.pricePaise)}</span>) },
          { key: 'e', header: 'Enrolments', align: 'right', cell: (p) => enr.filter((e) => e.program === p.name && e.status !== 'WITHDRAWN').length },
          { key: 'c', header: 'Completed', align: 'right', cell: (p) => enr.filter((e) => e.program === p.name && e.status === 'COMPLETED').length },
          { key: 'm', header: 'Note', cell: (p) => <span className="text-ink-500">{p.meta ?? '—'}</span> },
          { key: 'a', header: '', align: 'right', cell: (p) => (
            <span className="flex justify-end gap-1.5">
              <Button variant="outline" size="sm" onClick={() => setEdit({ p, fee: p.pricePaise == null ? '' : String(p.pricePaise / 100) })} data-testid="set-training-fee">{p.pricePaise == null ? 'Set approved fee' : 'Change fee'}</Button>
              {p.status === 'ACTIVE'
                ? <Button variant="ghost" size="sm" loading={busy} onClick={() => run('settings', 'configure', () => setProductStatus(p.id, 'DRAFT', actor), 'Programme moved to draft')}>Move to draft</Button>
                : <Button variant="ghost" size="sm" loading={busy} disabled={p.pricePaise == null} onClick={() => run('settings', 'configure', () => setProductStatus(p.id, 'ACTIVE', actor), 'Programme activated')}>Activate</Button>}
            </span>
          ) },
        ]} />
      </section>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="panel overflow-hidden">
          <div className="panel-head"><h3 className="panel-title">Enrolments by status</h3></div>
          <MiniTable rows={status} rowKey={(r) => r.key} empty="No enrolments recorded." cols={[
            { key: 'k', header: 'Status', cell: (r) => <StatusBadge status={r.key} /> },
            { key: 'n', header: 'Candidates', align: 'right', cell: (r) => r.count },
            { key: 'p', header: 'Average progress', align: 'right', cell: (r) => `${avg(r.rows.map((e) => e.progressPct))!.toFixed(0)}%` },
            { key: 'b', header: '', cell: (r) => <Bar value={avg(r.rows.map((e) => e.progressPct))!} max={100} />, className: 'w-[30%]' },
          ]} />
        </section>
        <section className="panel">
          <div className="panel-head"><h3 className="panel-title">How training is offered</h3></div>
          <ul className="space-y-2 px-4 py-3 text-[13px] leading-relaxed text-ink-700">
            <li>Candidates are told before payment that optional paid upskilling may be recommended.</li>
            <li>A programme appears only inside a candidate&apos;s personalised pathway, after the result is released.</li>
            <li>Recommendations follow the published score thresholds. Scores are computed on the server and cannot be edited to create a skill gap.</li>
            <li>No fee is displayed anywhere until one is approved on this screen.</li>
          </ul>
        </section>
      </div>
      <Dialog open={!!edit} onClose={() => setEdit(null)} title="Approved training fee" description={edit?.p.name} size="sm"
        footer={<>
          {edit?.p.pricePaise != null && <Button variant="ghost" className="mr-auto" onClick={async () => { if (await run('payments', 'configure', () => setTrainingFee(edit.p.id, null, actor), 'Training fee cleared')) setEdit(null); }}>Clear fee</Button>}
          <Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button>
          <Button variant="dark" loading={busy} disabled={!edit || !(Number(edit.fee) > 0)} data-testid="save-training-fee" onClick={async () => { if (edit && await run('payments', 'configure', () => setTrainingFee(edit.p.id, Math.round(Number(edit.fee) * 100), actor), 'Training fee approved')) setEdit(null); }}>Approve fee</Button>
        </>}>
        {edit && <Field label="Programme fee (₹)" hint="Enter the fee approved by the business. It is recorded in the audit log with your name."><Input inputMode="decimal" autoFocus value={edit.fee} onChange={(e) => setEdit({ ...edit, fee: e.target.value })} data-testid="training-fee-input" /></Field>}
      </Dialog>
    </div>
  );
}

// ------------------------------------------------------------------ Pathways
function Pathways({ db }: { db: DemoDB }) {
  const cats = [...db.settings.assessment.categories].sort((a, b) => b.min - a.min);
  const scored = db.students.filter((s) => s.assessmentStatus === 'COMPLETED' && s.scorePct != null);
  const paths = db.products.filter((p) => p.kind === 'PATHWAY');
  // Pathway products are matched to result categories by score threshold order (highest first).
  const ordered = [...paths].sort((a, b) => (Number(b.meta?.match(/\d+/)?.[0] ?? 0)) - (Number(a.meta?.match(/\d+/)?.[0] ?? 0)));
  const rows = cats.map((c, i) => {
    const hi = i === 0 ? 101 : cats[i - 1].min;
    const inBand = scored.filter((s) => s.scorePct! >= c.min && s.scorePct! < hi); const ids = new Set(inBand.map((s) => s.id));
    const path = ordered.find((p) => p.name.toLowerCase().includes(c.key === 'ADVANCED' ? 'screening' : c.key === 'INTERMEDIATE' ? 'upskilling' : 'foundation')) ?? ordered[i];
    return { c, path, band: i === 0 ? `${c.min}% and above` : `${c.min}% to ${hi - 1}%`, n: inBand.length,
      counselled: new Set(db.bookings.filter((b) => ids.has(b.studentId) && b.status === 'COMPLETED').map((b) => b.studentId)).size,
      enrolled: new Set(db.enrollments.filter((e) => ids.has(e.studentId) && e.status !== 'WITHDRAWN').map((e) => e.studentId)).size,
      screening: new Set(db.applications.filter((a) => ids.has(a.studentId)).map((a) => a.studentId)).size };
  });
  return (
    <div className="space-y-4">
      <section className="panel overflow-hidden" data-testid="pathways">
        <div className="panel-head"><div><h3 className="panel-title">Pathways by score band</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Each released result maps to exactly one pathway.</p></div><Link href="/admin/assessment-builder" className="link text-[13px]">Edit thresholds</Link></div>
        <MiniTable rows={rows} rowKey={(r) => r.c.key} cols={[
          { key: 'p', header: 'Pathway', cell: (r) => <div className="min-w-[260px]"><p className="font-medium text-ink-900">{r.path?.name ?? r.c.label}</p><p className="mt-0.5 text-[12.5px] text-ink-500">{r.path?.description ?? r.c.description}</p></div> },
          { key: 'b', header: 'Score band', cell: (r) => <span className="whitespace-nowrap">{r.band}</span> },
          { key: 'l', header: 'Result wording shown to candidate', cell: (r) => <span className="text-ink-700">{r.c.label}</span> },
          { key: 's', header: 'Status', cell: (r) => <StatusBadge status={r.path?.status ?? 'ACTIVE'} /> },
          { key: 'n', header: 'Candidates', align: 'right', cell: (r) => r.n },
          { key: 'k', header: 'Counselled', align: 'right', cell: (r) => r.counselled },
          { key: 'e', header: 'Enrolled', align: 'right', cell: (r) => r.enrolled },
          { key: 'sc', header: 'In screening', align: 'right', cell: (r) => r.screening },
        ]} foot={['All pathways', '', '', '', scored.length, sum(rows, (r) => r.counselled), sum(rows, (r) => r.enrolled), sum(rows, (r) => r.screening)]} />
      </section>
      <p className="text-[12px] leading-relaxed text-ink-500">Pathway wording avoids pass or fail language. A single assessment describes current readiness for specific finance roles; it is not a statement about a candidate&apos;s employability.</p>
    </div>
  );
}

// ------------------------------------------------------------------ Question bank
function Questions() {
  const { db, loaded, loading, error, retry } = useQuestionBank();
  if (error) return <Alert tone="error" title="Question bank could not be loaded">{error} <button type="button" className="link" onClick={retry}>Try again</button></Alert>;
  if (!db || !loaded || loading) return <div className="space-y-3"><Skeleton className="h-20 w-full" /><Skeleton className="h-72 w-full" /></div>;
  const qs = db.questions.filter((q) => !q.archived);
  const live = qs.filter((q) => q.published && q.reviewStatus === 'APPROVED');
  const subjects = countBy(qs, (q) => q.subject).sort((a, b) => a.key.localeCompare(b.key));
  const D = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
  const max = Math.max(1, ...subjects.map((s) => s.count));
  const sources = countBy(qs, (q) => q.source);
  const SRC: Record<string, string> = { SEED: 'Authored bank', MANUAL: 'Added manually', AI: 'AI-generated, human reviewed', IMPORT: 'Imported' };
  return (
    <div className="space-y-4" data-testid="global-questions">
      <MetricStrip items={[
        { label: 'Questions in bank', value: qs.length, hint: `${db.questions.length - qs.length} archived` },
        { label: 'Published', value: live.length, hint: 'Approved and available to assessments' },
        { label: 'Awaiting review', value: qs.filter((q) => q.reviewStatus === 'PENDING').length, hint: 'Not available to candidates' },
        { label: 'AI-generated', value: qs.filter((q) => q.source === 'AI').length, hint: `${qs.filter((q) => q.source === 'AI' && q.published).length} published after human approval` },
        { label: 'Subjects covered', value: subjects.length, hint: `${new Set(qs.map((q) => q.topic)).size} topics` },
      ]} />
      <div className="grid grid-cols-12 gap-4">
        <section className="panel col-span-12 overflow-hidden xl:col-span-8">
          <div className="panel-head"><div><h3 className="panel-title">Coverage by subject and difficulty</h3><p className="mt-0.5 text-[12.5px] text-ink-500">Questions that are not archived. Answer keys stay on the server and are not shown here.</p></div><Link href="/admin/question-bank" className="link text-[13px]">Open Question Bank</Link></div>
          <MiniTable rows={subjects} rowKey={(r) => r.key} cols={[
            { key: 's', header: 'Subject', cell: (r) => <span className="text-ink-900">{r.key}</span> },
            ...D.map((d) => ({ key: d, header: titleCase(d), align: 'right' as const, cell: (r: (typeof subjects)[number]) => r.rows.filter((q) => q.difficulty === d).length })),
            { key: 't', header: 'Total', align: 'right', cell: (r) => <span className="font-medium text-ink-900">{r.count}</span> },
            { key: 'b', header: '', cell: (r) => <Bar value={r.count} max={max} />, className: 'w-[18%]' },
            { key: 'p', header: 'Published', align: 'right', cell: (r) => r.rows.filter((q) => q.published && q.reviewStatus === 'APPROVED').length },
          ]} foot={['All subjects', ...D.map((d) => qs.filter((q) => q.difficulty === d).length), qs.length, '', live.length]} />
        </section>
        <div className="col-span-12 space-y-4 xl:col-span-4">
          <section className="panel overflow-hidden">
            <div className="panel-head"><h3 className="panel-title">By origin</h3></div>
            <MiniTable rows={sources} rowKey={(r) => r.key} cols={[
              { key: 'k', header: 'Origin', cell: (r) => <span className="text-ink-900">{SRC[r.key] ?? r.key}</span> },
              { key: 'n', header: 'Questions', align: 'right', cell: (r) => r.count },
              { key: 'p', header: 'Share', align: 'right', cell: (r) => pctOf(r.count, qs.length, 0) },
            ]} />
          </section>
          <section className="panel overflow-hidden">
            <div className="panel-head"><h3 className="panel-title">Review state</h3></div>
            <MiniTable rows={countBy(qs, (q) => q.reviewStatus)} rowKey={(r) => r.key} cols={[
              { key: 'k', header: 'State', cell: (r) => <StatusBadge status={r.key} /> },
              { key: 'n', header: 'Questions', align: 'right', cell: (r) => r.count },
            ]} />
            <p className="border-t border-line px-4 py-2.5 text-[12px] text-ink-500">AI-generated questions are never published automatically. Each one needs validation and a reviewer&apos;s approval.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
