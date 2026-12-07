'use client';
import * as React from 'react';
import { MoreHorizontal } from 'lucide-react';
import type { PermAction, PermModule } from '@/types';
import { useToast } from '@/components/ui';
import { authorize, useActor } from '@/hooks/use-session';
import { recordDenied } from '@/services/mock/actions-org';
import { ACTION_LABEL, MODULE_LABEL } from '@/config/permissions';
import { cn } from '@/lib/utils';

/**
 * Runs a privileged change only after the server confirms the signed-in role holds the permission.
 * The decision comes from the signed session cookie (POST /api/admin/authorize), not from this page.
 */
export function useGuarded() {
  const toast = useToast();
  const actor = useActor();
  const [busy, setBusy] = React.useState(false);
  const run = React.useCallback(async (module: PermModule, action: PermAction, fn: () => void | boolean | Promise<void | boolean>): Promise<boolean> => {
    setBusy(true);
    try {
      const a = await authorize(module, action);
      if (!a.ok) {
        recordDenied(actor, `${ACTION_LABEL[action]} ${MODULE_LABEL[module].toLowerCase()} refused by the server`);
        toast({ tone: 'error', title: 'Not permitted', description: a.message || 'Your role does not allow this change.' });
        return false;
      }
      return (await fn()) !== false;
    } finally { setBusy(false); }
  }, [toast, actor]);
  return { run, busy };
}

/** Settings layout: one bordered group, each row a label column and a control column. */
export function SettingsGroup({ title, description, actions, footer, children, className }: { title: string; description?: React.ReactNode; actions?: React.ReactNode; footer?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('panel', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-3.5">
        <div className="min-w-0"><h2 className="text-[15px] font-semibold text-ink-900">{title}</h2>{description && <p className="mt-0.5 max-w-2xl text-[13px] text-ink-500">{description}</p>}</div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="divide-y divide-line">{children}</div>
      {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface px-5 py-3">{footer}</div>}
    </section>
  );
}
export function SettingRow({ label, hint, children, htmlFor, align = 'start' }: { label: string; hint?: React.ReactNode; children: React.ReactNode; htmlFor?: string; align?: 'start' | 'center' }) {
  return (
    <div className={cn('grid gap-x-8 gap-y-2 px-5 py-4 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)]', align === 'center' && 'md:items-center')}>
      <div className="min-w-0">
        <label htmlFor={htmlFor} className="block text-[13.5px] font-medium text-ink-900">{label}</label>
        {hint && <p className="mt-0.5 text-[12.5px] leading-5 text-ink-500">{hint}</p>}
      </div>
      <div className="min-w-0 md:max-w-xl">{children}</div>
    </div>
  );
}
/** Plain read-only table used inside panels where the full DataTable toolbar is not needed. */
export function SimpleTable({ head, rows, empty = 'Nothing to show.', className }: { head: (string | { label: string; align?: 'right'; className?: string })[]; rows: React.ReactNode[][]; empty?: string; className?: string }) {
  return (
    <div className={cn('scroll-thin overflow-x-auto', className)}>
      <table className="w-full border-collapse">
        <thead><tr>{head.map((h, i) => { const o = typeof h === 'string' ? { label: h } : h; return <th key={i} className={cn('th border-b border-line px-4 py-2 text-left', o.align === 'right' && 'text-right', o.className)}>{o.label}</th>; })}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={head.length} className="px-4 py-8 text-center text-[13px] text-ink-500">{empty}</td></tr>}
          {rows.map((r, i) => <tr key={i} className="border-b border-line last:border-0">{r.map((c, j) => { const h = head[j]; return <td key={j} className={cn('td px-4 py-2.5 align-top', typeof h !== 'string' && h?.align === 'right' && 'text-right tabular')}>{c}</td>; })}</tr>)}
        </tbody>
      </table>
    </div>
  );
}
export const delayLabel = (min: number) => (min === 0 ? 'Immediately' : min < 60 ? `${min} min` : min % 1440 === 0 ? `${min / 1440} day${min === 1440 ? '' : 's'}` : min % 60 === 0 ? `${min / 60} hr` : `${Math.floor(min / 60)} hr ${min % 60} min`);

const DOT = { green: 'bg-success', amber: 'bg-warning', red: 'bg-danger', grey: 'bg-ink-300', blue: 'bg-info' } as const;
/** Status as a small dot and plain text. */
export function Dot({ tone = 'grey', children, className }: { tone?: keyof typeof DOT; children: React.ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-ink-700', className)}><span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT[tone])} aria-hidden />{children}</span>;
}

export function RowMenu({ items, testid }: { items: { label: string; onClick: () => void; danger?: boolean }[]; testid?: string }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div ref={ref} className="relative inline-block text-left">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label="Row actions" onClick={() => setOpen((o) => !o)} className="inline-flex h-7 w-7 items-center justify-center rounded text-ink-500 hover:bg-surface-2 hover:text-ink-900" data-testid={testid}><MoreHorizontal className="h-4 w-4" /></button>
      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-1 w-44 rounded-md border border-line bg-white py-1 shadow-pop">
          {items.map((it) => <button key={it.label} type="button" role="menuitem" onClick={() => { setOpen(false); it.onClick(); }} className={cn('block w-full px-3 py-1.5 text-left text-[13px] hover:bg-surface', it.danger ? 'text-danger' : 'text-ink-700')}>{it.label}</button>)}
        </div>
      )}
    </div>
  );
}
