'use client';
import * as React from 'react';
import { Lock, ScrollText, ShieldCheck, Users } from 'lucide-react';
import { Alert, Badge, Card, Dialog, KeyValue, PageHeader, PageSkeleton, StatCard, Button } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { useDemo } from '@/services/mock/store';
import { fmtDateTime, relTime, titleCase } from '@/lib/utils';
import type { AuditLog } from '@/types';

const RANGES = [{ value: 'all', label: 'All time' }, { value: '1', label: 'Last 24 hours' }, { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }] as const;
const SENSITIVE = /DELETED|INVALIDATED|REFUND|ROLE_CHANGED|DEACTIVATED|EXTENSION|REASSESSMENT|ACCESS_|SETTINGS|REVIEW_DECIDED|USER_/;

export default function AuditLogsPage() {
  const db = useDemo();
  const [range, setRange] = React.useState<(typeof RANGES)[number]['value']>('all');
  const [from, setFrom] = React.useState('');
  const [to, setTo] = React.useState('');
  const [open, setOpen] = React.useState<AuditLog | null>(null);
  const [now] = React.useState(() => Date.now());
  if (!db) return <PageSkeleton />;

  const rows = db.audit.filter((a) => {
    const t = Date.parse(a.at);
    if (range !== 'all' && t < now - Number(range) * 864e5) return false;
    if (from && t < Date.parse(`${from}T00:00:00+05:30`)) return false;
    if (to && t > Date.parse(`${to}T23:59:59+05:30`)) return false;
    return true;
  });
  const uniq = (get: (a: AuditLog) => string) => [...new Set(db.audit.map(get))].sort().map((v) => ({ value: v, label: /^[A-Z_]+$/.test(v) ? titleCase(v) : v }));

  const columns: Column<AuditLog>[] = [
    { key: 'at', header: 'Time (IST)', sort: (a) => a.at, csv: (a) => a.at, cell: (a) => <div><p className="tabular whitespace-nowrap text-ink-900">{fmtDateTime(a.at)}</p><p className="text-xs text-ink-400">{relTime(a.at)}</p></div> },
    { key: 'actor', header: 'Actor', sort: (a) => a.actor, cell: (a) => <div><p className="font-medium text-ink-900">{a.actor}</p><p className="text-xs text-ink-400">{/^[A-Z_]+$/.test(a.role) ? titleCase(a.role) : a.role}</p></div> },
    { key: 'action', header: 'Action', sort: (a) => a.action, cell: (a) => <Badge tone={SENSITIVE.test(a.action) ? 'amber' : 'neutral'}>{titleCase(a.action)}</Badge> },
    { key: 'entity', header: 'Record type', sort: (a) => a.entity, cell: (a) => <code className="rounded bg-surface px-1.5 py-0.5 text-[12px] text-ink-700">{a.entity}</code> },
    { key: 'entityId', header: 'Record ID', csv: (a) => a.entityId, cell: (a) => <span className="tabular text-[13px] text-ink-500">{a.entityId ?? '-'}</span> },
    { key: 'detail', header: 'Detail', csv: (a) => a.detail, cell: (a) => <p className="max-w-[320px] truncate text-[13px] text-ink-500" title={a.detail}>{a.detail ?? '-'}</p> },
  ];

  return (
    <div>
      <PageHeader title="Audit Logs" description="A chronological record of who changed what. Visible to Super Admins only." />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Entries retained" value={db.audit.length} icon={ScrollText} hint="Most recent 600 in this preview" />
        <StatCard label="Last 24 hours" value={db.audit.filter((a) => Date.parse(a.at) > now - 864e5).length} icon={ScrollText} tone="blue" />
        <StatCard label="Distinct actors" value={new Set(db.audit.map((a) => a.actor)).size} icon={Users} />
        <StatCard label="Sensitive actions" value={db.audit.filter((a) => SENSITIVE.test(a.action)).length} icon={ShieldCheck} tone="brand" hint="Access, roles, settings, reviews" />
      </div>
      <Alert tone="info" className="mb-5" title="Entries cannot be edited or deleted from this screen"><span className="inline-flex items-start gap-1.5"><Lock className="mt-0.5 h-4 w-4 shrink-0" />In this preview the log lives in browser storage alongside the other sample data, so resetting demo data clears it. In production the log is an append-only database table: the application role has insert and read permission only, with no update or delete.</span></Alert>
      <Card>
        <DataTable rows={rows} columns={columns} rowKey={(a) => a.id} search={(a) => `${a.actor} ${a.action} ${a.entity} ${a.entityId ?? ''} ${a.detail ?? ''}`} searchPlaceholder="Search actor, action, record or detail"
          filters={[{ key: 'actor', label: 'Actor', options: uniq((a) => a.actor), get: (a) => a.actor }, { key: 'action', label: 'Action', options: uniq((a) => a.action), get: (a) => a.action }, { key: 'entity', label: 'Record type', options: uniq((a) => a.entity), get: (a) => a.entity }]}
          toolbar={<div className="flex flex-wrap items-center gap-2">
            <select aria-label="Date range" value={range} onChange={(e) => setRange(e.target.value as typeof range)} className="field h-9 w-auto py-0 pr-7 text-[13px]">{RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select>
            <input type="date" aria-label="From date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className="field h-9 w-auto py-0 text-[13px]" />
            <input type="date" aria-label="To date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="field h-9 w-auto py-0 text-[13px]" />
          </div>}
          exportName="finsckool-audit-log" initialSort={{ key: 'at', dir: 'desc' }} pageSize={25} dense onRowClick={setOpen} emptyTitle="No audit entries match" emptyDescription="Try a wider date range or clear the filters." />
      </Card>

      <Dialog open={!!open} onClose={() => setOpen(null)} title="Audit entry" description={open ? fmtDateTime(open.at) : undefined} footer={<Button variant="outline" onClick={() => setOpen(null)}>Close</Button>}>
        {open && <KeyValue items={[['Entry ID', <span key="i" className="tabular">{open.id}</span>], ['Recorded at (UTC)', <span key="u" className="tabular">{open.at}</span>], ['Actor', open.actor], ['Role', /^[A-Z_]+$/.test(open.role) ? titleCase(open.role) : open.role], ['Action', titleCase(open.action)], ['Record type', open.entity], ['Record ID', open.entityId ?? '-'], ['Detail', open.detail ?? '-']]} />}
      </Dialog>
    </div>
  );
}
