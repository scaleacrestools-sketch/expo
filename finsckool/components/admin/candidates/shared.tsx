'use client';
// Small helpers shared by the Admin candidate list, candidate profile, dashboard and activity pages.
import * as React from 'react';
import type { DemoDB, Student } from '@/types';
import { cn } from '@/lib/utils';

export const TYPE_SHORT: Record<string, string> = { STUDENT: 'Student', FRESHER: 'Fresher', WORKING_PROFESSIONAL: 'Professional', CAREER_SWITCHER: 'Career switcher' };
const HIDDEN_TAGS = new Set(['META_ADS', 'GOOGLE_ADS', 'LINKEDIN_ADS', 'ORGANIC', 'REFERRAL', 'STUDENT', 'FRESHER', 'WORKING_PROFESSIONAL', 'CAREER_SWITCHER']);
/** Tags worth showing in a list. Source and candidate type already have their own columns. */
export const listTags = (s: Student) => s.tags.filter((t) => !HIDDEN_TAGS.has(t));
const sentenceCase = (v: string) => { const t = v.replace(/_/g, ' ').toLowerCase().replace(/\bai\b/g, 'AI').replace(/\bcrm\b/g, 'CRM'); return t.charAt(0).toUpperCase() + t.slice(1); };
export const tagLabel = (db: DemoDB, key: string) => sentenceCase(db.tags.find((t) => t.key === key)?.label ?? key);

/** Quiet, square tag labels for dense tables. */
export function TagList({ db, tags, max = 2, wrap }: { db: DemoDB; tags: string[]; max?: number; wrap?: boolean }) {
  if (!tags.length) return <span className="text-ink-300">—</span>;
  return (
    <span className={cn('flex items-center gap-1', wrap ? 'flex-wrap' : 'whitespace-nowrap')}>
      {tags.slice(0, max).map((t) => <span key={t} className="whitespace-nowrap rounded border border-line bg-surface px-1.5 py-px text-[11.5px] text-ink-700">{tagLabel(db, t)}</span>)}
      {tags.length > max && <span className="text-[11.5px] text-ink-400" title={tags.slice(max).map((t) => tagLabel(db, t)).join(', ')}>+{tags.length - max}</span>}
    </span>
  );
}

export function Initials({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-[12.5px] font-semibold text-ink-700', className)}>{name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>;
}

/** Plain bordered table used inside panels where the full DataTable would be too heavy. */
export function MiniTable({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: React.ReactNode }) {
  const rows = React.Children.toArray(children);
  if (!rows.length) return <p className="px-4 py-6 text-center text-[13px] text-ink-500">{empty ?? 'Nothing to show.'}</p>;
  return (
    <div className="scroll-thin overflow-x-auto">
      <table className="w-full text-left">
        <thead><tr>{head.map((h, i) => <th key={i} className={cn('th', h.startsWith('>') && 'text-right')}>{h.replace(/^>/, '')}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{rows}</tbody>
      </table>
    </div>
  );
}

/** One staff-facing activity record, merged from audit, payment, assessment, security and messaging data. */
export interface ActivityItem { id: string; at: string; kind: 'REGISTRATION' | 'PAYMENT' | 'ASSESSMENT' | 'SECURITY' | 'COUNSELLING' | 'COMMUNICATION' | 'STAFF'; title: string; detail?: string; studentId?: string; actor: string }
export const ACTIVITY_LABEL: Record<ActivityItem['kind'], string> = { REGISTRATION: 'Registration', PAYMENT: 'Payment', ASSESSMENT: 'Assessment', SECURITY: 'Security', COUNSELLING: 'Counselling', COMMUNICATION: 'Communication', STAFF: 'Staff action' };

const sentence = (s: string) => { const t = s.toLowerCase().replace(/_/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); };
/** Payment amounts are deliberately left out: revenue reporting belongs to the Super Admin portal. */
export function buildActivity(db: DemoDB): ActivityItem[] {
  const out: ActivityItem[] = [];
  db.students.forEach((s) => out.push({ id: `reg-${s.id}`, at: s.createdAt, kind: 'REGISTRATION', title: 'Candidate registered', detail: `${TYPE_SHORT[s.candidateType] ?? s.candidateType}, ${s.city}`, studentId: s.id, actor: 'Candidate' }));
  db.payments.forEach((p) => {
    if (p.capturedAt) out.push({ id: `pay-${p.id}`, at: p.capturedAt, kind: 'PAYMENT', title: p.purpose === 'ASSESSMENT' ? 'Assessment fee verified' : 'Training payment verified', detail: p.gatewayPaymentId ?? p.orderId, studentId: p.studentId, actor: 'Payment gateway' });
    else if (p.status === 'FAILED') out.push({ id: `pay-${p.id}`, at: p.createdAt, kind: 'PAYMENT', title: 'Payment failed', detail: p.orderId, studentId: p.studentId, actor: 'Payment gateway' });
  });
  db.attempts.forEach((a) => {
    out.push({ id: `att-s-${a.id}`, at: a.startedAt, kind: 'ASSESSMENT', title: 'Assessment started', detail: a.id, studentId: a.studentId, actor: 'Candidate' });
    if (a.result) out.push({ id: `att-e-${a.id}`, at: a.result.submittedAt, kind: 'ASSESSMENT', title: a.result.autoSubmitted ? 'Assessment auto-submitted' : 'Assessment submitted', detail: `${a.result.totalQuestions - a.result.unanswered} of ${a.result.totalQuestions} answered`, studentId: a.studentId, actor: a.result.autoSubmitted ? 'System' : 'Candidate' });
  });
  db.reviews.forEach((r) => {
    out.push({ id: `rev-o-${r.id}`, at: r.openedAt, kind: 'SECURITY', title: 'Attempt routed to manual review', detail: r.attemptId, studentId: r.studentId, actor: 'System' });
    if (r.decidedAt) out.push({ id: `rev-d-${r.id}`, at: r.decidedAt, kind: 'SECURITY', title: `Review decision: ${sentence(r.status).toLowerCase()}`, detail: r.notes, studentId: r.studentId, actor: r.decidedBy ?? 'Reviewer' });
  });
  db.bookings.forEach((b) => out.push({ id: `bk-${b.id}`, at: b.at, kind: 'COUNSELLING', title: `Counselling session ${sentence(b.status).toLowerCase()}`, detail: `${b.mode === 'VIDEO' ? 'Video call' : 'Phone call'} with ${db.counsellors.find((c) => c.id === b.counsellorId)?.name ?? 'counsellor'}`, studentId: b.studentId, actor: 'Counselling' }));
  db.notifications.forEach((n) => { const at = n.sentAt ?? n.queuedAt; out.push({ id: `ntf-${n.id}`, at, kind: 'COMMUNICATION', title: `${n.channel === 'WHATSAPP' ? 'WhatsApp' : 'Email'} ${sentence(n.status).toLowerCase()}`, detail: n.template, studentId: n.studentId, actor: 'Automation' }); });
  // Staff actions come from the audit log. Entries about refunds, staff accounts or settings are Super Admin records and are not listed here.
  db.audit.filter((a) => !['refunds', 'users', 'system_settings', 'campaigns', 'automation_rules', 'payments', 'proctoring_settings', 'notification_templates'].includes(a.entity)).forEach((a) => out.push({ id: `aud-${a.id}`, at: a.at, kind: 'STAFF', title: sentence(a.action), detail: a.detail, studentId: a.entityId && db.students.some((s) => s.id === a.entityId) ? a.entityId : undefined, actor: a.actor }));
  const now = Date.now();
  return out.filter((x) => Date.parse(x.at) <= now).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
