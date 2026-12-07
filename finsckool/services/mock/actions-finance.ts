'use client';
// Demo data service actions for the Super Admin finance and product screens: refund requests and
// decisions, product pricing, campaign spend records and financial export logging.
// Browser-side stand-ins for audited production endpoints. Callers must first pass the
// server-side permission check (`authorize()` in hooks/use-session), which reads the signed session.
import type { Campaign, Product } from '@/types';
import { mutate } from './store';
import { audit, type Actor } from './actions';
import { markRefunded } from './actions-admin-core';

const nowIso = () => new Date().toISOString();
type Out = { ok: boolean; reason?: string };

/** Records a refund request against a captured payment. No money moves until it is approved. */
export function requestRefund(paymentId: string, reason: string, actor: Actor): Out {
  const text = reason.trim();
  if (text.length < 10) return { ok: false, reason: 'Enter a reason of at least 10 characters.' };
  let out: Out = { ok: false, reason: 'Payment not found.' };
  mutate((d) => {
    const p = d.payments.find((x) => x.id === paymentId); if (!p) return;
    if (p.status !== 'CAPTURED') { out = { ok: false, reason: 'Only captured payments can be refunded.' }; return; }
    if (p.refundRequest?.status === 'REQUESTED') { out = { ok: false, reason: 'A refund request is already open for this payment.' }; return; }
    p.refundRequest = { at: nowIso(), by: `${actor.name} (${actor.role})`, reason: text, status: 'REQUESTED' };
    audit(d, actor, 'REFUND_REQUESTED', 'refunds', p.studentId, `${p.gatewayPaymentId ?? p.orderId}: ${text}`);
    out = { ok: true };
  });
  return out;
}

/** Approves (refunds the payment) or rejects an open refund request. A decision note is mandatory. */
export function decideRefund(paymentId: string, decision: 'APPROVED' | 'REJECTED', note: string, actor: Actor): Out {
  const text = note.trim();
  if (text.length < 10) return { ok: false, reason: 'Enter a decision note of at least 10 characters.' };
  if (decision === 'APPROVED') {
    const r = markRefunded(paymentId, text, actor);
    if (!r.ok) return r;
  }
  let out: Out = { ok: false, reason: 'Refund request not found.' };
  mutate((d) => {
    const p = d.payments.find((x) => x.id === paymentId); if (!p?.refundRequest) return;
    if (p.refundRequest.status !== 'REQUESTED') { out = { ok: false, reason: 'This request has already been decided.' }; return; }
    p.refundRequest = { ...p.refundRequest, status: decision, decidedAt: nowIso(), decidedBy: actor.name, note: text };
    if (decision === 'REJECTED') audit(d, actor, 'REFUND_REJECTED', 'refunds', p.studentId, `${p.gatewayPaymentId ?? p.orderId}: ${text}`);
    out = { ok: true };
  });
  return out;
}

/** Changes the assessment fee for future orders. Existing orders and captured payments are not touched. */
export function setAssessmentFee(paise: number, actor: Actor): Out {
  if (!Number.isInteger(paise) || paise < 100 || paise > 100_000_00) return { ok: false, reason: 'Enter a fee between ₹1 and ₹1,00,000.' };
  mutate((d) => {
    const before = d.settings.payment.assessmentFeePaise;
    d.settings.payment.assessmentFeePaise = paise;
    d.products.filter((p) => p.kind === 'ASSESSMENT').forEach((p) => { p.pricePaise = paise; });
    audit(d, actor, 'PRICE_CHANGED', 'products', 'prod_fca', `Assessment fee ₹${before / 100} to ₹${paise / 100}`);
  });
  return { ok: true };
}

export function setRefundWindow(hours: number, actor: Actor): Out {
  if (!Number.isInteger(hours) || hours < 0 || hours > 720) return { ok: false, reason: 'Enter a refund window between 0 and 720 hours.' };
  mutate((d) => { d.settings.payment.refundWindowHours = hours; audit(d, actor, 'REFUND_POLICY_CHANGED', 'system_settings', undefined, `Refund window set to ${hours} hours`); });
  return { ok: true };
}

/** Sets or clears an approved training fee. `null` means "not configured"; nothing is shown to candidates. */
export function setTrainingFee(productId: string, paise: number | null, actor: Actor): Out {
  if (paise != null && (!Number.isInteger(paise) || paise < 100)) return { ok: false, reason: 'Enter a valid fee in rupees, or clear it.' };
  let out: Out = { ok: false, reason: 'Product not found.' };
  mutate((d) => {
    const p = d.products.find((x) => x.id === productId && x.kind === 'TRAINING'); if (!p) return;
    p.pricePaise = paise; d.settings.payment.trainingFeePaise = paise;
    p.meta = paise == null ? 'Fee not approved yet' : `Fee approved by ${actor.name}`;
    audit(d, actor, 'PRICE_CHANGED', 'products', p.id, paise == null ? `${p.name}: fee cleared` : `${p.name}: fee set to ₹${paise / 100}`);
    out = { ok: true };
  });
  return out;
}

export function setProductStatus(productId: string, status: Product['status'], actor: Actor): Out {
  let out: Out = { ok: false, reason: 'Product not found.' };
  mutate((d) => {
    const p = d.products.find((x) => x.id === productId); if (!p) return;
    if (p.kind === 'TRAINING' && status === 'ACTIVE' && p.pricePaise == null) { out = { ok: false, reason: 'Approve a fee before activating a training product.' }; return; }
    p.status = status;
    audit(d, actor, 'PRODUCT_STATUS_CHANGED', 'products', p.id, `${p.name}: ${status}`);
    out = { ok: true };
  });
  return out;
}

/** Campaign spend is entered manually until an ad-platform integration is connected. */
export function saveCampaignFigures(campaignId: string, patch: Pick<Campaign, 'budgetPaise' | 'spendPaise' | 'targetCplPaise' | 'leads'>, actor: Actor) {
  mutate((d) => {
    const c = d.campaigns.find((x) => x.id === campaignId); if (!c) return;
    Object.assign(c, patch);
    audit(d, actor, 'CAMPAIGN_UPDATED', 'campaigns', c.id, `${c.name}: spend ₹${patch.spendPaise / 100}, budget ₹${patch.budgetPaise / 100}`);
  });
}

export function logFinancialExport(name: string, rows: number, actor: Actor) {
  mutate((d) => audit(d, actor, 'FINANCIAL_EXPORT', 'payments', undefined, `${name} (${rows} row${rows === 1 ? '' : 's'})`));
}
