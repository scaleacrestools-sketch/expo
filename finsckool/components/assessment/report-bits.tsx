'use client';
import { cn } from '@/lib/utils';
import type { BucketScore } from '@/types';

export const pctTone = (p: number) => (p >= 75 ? 'bg-success' : p >= 60 ? 'bg-brand' : 'bg-danger');
export function ScoreBars({ rows, labelFor }: { rows: BucketScore[]; labelFor?: (k: string) => string }) {
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm"><span className="font-medium text-ink-900">{labelFor ? labelFor(r.key) : r.key}</span><span className="tabular text-ink-500"><span className="font-semibold text-ink-900">{r.pct}%</span> · {r.correct}/{r.total}</span></div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={r.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.key} score`}><div className={cn('h-full rounded-full', pctTone(r.pct))} style={{ width: `${r.pct}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
