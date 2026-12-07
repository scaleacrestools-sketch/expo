'use client';
// Helpers shared by the admin core pages (dashboard, analytics, students, attempts, results, payments, enrollments).
import * as React from 'react';
import Link from 'next/link';
import type { AssessmentResult, Attempt, DemoDB, ProctoringEvent, Student, Tag } from '@/types';
import { Alert, Badge, Card, CardHeader, Progress, StatusBadge, type Tone } from '@/components/ui';
import { buildRecommendation } from '@/features/reports/recommendation';
import { cn, fmtDateTime, fmtDuration, fmtTime, titleCase } from '@/lib/utils';

export const DAY = 24 * 3600 * 1000;
export const CHART = { ink: '#2D2D2E', brand: '#FBBD0D', grey: '#9CA3AF', light: '#D1D5DB', pale: '#E5E7EB', green: '#16A34A', red: '#DC2626', amber: '#F59E0B' };
export const AXIS = { fontSize: 11, fill: '#6B7280' } as const;
export const TIP = {
  contentStyle: { borderRadius: 10, border: '1px solid #E5E7EB', boxShadow: '0 8px 24px rgba(17,24,39,.08)', fontSize: 12, padding: '8px 10px' },
  labelStyle: { color: '#2D2D2E', fontWeight: 600, marginBottom: 2 }, itemStyle: { padding: 0 }, cursor: { fill: 'rgba(45,45,46,.04)' },
} as const;

export const SOURCE_LABEL: Record<string, string> = { META_ADS: 'Meta Ads', GOOGLE_ADS: 'Google Ads', LINKEDIN_ADS: 'LinkedIn Ads', ORGANIC: 'Organic', REFERRAL: 'Referral' };
export const SOURCE_COLOR: Record<string, string> = { META_ADS: '#2D2D2E', GOOGLE_ADS: '#FBBD0D', LINKEDIN_ADS: '#6B7280', ORGANIC: '#9CA3AF', REFERRAL: '#D1D5DB' };
export const TYPE_LABEL: Record<string, string> = { STUDENT: 'Student', FRESHER: 'Fresher', WORKING_PROFESSIONAL: 'Working professional', CAREER_SWITCHER: 'Career switcher' };
export const SUBJECT_SHORT: Record<string, string> = {
  'Accounting and Finance Fundamentals': 'Accounting', 'Financial Modeling': 'Modeling', 'Equity Research': 'Equity Research',
  'Investment Banking': 'Inv. Banking', 'Valuation': 'Valuation', 'Practical Finance and AI': 'Finance and AI',
};

export type RangeKey = '7' | '30' | '90' | 'all';
export const RANGES: { value: RangeKey; label: string }[] = [{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }, { value: 'all', label: 'All time' }];
export const rangeStart = (r: RangeKey, now: number) => (r === 'all' ? 0 : now - Number(r) * DAY);
export const inRange = (iso: string | undefined, start: number) => !!iso && Date.parse(iso) >= start;

export function RangePicker({ value, onChange }: { value: RangeKey; onChange: (r: RangeKey) => void }) {
  return (
    <div role="group" aria-label="Date range" className="inline-flex rounded-lg border border-line bg-white p-0.5 shadow-sm">
      {RANGES.map((r) => (
        <button key={r.value} type="button" aria-pressed={value === r.value} onClick={() => onChange(r.value)}
          className={cn('rounded-md px-2.5 py-1.5 text-[12.5px] font-medium transition-colors', value === r.value ? 'bg-ink text-white' : 'text-ink-500 hover:text-ink')}>{r.label}</button>
      ))}
    </div>
  );
}

export function ChartCard({ title, description, action, children, className, height = 260 }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string; height?: number }) {
  return (
    <Card className={className}>
      <CardHeader title={title} description={description} action={action} />
      <div className="px-3 pb-4 pt-3" style={{ height }}>{children}</div>
    </Card>
  );
}
export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1">{items.map((i) => <span key={i.label} className="flex items-center gap-1.5 text-[11.5px] text-ink-500"><span className="h-2 w-2 rounded-sm" style={{ background: i.color }} aria-hidden />{i.label}</span>)}</div>;
}
export function NoData({ children = 'No data in this period.' }: { children?: React.ReactNode }) {
  return <div className="flex h-full items-center justify-center text-[13px] text-ink-400">{children}</div>;
}

export const istDay = (ms: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
export const shortDay = (key: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(new Date(key + 'T00:00:00Z'));

/** Day buckets (IST) for short ranges, week buckets for long ones. Returns ordered keys and a function mapping a timestamp to its key. */
export function timeBuckets(start: number, now: number) {
  const span = now - start;
  const weekly = span > 45 * DAY;
  const step = weekly ? 7 * DAY : DAY;
  const keys: string[] = [];
  for (let t = now - Math.floor(span / step) * step; t <= now + 1; t += step) keys.push(istDay(t));
  const keyOf = (iso: string) => {
    const t = Date.parse(iso);
    if (!weekly) return istDay(t);
    const back = Math.floor((now - t) / step);
    return istDay(now - back * step);
  };
  return { keys: [...new Set(keys)], keyOf, weekly };
}

export const counsellorName = (db: DemoDB, id?: string) => db.counsellors.find((c) => c.id === id)?.name;
export const tagMeta = (db: DemoDB, key: string): Tag => db.tags.find((t) => t.key === key) ?? { key, label: titleCase(key).toUpperCase(), group: 'Custom', color: 'neutral', system: false };
const TONES: Tone[] = ['neutral', 'green', 'amber', 'red', 'blue', 'purple', 'indigo', 'slate', 'brand'];
export const toneOf = (color: string): Tone => (TONES.includes(color as Tone) ? (color as Tone) : 'neutral');

export function TagChips({ db, tags, max = 3 }: { db: DemoDB; tags: string[]; max?: number }) {
  if (!tags.length) return <span className="text-ink-300">—</span>;
  const shown = tags.slice(0, max);
  return (
    <span className="flex flex-wrap items-center gap-1">
      {shown.map((t) => { const m = tagMeta(db, t); return <Badge key={t} tone={toneOf(m.color)}>{m.label}</Badge>; })}
      {tags.length > max && <span className="text-[11px] font-medium text-ink-400" title={tags.slice(max).map((t) => tagMeta(db, t).label).join(', ')}>+{tags.length - max}</span>}
    </span>
  );
}

export function StudentLink({ student, sub }: { student?: Student; sub?: React.ReactNode }) {
  if (!student) return <span className="text-ink-400">Unknown candidate</span>;
  return (
    <span className="block min-w-0">
      <Link href={`/admin/candidates/${student.id}`} onClick={(e) => e.stopPropagation()} className="block truncate font-medium text-ink-900 hover:underline">{student.name}</Link>
      <span className="tabular block truncate text-[11.5px] text-ink-400">{sub ?? student.id}</span>
    </span>
  );
}

export function ScorePill({ pct }: { pct?: number }) {
  if (pct == null) return <span className="text-ink-300">—</span>;
  const tone = pct >= 80 ? 'text-success' : pct >= 60 ? 'text-ink-900' : 'text-amber-700';
  return <span className={cn('tabular font-semibold', tone)}>{pct.toFixed(1)}%</span>;
}

export const reportReleased = (s: Student) => s.assessmentStatus === 'COMPLETED' && (s.securityStatus === 'CLEAR' || s.securityStatus === 'REVIEW_COMPLETED');

const SEV_TONE: Record<string, Tone> = { INFO: 'slate', LOW: 'blue', MEDIUM: 'amber', HIGH: 'red', CRITICAL: 'red' };
export function EventList({ events, empty = 'No security events were recorded.' }: { events: ProctoringEvent[]; empty?: string }) {
  if (!events.length) return <p className="text-[13px] text-ink-500">{empty}</p>;
  return (
    <ul className="divide-y divide-line rounded-lg border border-line">
      {[...events].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).map((e) => (
        <li key={e.id} className="flex flex-wrap items-start gap-x-3 gap-y-1 px-3 py-2.5 text-[13px]">
          <span className="tabular w-[92px] shrink-0 text-ink-400">{fmtTime(e.at)}</span>
          <span className="min-w-0 flex-1"><span className="font-medium text-ink-900">{titleCase(e.type)}</span>{e.detail && <span className="block text-ink-500">{e.detail}</span>}</span>
          <span className="flex shrink-0 items-center gap-1.5">
            {e.source === 'AI_SAMPLE' && <Badge tone="purple">Sample AI signal</Badge>}
            {e.source === 'SYSTEM' && <Badge tone="slate">System</Badge>}
            <Badge tone={SEV_TONE[e.severity] ?? 'neutral'}>{titleCase(e.severity)}</Badge>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function BucketBars({ items, short }: { items: { key: string; pct: number; correct: number; total: number }[]; short?: boolean }) {
  return (
    <div className="space-y-2.5">
      {items.map((b) => (
        <div key={b.key}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]"><span className="truncate text-ink-700">{short ? titleCase(b.key) : b.key}</span><span className="tabular shrink-0 text-ink-500"><span className="font-semibold text-ink-900">{b.pct.toFixed(0)}%</span> · {b.correct}/{b.total}</span></div>
          <Progress value={b.pct} tone={b.pct >= 75 ? 'green' : b.pct >= 60 ? 'brand' : 'red'} label={`${b.key} score`} />
        </div>
      ))}
    </div>
  );
}

export function OutcomesTable({ result }: { result: AssessmentResult }) {
  return (
    <div className="scroll-thin max-h-80 overflow-auto rounded-lg border border-line">
      <table className="w-full text-left text-[12.5px]">
        <thead className="sticky top-0 bg-surface text-[11px] uppercase tracking-wide text-ink-500"><tr><th className="px-3 py-2 font-semibold">#</th><th className="px-3 py-2 font-semibold">Question ID</th><th className="px-3 py-2 font-semibold">Subject and topic</th><th className="px-3 py-2 font-semibold">Difficulty</th><th className="px-3 py-2 font-semibold">Outcome</th><th className="px-3 py-2 text-right font-semibold">Marks</th></tr></thead>
        <tbody className="divide-y divide-line">
          {result.outcomes.map((o) => (
            <tr key={o.n}>
              <td className="tabular px-3 py-1.5 text-ink-400">{o.n}</td>
              <td className="tabular px-3 py-1.5 text-ink-700">{o.qid}<span className="text-ink-300"> v{o.version}</span></td>
              <td className="px-3 py-1.5"><span className="text-ink-900">{SUBJECT_SHORT[o.subject] ?? o.subject}</span><span className="block text-ink-400">{o.topic}</span></td>
              <td className="px-3 py-1.5 text-ink-500">{titleCase(o.difficulty)}</td>
              <td className="px-3 py-1.5"><Badge tone={o.outcome === 'CORRECT' ? 'green' : o.outcome === 'INCORRECT' ? 'red' : 'slate'}>{titleCase(o.outcome)}</Badge></td>
              <td className="tabular px-3 py-1.5 text-right text-ink-700">{o.awarded}/{o.marks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Admin view of a candidate's result and the evidence-based recommendation. */
export function ReportSummary({ db, student, attempt, compact }: { db: DemoDB; student: Student; attempt: Attempt; compact?: boolean }) {
  const result = attempt.result;
  if (!result) return <p className="text-[13px] text-ink-500">This attempt has not been scored yet.</p>;
  const rec = buildRecommendation(student, result, db.settings);
  const released = reportReleased(student);
  return (
    <div className="space-y-5">
      {!released && <Alert tone="warning" title={student.securityStatus === 'INVALIDATED' ? 'Attempt invalidated after review' : 'Report withheld from the candidate'}>{student.securityStatus === 'INVALIDATED' ? 'The candidate does not see this result. They can appeal the decision from their dashboard.' : 'This attempt is awaiting a manual security review. The score below is visible to staff only and has not been changed by any automated flag.'}</Alert>}
      <div className="grid gap-3 sm:grid-cols-4">
        {[['Score', `${result.scorePct.toFixed(1)}%`], ['Marks', `${result.marksAwarded} / ${result.totalMarks}`], ['Correct / incorrect / skipped', `${result.correct} / ${result.incorrect} / ${result.unanswered}`], ['Time taken', fmtDuration(result.timeTakenSec)]].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-line bg-surface/60 px-3 py-2.5"><p className="text-[11.5px] text-ink-400">{k}</p><p className="tabular mt-0.5 text-[15px] font-semibold text-ink-900">{v}</p></div>
        ))}
      </div>
      <div className="rounded-lg border border-line px-3.5 py-3">
        <p className="text-[11.5px] uppercase tracking-wide text-ink-400">Provisional screening category</p>
        <p className="mt-0.5 text-[15px] font-semibold text-ink-900">{rec.readinessLabel}</p>
        <p className="mt-1 text-[13px] text-ink-500">{rec.readinessDescription}</p>
      </div>
      <div className={cn('grid gap-5', !compact && 'lg:grid-cols-2')}>
        <div><p className="mb-2 text-[13px] font-semibold text-ink-900">Subject-wise performance</p><BucketBars items={result.bySubject} /></div>
        <div><p className="mb-2 text-[13px] font-semibold text-ink-900">Difficulty-wise performance</p><BucketBars items={result.byDifficulty} short />
          <p className="mb-1.5 mt-4 text-[13px] font-semibold text-ink-900">Recommended path</p>
          <p className="text-[13px] text-ink-700">{rec.recommendedPath}</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[12.5px] text-ink-500">{rec.pathRationale.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><p className="mb-1.5 text-[13px] font-semibold text-ink-900">Strengths</p>{rec.strengths.length ? <ul className="space-y-1 text-[13px] text-ink-700">{rec.strengths.map((s) => <li key={s.subject} className="flex justify-between gap-3"><span>{s.subject}</span><span className="tabular text-ink-400">{s.pct.toFixed(0)}%</span></li>)}</ul> : <p className="text-[13px] text-ink-500">No subject reached the strength threshold in this attempt.</p>}</div>
        <div><p className="mb-1.5 text-[13px] font-semibold text-ink-900">Improvement areas</p>{rec.improvements.length ? <ul className="space-y-1.5 text-[13px] text-ink-700">{rec.improvements.map((s) => <li key={s.subject}><span className="flex justify-between gap-3"><span>{s.subject} <Badge tone={s.priority === 'High' ? 'red' : 'amber'}>{s.priority}</Badge></span><span className="tabular text-ink-400">{s.pct.toFixed(0)}%</span></span><span className="block text-[12px] text-ink-400">{s.note}</span></li>)}</ul> : <p className="text-[13px] text-ink-500">No improvement areas were identified.</p>}</div>
      </div>
      <p className="text-[12px] leading-relaxed text-ink-400">{rec.disclaimer} Submitted {fmtDateTime(result.submittedAt)}{result.autoSubmitted ? ' (auto-submitted when time ran out)' : ''}. {attempt.sample ? 'Sample result generated for demonstration' : 'Scored on the server'}; training is {rec.trainingRecommended ? 'suggested as an option based on the measured gaps above' : 'not suggested by this result'}.</p>
    </div>
  );
}

export function AttemptStatus({ attempt }: { attempt: Attempt }) { return <StatusBadge status={attempt.status} />; }
