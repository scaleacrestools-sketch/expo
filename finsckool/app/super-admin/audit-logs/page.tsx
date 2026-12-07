'use client';
import * as React from 'react';
import type { AuditLog } from '@/types';
import { Drawer, PageHeader, PageSkeleton } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { useDemo } from '@/services/mock/store';
import { fmtDateTime, titleCase } from '@/lib/utils';

const entityLabel = (e: string) => titleCase(e.replace(/_/g, ' '));

export default function AuditLogsPage() {
  const db = useDemo();
  const [open, setOpen] = React.useState<AuditLog | null>(null);
  if (!db) return <PageSkeleton />;
  const uniq = (get: (a: AuditLog) => string) => [...new Set(db.audit.map(get))].sort().map((v) => ({ value: v, label: get === ((a: AuditLog) => a.entity) ? entityLabel(v) : v }));
  const cols: Column<AuditLog>[] = [
    { key: 'at', header: 'When', cell: (a) => <span className="whitespace-nowrap">{fmtDateTime(a.at)}</span>, sort: (a) => a.at, csv: (a) => a.at, locked: true },
    { key: 'actor', header: 'Actor', cell: (a) => <span className="text-ink-900">{a.actor}</span>, sort: (a) => a.actor, csv: (a) => a.actor },
    { key: 'role', header: 'Role', cell: (a) => (a.role === 'SYSTEM' ? 'System' : a.role), sort: (a) => a.role, csv: (a) => a.role },
    { key: 'action', header: 'Action', cell: (a) => <span className="font-medium text-ink-900">{titleCase(a.action)}</span>, sort: (a) => a.action, csv: (a) => a.action },
    { key: 'entity', header: 'Record type', cell: (a) => entityLabel(a.entity), sort: (a) => a.entity, csv: (a) => a.entity },
    { key: 'entityId', header: 'Record', cell: (a) => (a.entityId ? <span className="font-mono text-[12px] text-ink-700">{a.entityId}</span> : ''), csv: (a) => a.entityId ?? '' },
    { key: 'detail', header: 'Detail', cell: (a) => <span className="line-clamp-1 max-w-[420px] break-words text-ink-700" title={a.detail}>{a.detail}</span>, csv: (a) => a.detail ?? '' },
  ];
  return (
    <div>
      <PageHeader title="Audit logs" description="An append-only record of staff and system actions. Entries cannot be edited or deleted from any portal." />
      <DataTable rows={db.audit} columns={cols} rowKey={(a) => a.id} onRowClick={setOpen} search={(a) => `${a.actor} ${a.action} ${a.entity} ${a.entityId ?? ''} ${a.detail ?? ''}`} searchPlaceholder="Search actor, action, record or detail" exportName="audit-log" storageKey="sa-audit" pageSize={50}
        dateOf={(a) => a.at} dateLabel="Date" initialSort={{ key: 'at', dir: 'desc' }}
        views={[{ id: 'all', label: 'All activity' }, { id: 'users', label: 'Users and roles', filters: { entity: 'users' } }, { id: 'settings', label: 'Settings changes', filters: { entity: 'system_settings' } }]}
        filters={[{ key: 'entity', label: 'Record type', options: uniq((a) => a.entity), get: (a) => a.entity }, { key: 'actor', label: 'Actor', options: uniq((a) => a.actor), get: (a) => a.actor }, { key: 'action', label: 'Action', options: [...new Set(db.audit.map((a) => a.action))].sort().map((v) => ({ value: v, label: titleCase(v) })), get: (a) => a.action }]}
        emptyTitle="No audit entries" emptyDescription="Actions appear here as soon as they happen." />
      <p className="mt-3 text-[12px] text-ink-400">In this preview the log is held in this browser with the rest of the demo data and keeps the latest 600 entries. Production writes it to the database.</p>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? titleCase(open.action) : ''} description={open ? fmtDateTime(open.at) : undefined}>
        {open && (
          <dl className="divide-y divide-line rounded-md border border-line text-[13.5px]" data-testid="audit-detail">
            {([['Actor', open.actor], ['Role', open.role === 'SYSTEM' ? 'System' : open.role], ['Action code', <span key="c" className="font-mono text-[12.5px]">{open.action}</span>], ['Record type', entityLabel(open.entity)], ['Record', open.entityId ? <span key="r" className="break-all font-mono text-[12.5px]">{open.entityId}</span> : '—'], ['Detail', open.detail || '—'], ['Entry ID', <span key="i" className="font-mono text-[12.5px]">{open.id}</span>]] as [string, React.ReactNode][]).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 px-3.5 py-2.5"><dt className="text-ink-500">{k}</dt><dd className="break-words text-ink-900">{v}</dd></div>
            ))}
          </dl>
        )}
      </Drawer>
    </div>
  );
}
