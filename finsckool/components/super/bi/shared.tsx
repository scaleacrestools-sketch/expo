'use client';
// Shared building blocks for the Super Admin business intelligence screens: global filters,
// funnel maths, time buckets and restrained chart and table wrappers. Everything is computed
// from the demo data service; nothing here is hard-coded business data.
import * as React from 'react';
import type { DemoDB, Student } from '@/types';
import { Select } from '@/components/ui';
import { DOMAINS } from '@/config/app';
import { cn, inr } from '@/lib/utils';

export const DAY = 24 * 3600 * 1000;
/** Chart palette: charcoal carries the main series, greys carry comparisons, yellow marks the one emphasis. */
export const C = { ink: '#2D2D2E', mid: '#64748B', grey: '#94A3B8', light: '#CBD5E1', pale: '#E5E7EB', brand: '#FBBD0D' };
export const AXIS = { fontSize: 11, fill: '#64748B' } as const;
export const GRID = { stroke: '#E5E7EB', strokeDasharray: '0' } as const;
export const TIP = {
  contentStyle: { border: '1px solid #D4D7DD', borderRadius: 6, boxShadow: 'none', fontSize: 12, padding: '6px 10px' },
  labelStyle: { color: '#171717', fontWeight: 600, marginBottom: 2 }, itemStyle: { color: '#3F3F46', padding: 0 },
  cursor: { fill: '#F1F3F5' },
} as const;

export const SOURCE_LABEL: Record<string, string> = { META_ADS: 'Meta Ads', GOOGLE_ADS: 'Google Ads', LINKEDIN_ADS: 'LinkedIn Ads', ORGANIC: 'Organic', REFERRAL: 'Referral' };
export const TYPE_LABEL: Record<string, string> = { STUDENT: 'Student', FRESHER: 'Fresher', WORKING_PROFESSIONAL: 'Working professional', CAREER_SWITCHER: 'Career switcher' };

export const pctOf = (n: number, d: number, digits = 1) => (d ? `${((n / d) * 100).toFixed(digits)}%` : '—');
export const money = (paise: number | null | undefined) => (paise == null || !Number.isFinite(paise) ? '—' : inr(Math.round(paise)));
export const sum = <T,>(rows: T[], f: (r: T) => number) => rows.reduce((a, r) => a + f(r), 0);
export const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
export const campaignLabel = (key: string) => (key ? key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'No campaign');

// ------------------------------------------------------------------ Global filters
export type RangeKey = '7' | '30' | '90' | 'all';
export interface BiFilters { range: RangeKey; campaign: string; source: string; type: string; domain: string; counsellor: string; product: string }
export const NO_FILTERS: BiFilters = { range: 'all', campaign: '', source: '', type: '', domain: '', counsellor: '', product: '' };
const KEY = 'fsk_bi_filters';

/** Filter state shared by every Business Intelligence screen for the length of the browser session. */
export function useBiFilters(): [BiFilters, (patch: Partial<BiFilters>) => void, () => void] {
  const [f, setF] = React.useState<BiFilters>(NO_FILTERS);
  React.useEffect(() => { try { const raw = sessionStorage.getItem(KEY); if (raw) setF({ ...NO_FILTERS, ...JSON.parse(raw) }); } catch { /* ignore */ } }, []);
  const set = React.useCallback((patch: Partial<BiFilters>) => setF((cur) => { const next = { ...cur, ...patch }; try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ } return next; }), []);
  const reset = React.useCallback(() => { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } setF(NO_FILTERS); }, []);
  return [f, set, reset];
}

export const rangeStart = (r: RangeKey, now: number) => (r === 'all' ? 0 : now - Number(r) * DAY);
export const RANGE_LABEL: Record<RangeKey, string> = { '7': 'Last 7 days', '30': 'Last 30 days', '90': 'Last 90 days', all: 'All time' };

/** Candidates who registered in the period and match every active filter. */
export function cohortOf(db: DemoDB, f: BiFilters, now: number, opts: { start?: number; end?: number } = {}): Student[] {
  const start = opts.start ?? rangeStart(f.range, now), end = opts.end ?? Infinity;
  const enrolled = f.product === 'TRAINING' ? new Set(db.enrollments.map((e) => e.studentId)) : null;
  const paid = f.product === 'ASSESSMENT' ? new Set(db.payments.filter((p) => p.purpose === 'ASSESSMENT' && (p.status === 'CAPTURED' || p.status === 'REFUNDED')).map((p) => p.studentId)) : null;
  return db.students.filter((s) => {
    const t = Date.parse(s.createdAt);
    if (t < start || t >= end) return false;
    if (f.source && s.leadSource !== f.source) return false;
    if (f.type && s.candidateType !== f.type) return false;
    if (f.domain && !s.domains.includes(f.domain)) return false;
    if (f.counsellor && s.counsellorId !== f.counsellor) return false;
    if (f.campaign && (s.lastTouch?.utm_campaign ?? '') !== f.campaign) return false;
    if (enrolled && !enrolled.has(s.id)) return false;
    if (paid && !paid.has(s.id)) return false;
    return true;
  });
}

export function FilterBar({ db, value, onChange, onReset, show = ['range', 'campaign', 'source', 'type', 'domain', 'counsellor', 'product'], extra }: {
  db: DemoDB; value: BiFilters; onChange: (patch: Partial<BiFilters>) => void; onReset: () => void; show?: (keyof BiFilters)[]; extra?: React.ReactNode;
}) {
  const campaigns = React.useMemo(() => [...new Set(db.students.map((s) => s.lastTouch?.utm_campaign ?? '').filter(Boolean))].sort(), [db.students]);
  const types = React.useMemo(() => [...new Set(db.students.map((s) => s.candidateType as string))], [db.students]);
  const active = (Object.keys(NO_FILTERS) as (keyof BiFilters)[]).filter((k) => show.includes(k) && value[k] !== NO_FILTERS[k]).length;
  const sel = (k: keyof BiFilters, label: string, all: string, options: [string, string][]) => show.includes(k) && (
    <label key={k} className="min-w-0">
      <span className="sr-only">{label}</span>
      <Select aria-label={label} data-testid={`bi-filter-${k}`} className={cn('field-sm !pr-7', value[k] !== NO_FILTERS[k] && 'border-ink-900 font-medium text-ink-900')} value={value[k]} onChange={(e) => onChange({ [k]: e.target.value } as Partial<BiFilters>)}>
        <option value={k === 'range' ? 'all' : ''}>{all}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </Select>
    </label>
  );
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2" data-testid="bi-filters">
      <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4 xl:flex xl:flex-none xl:flex-wrap [&>label]:xl:w-[150px]">
        {sel('range', 'Date range', 'All time', [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days']])}
        {sel('campaign', 'Campaign', 'All campaigns', campaigns.map((c) => [c, campaignLabel(c)]))}
        {sel('source', 'Lead source', 'All sources', Object.entries(SOURCE_LABEL))}
        {sel('type', 'Candidate type', 'All candidate types', types.map((t) => [t, TYPE_LABEL[t] ?? t]))}
        {sel('domain', 'Career domain', 'All domains', DOMAINS.map((d) => [d, d]))}
        {sel('counsellor', 'Counsellor', 'All counsellors', db.counsellors.map((c) => [c.id, c.name]))}
        {sel('product', 'Product', 'All products', [['ASSESSMENT', 'Assessment buyers'], ['TRAINING', 'Training enrolments']])}
      </div>
      {active > 0 && <button type="button" onClick={onReset} className="h-9 px-1 text-[13px] font-medium text-ink-500 underline decoration-line-strong underline-offset-[3px] hover:text-ink-900" data-testid="bi-filters-reset">Clear {active} filter{active === 1 ? '' : 's'}</button>}
      {extra && <div className="ml-auto flex items-center gap-2">{extra}</div>}
    </div>
  );
}

// ------------------------------------------------------------------ Funnel
export interface Stage { key: string; label: string; count: number }
export interface FunnelData { stages: Stage[]; gross: number; refunds: number; net: number; scores: number[]; students: Student[] }
const captured = (s: string) => s === 'CAPTURED' || s === 'REFUNDED';

export function funnelOf(db: DemoDB, students: Student[]): FunnelData {
  const ids = new Set(students.map((s) => s.id));
  const pays = db.payments.filter((p) => ids.has(p.studentId));
  const bookings = db.bookings.filter((b) => ids.has(b.studentId));
  const uniq = (xs: string[]) => new Set(xs).size;
  const released = students.filter((s) => s.assessmentStatus === 'COMPLETED' && (s.securityStatus === 'CLEAR' || s.securityStatus === 'REVIEW_COMPLETED'));
  const stages: Stage[] = [
    { key: 'registered', label: 'Registered', count: students.length },
    { key: 'paid', label: 'Payment verified', count: uniq(pays.filter((p) => p.purpose === 'ASSESSMENT' && captured(p.status)).map((p) => p.studentId)) },
    { key: 'started', label: 'Assessment started', count: uniq(db.attempts.filter((a) => ids.has(a.studentId)).map((a) => a.studentId)) },
    { key: 'completed', label: 'Assessment completed', count: students.filter((s) => s.assessmentStatus === 'COMPLETED').length },
    { key: 'released', label: 'Result released', count: released.length },
    { key: 'booked', label: 'Counselling booked', count: uniq(bookings.filter((b) => b.status !== 'CANCELLED').map((b) => b.studentId)) },
    { key: 'counselled', label: 'Counselling completed', count: uniq(bookings.filter((b) => b.status === 'COMPLETED').map((b) => b.studentId)) },
    { key: 'enrolled', label: 'Training enrolled', count: uniq(db.enrollments.filter((e) => ids.has(e.studentId) && e.status !== 'WITHDRAWN').map((e) => e.studentId)) },
    { key: 'placed', label: 'Placed', count: uniq(db.applications.filter((a) => ids.has(a.studentId) && a.stage === 'JOINED').map((a) => a.studentId)) },
  ];
  const gross = sum(pays.filter((p) => captured(p.status)), (p) => p.amountPaise);
  const refunds = sum(pays.filter((p) => p.status === 'REFUNDED'), (p) => p.amountPaise);
  return { stages, gross, refunds, net: gross - refunds, scores: students.filter((s) => s.scorePct != null && s.assessmentStatus === 'COMPLETED').map((s) => s.scorePct!), students };
}
export const STAGE_SHORT: Record<string, string> = { registered: 'Registered', paid: 'Paid', started: 'Started', completed: 'Completed', released: 'Result released', booked: 'Booked', counselled: 'Counselled', enrolled: 'Enrolled', placed: 'Placed' };
export const stageCount = (f: FunnelData, key: string) => f.stages.find((s) => s.key === key)?.count ?? 0;

// ------------------------------------------------------------------ Time buckets (IST)
export const istDay = (ms: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
export const shortDay = (key: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(new Date(key + 'T00:00:00Z'));
export const monthKey = (iso: string) => istDay(Date.parse(iso)).slice(0, 7);
export const monthLabel = (key: string) => new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(key + '-01T00:00:00Z'));

/** Daily buckets for ranges up to 30 days, weekly up to 26 weeks, monthly beyond that. */
export function timeBuckets(start: number, now: number) {
  const span = now - start;
  const mode: 'day' | 'week' | 'month' = span <= 31 * DAY ? 'day' : span <= 182 * DAY ? 'week' : 'month';
  const keyOf = (iso: string) => {
    const t = Date.parse(iso);
    if (mode === 'day') return istDay(t);
    if (mode === 'month') return istDay(t).slice(0, 7);
    return istDay(now - Math.floor((now - t) / (7 * DAY)) * 7 * DAY);
  };
  const keys: string[] = [];
  if (mode === 'month') {
    const d = new Date(istDay(start) + 'T00:00:00Z'); d.setUTCDate(1);
    const last = istDay(now).slice(0, 7);
    for (let i = 0; i < 60; i++) { const k = d.toISOString().slice(0, 7); keys.push(k); if (k === last) break; d.setUTCMonth(d.getUTCMonth() + 1); }
  } else {
    const step = mode === 'day' ? DAY : 7 * DAY;
    for (let t = now - Math.floor(span / step) * step; t <= now + 1; t += step) keys.push(istDay(t));
  }
  const label = (k: string) => (mode === 'month' ? monthLabel(k).replace(/ 20/, " '") : shortDay(k));
  return { keys: [...new Set(keys)], keyOf, label, mode, unit: mode === 'day' ? 'day' : mode === 'week' ? 'week' : 'month' };
}
/** Start of the charted window: the filter range, or the earliest record when "All time" is chosen. */
export const windowStart = (range: RangeKey, now: number, earliestIso?: string) => (range === 'all' ? Math.min(now - 30 * DAY, earliestIso ? Date.parse(earliestIso) : now) : rangeStart(range, now));

// ------------------------------------------------------------------ Presentation
export function ChartPanel({ title, description, actions, height = 240, children, footer, className }: { title: string; description?: string; actions?: React.ReactNode; height?: number; children: React.ReactNode; footer?: React.ReactNode; className?: string }) {
  return (
    <section className={cn('panel flex flex-col', className)}>
      <div className="panel-head"><div className="min-w-0"><h3 className="panel-title">{title}</h3>{description && <p className="mt-0.5 text-[12.5px] text-ink-500">{description}</p>}</div>{actions}</div>
      <div className="min-h-0 flex-1 px-2 pb-2 pt-4" style={{ minHeight: height }}><div className="h-full" style={{ minHeight: height - 24 }}>{children}</div></div>
      {footer && <div className="border-t border-line">{footer}</div>}
    </section>
  );
}
export function Legend({ items }: { items: { label: string; color: string; line?: boolean }[] }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1">{items.map((i) => <span key={i.label} className="flex items-center gap-1.5 text-[12px] text-ink-500"><span className={cn(i.line ? 'h-0.5 w-3' : 'h-2 w-2 rounded-sm')} style={{ background: i.color }} aria-hidden />{i.label}</span>)}</div>;
}
export function NoData({ children = 'No records match the current filters.' }: { children?: React.ReactNode }) {
  return <div className="flex h-full items-center justify-center px-4 text-center text-[13px] text-ink-400">{children}</div>;
}

export interface MiniCol<T> { key: string; header: string; cell: (row: T, i: number) => React.ReactNode; align?: 'right'; className?: string }
/** Static table for aggregated figures (no paging or search). Operational lists use DataTable. */
export function MiniTable<T>({ cols, rows, rowKey, foot, empty = 'No records match the current filters.', className, highlight }: { cols: MiniCol<T>[]; rows: T[]; rowKey: (r: T, i: number) => string; foot?: React.ReactNode[]; empty?: string; className?: string; highlight?: (r: T) => boolean }) {
  return (
    <div className={cn('scroll-thin overflow-x-auto', className)}>
      <table className="w-full border-collapse">
        <thead><tr>{cols.map((c) => <th key={c.key} scope="col" className={cn('th', c.align === 'right' && 'text-right')}>{c.header}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={cols.length} className="td py-8 text-center text-ink-400">{empty}</td></tr>}
          {rows.map((r, i) => (
            <tr key={rowKey(r, i)} className={cn('border-b border-line last:border-b-0', highlight?.(r) && 'bg-brand-50/60')}>
              {cols.map((c) => <td key={c.key} className={cn('td', c.align === 'right' && 'tabular text-right', c.className)}>{c.cell(r, i)}</td>)}
            </tr>
          ))}
        </tbody>
        {foot && rows.length > 0 && <tfoot><tr className="border-t border-line-strong bg-surface">{foot.map((v, i) => <td key={i} className={cn('td font-semibold text-ink-900', cols[i]?.align === 'right' && 'tabular text-right')}>{v}</td>)}</tr></tfoot>}
      </table>
    </div>
  );
}

/** Inline proportion bar for table cells. Yellow is reserved for the row being emphasised. */
export function Bar({ value, max, emphasis, className }: { value: number; max: number; emphasis?: boolean; className?: string }) {
  const w = max > 0 ? Math.max(value > 0 ? 2 : 0, (value / max) * 100) : 0;
  return <span className={cn('block h-2 w-full min-w-[60px] overflow-hidden rounded-sm bg-surface-2', className)} aria-hidden><span className="block h-full rounded-sm" style={{ width: `${w}%`, background: emphasis ? C.brand : C.ink }} /></span>;
}

/** Counts rows by a key (or several keys per row), sorted by count. */
export function countBy<T>(rows: T[], keyOf: (r: T) => string | string[] | undefined): { key: string; count: number; rows: T[] }[] {
  const m = new Map<string, T[]>();
  rows.forEach((r) => { const k = keyOf(r); (Array.isArray(k) ? k : [k ?? 'Not stated']).forEach((x) => { const key = x || 'Not stated'; if (!m.has(key)) m.set(key, []); m.get(key)!.push(r); }); });
  return [...m.entries()].map(([key, rs]) => ({ key, count: rs.length, rows: rs })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

export function DistributionTable<T>({ title, description, rows, total, unit = 'Candidates', extra, limit }: { title: string; description?: string; rows: { key: string; count: number; rows: T[] }[]; total: number; unit?: string; extra?: MiniCol<{ key: string; count: number; rows: T[] }>[]; limit?: number }) {
  const [all, setAll] = React.useState(false);
  const shown = limit && !all ? rows.slice(0, limit) : rows;
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="panel overflow-hidden">
      <div className="panel-head"><div><h3 className="panel-title">{title}</h3>{description && <p className="mt-0.5 text-[12.5px] text-ink-500">{description}</p>}</div></div>
      <MiniTable rows={shown} rowKey={(r) => r.key} cols={[
        { key: 'k', header: title.replace(/^By /, '').replace(/^\w/, (c) => c.toUpperCase()), cell: (r) => <span className="text-ink-900">{r.key}</span> },
        { key: 'n', header: unit, align: 'right', cell: (r) => r.count },
        { key: 'p', header: 'Share', align: 'right', cell: (r) => pctOf(r.count, total) },
        { key: 'b', header: '', cell: (r) => <Bar value={r.count} max={max} />, className: 'w-[28%]' },
        ...(extra ?? []),
      ]} />
      {limit && rows.length > limit && <button type="button" onClick={() => setAll((v) => !v)} className="w-full border-t border-line py-2 text-[12.5px] font-medium text-ink-500 hover:bg-surface hover:text-ink-900">{all ? 'Show fewer' : `Show all ${rows.length}`}</button>}
    </section>
  );
}
