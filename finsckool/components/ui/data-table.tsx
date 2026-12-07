'use client';
import * as React from 'react';
import { ArrowDown, ArrowUp, Bookmark, ChevronLeft, ChevronRight, ChevronsUpDown, Columns3, Download, Search, X } from 'lucide-react';
import { cn, downloadFile, toCsv } from '@/lib/utils';
import { Button, Checkbox, EmptyState } from './index';

export interface Column<T> {
  key: string; header: string; cell: (row: T) => React.ReactNode;
  sort?: (row: T) => string | number; csv?: (row: T) => string | number | undefined;
  className?: string; align?: 'left' | 'right';
  /** Hidden until the user turns it on from the Columns menu. */
  defaultHidden?: boolean;
  /** Cannot be hidden (identity columns, actions). */
  locked?: boolean;
}
export interface Filter<T> { key: string; label: string; options: { value: string; label: string }[]; get: (row: T) => string | string[] | undefined }
/** A named preset of filters. Built-in views are passed in; users can save their own when storageKey is set. */
export interface TableView { id: string; label: string; filters?: Record<string, string>; q?: string; range?: string }

interface Props<T> {
  rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string;
  search?: (row: T) => string; searchPlaceholder?: string;
  filters?: Filter<T>[]; pageSize?: number;
  selectable?: boolean; bulkActions?: (ids: string[], clear: () => void) => React.ReactNode;
  exportName?: string; onRowClick?: (row: T) => void;
  emptyTitle?: string; emptyDescription?: string; toolbar?: React.ReactNode;
  initialSort?: { key: string; dir: 'asc' | 'desc' }; dense?: boolean;
  /** Enables the date range filter. Return an ISO date for the row. */
  dateOf?: (row: T) => string | undefined; dateLabel?: string;
  /** Built-in views shown as tabs above the toolbar. */
  views?: TableView[]; initialView?: string; onViewChange?: (id: string) => void;
  /** Enables column visibility and user-saved views, remembered in this browser under the key. */
  storageKey?: string;
}

const RANGES: [string, string, number][] = [['', 'Any date', 0], ['1', 'Last 24 hours', 1], ['7', 'Last 7 days', 7], ['30', 'Last 30 days', 30], ['90', 'Last 90 days', 90]];
const load = <V,>(k: string | undefined, fallback: V): V => { if (!k || typeof window === 'undefined') return fallback; try { const r = localStorage.getItem(k); return r ? (JSON.parse(r) as V) : fallback; } catch { return fallback; } };
const save = (k: string | undefined, v: unknown) => { if (k && typeof window !== 'undefined') try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

function Popover({ label, icon: Icon, children, testid }: { label: string; icon: React.ComponentType<{ className?: string }>; children: (close: () => void) => React.ReactNode; testid?: string }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', key); };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <Button variant="outline" size="sm" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-testid={testid}><Icon className="h-3.5 w-3.5" />{label}</Button>
      {open && <div className="absolute right-0 top-full z-30 mt-1 w-60 animate-fade-in rounded-md border border-line bg-white p-1.5 shadow-pop">{children(() => setOpen(false))}</div>}
    </div>
  );
}

export function DataTable<T>({ rows, columns, rowKey, search, searchPlaceholder = 'Search', filters = [], pageSize = 25, selectable, bulkActions, exportName, onRowClick, emptyTitle = 'No records found', emptyDescription = 'Try changing the search or filters.', toolbar, initialSort, dense, dateOf, dateLabel = 'Date', views, initialView, onViewChange, storageKey }: Props<T>) {
  const start = views?.find((v) => v.id === initialView) ?? views?.[0];
  const [q, setQ] = React.useState(start?.q ?? '');
  const [active, setActive] = React.useState<Record<string, string>>(start?.filters ?? {});
  const [range, setRange] = React.useState(start?.range ?? '');
  const [viewId, setViewId] = React.useState(start?.id ?? '');
  const [sort, setSort] = React.useState<{ key: string; dir: 'asc' | 'desc' } | null>(initialSort ?? null);
  const [page, setPage] = React.useState(0);
  const [size, setSize] = React.useState(pageSize);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [hidden, setHidden] = React.useState<string[]>(() => columns.filter((c) => c.defaultHidden).map((c) => c.key));
  const [custom, setCustom] = React.useState<TableView[]>([]);
  const [newView, setNewView] = React.useState('');
  // Stored preferences are read after mount so server and client markup match.
  React.useEffect(() => { if (!storageKey) return; setHidden(load(`${storageKey}:cols`, columns.filter((c) => c.defaultHidden).map((c) => c.key))); setCustom(load(`${storageKey}:views`, [])); }, [storageKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const applyView = (v: TableView) => { setViewId(v.id); setQ(v.q ?? ''); setActive(v.filters ?? {}); setRange(v.range ?? ''); onViewChange?.(v.id); };
  // Follow an externally changed view (for example a sidebar link that changes ?view=).
  React.useEffect(() => { const v = views?.find((x) => x.id === initialView); if (v && v.id !== viewId) applyView(v); }, [initialView]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = columns.filter((c) => c.locked || !hidden.includes(c.key));
  const filtered = React.useMemo(() => {
    const needle = q.trim().toLowerCase();
    const since = range && dateOf ? Date.now() - Number(range) * 86_400_000 : 0;
    let out = rows.filter((r) => {
      if (needle && search && !search(r).toLowerCase().includes(needle)) return false;
      if (since) { const d = dateOf!(r); if (!d || Date.parse(d) < since) return false; }
      for (const f of filters) {
        const want = active[f.key]; if (!want) continue;
        const v = f.get(r);
        if (Array.isArray(v) ? !v.includes(want) : v !== want) return false;
      }
      return true;
    });
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col?.sort) {
        const s = col.sort;
        out = [...out].sort((a, b) => { const x = s(a), y = s(b); const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y)); return sort.dir === 'asc' ? cmp : -cmp; });
      }
    }
    return out;
  }, [rows, q, active, range, sort, columns, filters, search, dateOf]);

  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * size, current * size + size);
  React.useEffect(() => setPage(0), [q, active, range, size]);

  const allOnPage = visible.length > 0 && visible.every((r) => selected.has(rowKey(r)));
  const toggleAll = () => setSelected((s) => { const n = new Set(s); visible.forEach((r) => (allOnPage ? n.delete(rowKey(r)) : n.add(rowKey(r)))); return n; });
  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const hasFilters = !!q || !!range || Object.values(active).some(Boolean);
  const clear = () => { setQ(''); setActive({}); setRange(''); setViewId(views?.[0]?.id ?? ''); if (views?.[0]) onViewChange?.(views[0].id); };

  const exportCsv = () => {
    const data = filtered.map((r) => Object.fromEntries(shown.filter((c) => c.csv || c.sort).map((c) => [c.header, (c.csv ?? c.sort)!(r) ?? ''])));
    downloadFile(`${exportName}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(data));
  };
  const toggleCol = (key: string) => setHidden((h) => { const n = h.includes(key) ? h.filter((k) => k !== key) : [...h, key]; save(storageKey && `${storageKey}:cols`, n); return n; });
  const saveView = () => { const label = newView.trim(); if (!label) return; const v: TableView = { id: `u_${Date.now()}`, label, filters: active, q, range }; const n = [...custom, v]; setCustom(n); save(storageKey && `${storageKey}:views`, n); setNewView(''); setViewId(v.id); };
  const removeView = (id: string) => { const n = custom.filter((v) => v.id !== id); setCustom(n); save(storageKey && `${storageKey}:views`, n); if (viewId === id) clear(); };
  const allViews = [...(views ?? []), ...custom];
  const selectCls = 'field field-sm w-auto max-w-[190px] pr-7';

  return (
    <div>
      {allViews.length > 0 && (
        <div className="scroll-thin flex items-center gap-4 overflow-x-auto border-b border-line px-4" role="tablist" aria-label="Views">
          {allViews.map((v) => (
            <button key={v.id} role="tab" aria-selected={viewId === v.id} onClick={() => applyView(v)} data-testid={`view-${v.id}`}
              className={cn('-mb-px shrink-0 border-b-2 py-2.5 text-[13px] transition-colors', viewId === v.id ? 'border-ink-900 font-medium text-ink-900' : 'border-transparent text-ink-500 hover:text-ink-900')}>{v.label}</button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        {search && (
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} aria-label="Search" className="field field-sm pl-8" />
          </div>
        )}
        {filters.map((f) => (
          <select key={f.key} aria-label={`Filter by ${f.label}`} value={active[f.key] ?? ''} onChange={(e) => setActive((a) => ({ ...a, [f.key]: e.target.value }))}
            className={cn(selectCls, active[f.key] && 'border-ink-900')}>
            <option value="">{f.label}</option>
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
        {dateOf && (
          <select aria-label={`Filter by ${dateLabel}`} value={range} onChange={(e) => setRange(e.target.value)} className={cn(selectCls, range && 'border-ink-900')}>
            {RANGES.map(([v, l]) => <option key={v} value={v}>{v ? l : dateLabel}</option>)}
          </select>
        )}
        {hasFilters && <Button variant="ghost" size="sm" onClick={clear}><X className="h-3.5 w-3.5" />Clear</Button>}
        <div className="ml-auto flex items-center gap-2">
          {toolbar}
          {storageKey && (
            <Popover label="Views" icon={Bookmark} testid="saved-views">{() => (
              <div>
                <p className="label px-2 pb-1 pt-1">Save current filters as a view</p>
                <div className="flex gap-1.5 px-1 pb-1.5"><input value={newView} onChange={(e) => setNewView(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveView()} placeholder="View name" aria-label="View name" className="field field-sm" data-testid="view-name" /><Button size="sm" variant="dark" onClick={saveView} disabled={!newView.trim()} data-testid="view-save">Save</Button></div>
                {custom.length > 0 && <ul className="border-t border-line pt-1">{custom.map((v) => (
                  <li key={v.id} className="flex items-center justify-between rounded px-2 py-1 text-[13px] hover:bg-surface"><button className="min-w-0 flex-1 truncate text-left" onClick={() => applyView(v)}>{v.label}</button><button aria-label={`Delete view ${v.label}`} onClick={() => removeView(v.id)} className="text-ink-400 hover:text-danger"><X className="h-3.5 w-3.5" /></button></li>
                ))}</ul>}
              </div>
            )}</Popover>
          )}
          {storageKey && (
            <Popover label="Columns" icon={Columns3} testid="column-menu">{() => (
              <ul className="max-h-72 overflow-y-auto">{columns.filter((c) => !c.locked && c.header).map((c) => (
                <li key={c.key}><label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[13px] hover:bg-surface"><Checkbox checked={!hidden.includes(c.key)} onChange={() => toggleCol(c.key)} />{c.header}</label></li>
              ))}</ul>
            )}</Popover>
          )}
          {exportName && <Button variant="outline" size="sm" onClick={exportCsv} disabled={!filtered.length} data-testid="export-csv"><Download className="h-3.5 w-3.5" />Export</Button>}
        </div>
      </div>

      {selectable && selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-brand-50 px-4 py-2 text-[13px]">
          <span className="font-medium text-ink-900">{selected.size} selected</span>
          {bulkActions?.([...selected], () => setSelected(new Set()))}
          <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear selection</Button>
        </div>
      )}

      <div className="scroll-thin overflow-x-auto">
        <table className="w-full min-w-max border-collapse">
          <thead>
            <tr>
              {selectable && <th className="th w-9"><Checkbox aria-label="Select all rows on this page" checked={allOnPage} onChange={toggleAll} /></th>}
              {shown.map((c) => (
                <th key={c.key} className={cn('th', c.align === 'right' && 'text-right')} aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {c.sort ? (
                    <button className="inline-flex items-center gap-1 hover:text-ink-900" onClick={() => setSort((s) => (s?.key === c.key ? (s.dir === 'asc' ? { key: c.key, dir: 'desc' } : null) : { key: c.key, dir: 'asc' }))}>
                      {c.header}{sort?.key === c.key ? (sort.dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : <ChevronsUpDown className="h-3 w-3 opacity-40" />}
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((r) => { const id = rowKey(r); return (
              <tr key={id} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cn('transition-colors hover:bg-surface', onRowClick && 'cursor-pointer', selected.has(id) && 'bg-brand-50/70')}>
                {selectable && <td className="td w-9" onClick={(e) => e.stopPropagation()}><Checkbox aria-label="Select row" checked={selected.has(id)} onChange={() => toggle(id)} /></td>}
                {shown.map((c) => <td key={c.key} className={cn('td', dense && 'py-1.5', c.align === 'right' && 'text-right tabular', c.className)}>{c.cell(r)}</td>)}
              </tr>
            ); })}
          </tbody>
        </table>
        {!visible.length && <EmptyState title={emptyTitle} description={hasFilters ? emptyDescription : undefined} action={hasFilters ? <Button variant="outline" size="sm" onClick={clear}>Clear filters</Button> : undefined} />}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2 text-[12.5px] text-ink-500">
        <span className="tabular">{filtered.length ? `${current * size + 1}–${Math.min(filtered.length, (current + 1) * size)} of ${filtered.length}` : '0 results'}{filtered.length !== rows.length && ` (filtered from ${rows.length})`}</span>
        <div className="flex items-center gap-1.5">
          <select aria-label="Rows per page" value={size} onChange={(e) => setSize(Number(e.target.value))} className="field h-8 w-auto pr-7 text-[12.5px]">{[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n} per page</option>)}</select>
          <Button variant="outline" size="sm" className="px-1.5" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="tabular px-1">{current + 1} / {pages}</span>
          <Button variant="outline" size="sm" className="px-1.5" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  );
}
