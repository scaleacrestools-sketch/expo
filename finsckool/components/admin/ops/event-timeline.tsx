'use client';
import * as React from 'react';
import type { Attempt, ProctoringEvent } from '@/types';
import { EmptyState } from '@/components/ui';
import { SEVERITY_LABEL, SEVERITY_RANK, SOURCE_LABEL, eventLabel } from '@/components/ops/shared';
import { cn, fmtTime } from '@/lib/utils';

/** Chronological list of security events for one attempt. Events are observations, not findings. */
export function EventTimeline({ events, attempt, emptyTitle = 'No events on this attempt', emptyDescription }: { events: ProctoringEvent[]; attempt?: Attempt; emptyTitle?: string; emptyDescription?: string }) {
  if (!events.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  return (
    <ol className="divide-y divide-line" data-testid="event-timeline">
      {events.map((e) => {
        const min = attempt ? Math.max(0, Math.round((Date.parse(e.at) - Date.parse(attempt.startedAt)) / 60000)) : null;
        const rank = SEVERITY_RANK[e.severity];
        return (
          <li key={e.id} className="grid grid-cols-[76px_1fr_auto] items-start gap-3 px-4 py-2.5">
            <div className="tabular text-[12px] leading-5 text-ink-500">{fmtTime(e.at)}{min != null && <span className="block text-[11px] text-ink-400">min {min}</span>}</div>
            <div className="min-w-0">
              <p className="text-[13px] font-medium leading-5 text-ink-900">{eventLabel(e.type)}</p>
              {e.detail && <p className="text-[12.5px] leading-snug text-ink-500">{e.detail}</p>}
              <p className="mt-0.5 text-[11.5px] text-ink-400">{SOURCE_LABEL[e.source]}</p>
            </div>
            <span className="flex items-center gap-1.5 whitespace-nowrap text-[12px] leading-5 text-ink-700">
              <span className={cn('h-1.5 w-1.5 rounded-full', rank >= 3 ? 'bg-danger' : rank === 2 ? 'bg-warning' : 'bg-ink-300')} aria-hidden />{SEVERITY_LABEL[e.severity]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Small "label: value" rows used inside drawers. */
export function Rows({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-line text-[13px]">
      {items.map(([k, v]) => (
        <div key={k} className="flex items-start justify-between gap-4 py-2"><dt className="shrink-0 text-ink-500">{k}</dt><dd className="min-w-0 text-right font-medium text-ink-900">{v}</dd></div>
      ))}
    </dl>
  );
}
