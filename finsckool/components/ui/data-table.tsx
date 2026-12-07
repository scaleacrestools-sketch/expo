'use client';
import * as React from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Download, Search, X } from 'lucide-react';
import { cn, downloadFile, toCsv } from '@/lib/utils';
import { Button, Checkbox, EmptyState } from './index';

export interface Column<T> {
  key: string; header: string; cell: (row: T) => React.ReactNode;
  sort?: (row: T) => string | number; csv?: (row: T) => string | number | undefined;
  className?: string; align?: 'left' | 'right';
}
export interface Filter<T> { key: string; label: string; options: { value: string; label: string }[]; get: (row: T) => string | string[] | undefined }

interface Props<T> {
  rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string;
  search?: (row: T) => string; searchPlaceholder?: string;
  filters?: Filter<T>[]; pageSize?: number;
  selectable?: boolean; bulkActions?: (ids: string[], clear: () => void) => React.ReactNode;
  exportName?: string; onRowClick?: (row: T) => void;
  emptyTitle?: string; emptyDescription?: string; toolbar?: React.ReactNode;
  initialSort?: { key: string; dir: 'asc' | 'desc' }; dense?: boolean;
}

export function DataTable<T>({ rows, columns, rowKey, search, searchPlaceholder = 'Search…', filters = [], pageSize = 10, selectable, bulkActions, exportName, onRowClick, emptyTitle = 'No records found', emptyDescription = 'Try changing the search or filters.', toolbar, initialSort, dense }: Props<T>) {
  const [q, setQ] = React.useState('');
  const [active, setActive] = React.useState<Record<string, string>>({});
  const [sort, setSort] = React.useState<{ key: string; dir: 'asc' | 'desc' } | null>(initialSort ?? null);
  const [page, setPage] = React.useState(0);
  const [size, setSize] = React.useState(pageSize);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());

  const filtered = React.useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = rows.filter((r) => {
      if (needle && search && !search(r).toLowerCase().includes(needle)) return false;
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
  }, [rows, q, active, sort, columns, filters, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * size, current * size + size);
  React.useEffect(() => setPage(0), [q, active, size]);

  const allOnPage = visible.length > 0 && visible.every((r) => selected.has(rowKey(r)));
  const toggleAll = () => setSelected((s) => { const n = new Set(s); visible.forEach((r) => (allOnPage ? n.delete(rowKey(r)) : n.add(rowKey(r)))); return n; });
  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const hasFilters = !!q || Object.values(active).some(Boolean);

  const exportCsv = () => {
    const data = filtered.map((r) => Object.fromEntries(columns.filter((c) => c.csv || c.sort).map((c) => [c.header, (c.csv ?? c.sort)!(r) ?? ''])));
    downloadFile(`${exportName}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(data));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        {search && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} aria-label="Search" className="field h-9 pl-8" />
          </div>
        )}
        {filters.map((f) => (
          <select key={f.key} aria-label={`Filter by ${f.label}`} value={active[f.key] ?? ''} onChange={(e) => setActive((a) => ({ ...a, [f.key]: e.target.value }))}
            className={cn('field h-9 w-auto max-w-[180px] py-0 pr-7 text-[13px]', active[f.key] && 'border-ink bg-brand-50')}>
            <option value="">{f.label}: All</option>
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
        {hasFilters && <Button variant="ghost" size="sm" onClick={() => { setQ(''); setActive({}); }}><X className="h-3.5 w-3.5" />Clear</Button>}
        <div className="ml-auto flex items-center gap-2">
          {toolbar}
          {exportName && <Button variant="outline" size="sm" onClick={exportCsv} disabled={!filtered.length}><Download className="h-3.5 w-3.5" />Export CSV</Button>}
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
          <thead className="bg-surface/70">
            <tr>
              {selectable && <th className="th w-9"><Checkbox aria-label="Select all rows on this page" checked={allOnPage} onChange={toggleAll} /></th>}
              {columns.map((c) => (
                <th key={c.key} className={cn('th', c.align === 'right' && 'text-right')} aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {c.sort ? (
                    <button className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-ink" onClick={() => setSort((s) => (s?.key === c.key ? (s.dir === 'asc' ? { key: c.key, dir: 'desc' } : null) : { key: c.key, dir: 'asc' }))}>
                      {c.header}{sort?.key === c.key ? (sort.dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : <ChevronsUpDown className="h-3 w-3 opacity-40" />}
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((r) => { const id = rowKey(r); return (
              <tr key={id} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cn('transition-colors hover:bg-surface/60', onRowClick && 'cursor-pointer', selected.has(id) && 'bg-brand-50/60')}>
                {selectable && <td className="td w-9" onClick={(e) => e.stopPropagation()}><Checkbox aria-label="Select row" checked={selected.has(id)} onChange={() => toggle(id)} /></td>}
                {columns.map((c) => <td key={c.key} className={cn('td', dense && 'py-1.5', c.align === 'right' && 'text-right tabular', c.className)}>{c.cell(r)}</td>)}
              </tr>
            ); })}
          </tbody>
        </table>
        {!visible.length && <EmptyState title={emptyTitle} description={hasFilters ? emptyDescription : undefined} action={hasFilters ? <Button variant="outline" size="sm" onClick={() => { setQ(''); setActive({}); }}>Clear filters</Button> : undefined} />}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-[13px] text-ink-500">
        <span className="tabular">{filtered.length ? `${current * size + 1}–${Math.min(filtered.length, (current + 1) * size)} of ${filtered.length}` : '0 results'}{filtered.length !== rows.length && ` (filtered from ${rows.length})`}</span>
        <div className="flex items-center gap-2">
          <select aria-label="Rows per page" value={size} onChange={(e) => setSize(Number(e.target.value))} className="field h-8 w-auto py-0 pr-7 text-[13px]">{[10, 25, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}</select>
          <Button variant="outline" size="sm" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="tabular">Page {current + 1} of {pages}</span>
          <Button variant="outline" size="sm" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  );
}
