'use client';
import * as React from 'react';
import Link from 'next/link';
import { PageHeader, PageSkeleton, SampleDataNote } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useDemo } from '@/services/mock/store';
import { ACTIVITY_LABEL, buildActivity, type ActivityItem } from '@/components/admin/candidates/shared';
import { fmtDateTime, relTime } from '@/lib/utils';

export default function ActivityPage() {
  const db = useDemo();
  const rows = React.useMemo(() => (db ? buildActivity(db) : []), [db]);
  if (!db) return <PageSkeleton />;
  const byId = new Map(db.students.map((s) => [s.id, s]));
  const actors = [...new Set(rows.map((r) => r.actor))].sort();

  const columns: Column<ActivityItem>[] = [
    { key: 'at', header: 'Time', locked: true, sort: (r) => Date.parse(r.at), csv: (r) => r.at, cell: (r) => <span className="whitespace-nowrap text-ink-700">{fmtDateTime(r.at)}<span className="block text-[11.5px] text-ink-400">{relTime(r.at)}</span></span> },
    { key: 'kind', header: 'Category', sort: (r) => r.kind, csv: (r) => ACTIVITY_LABEL[r.kind], cell: (r) => <span className="whitespace-nowrap text-ink-700">{ACTIVITY_LABEL[r.kind]}</span> },
    { key: 'title', header: 'Activity', csv: (r) => r.title, cell: (r) => <span className="font-medium text-ink-900">{r.title}</span> },
    { key: 'candidate', header: 'Candidate', sort: (r) => byId.get(r.studentId ?? '')?.name ?? '', csv: (r) => (r.studentId ? `${byId.get(r.studentId)?.name ?? ''} (${r.studentId})` : ''), cell: (r) => { const s = r.studentId ? byId.get(r.studentId) : undefined; return s ? <Link href={`/admin/candidates/${s.id}?tab=timeline`} className="whitespace-nowrap text-ink-900 hover:underline">{s.name}<span className="tabular block text-[11.5px] text-ink-400">{s.id}</span></Link> : <span className="text-ink-300">—</span>; } },
    { key: 'detail', header: 'Detail', csv: (r) => r.detail ?? '', cell: (r) => <span className="block max-w-[360px] truncate text-ink-500" title={r.detail}>{r.detail ?? '—'}</span> },
    { key: 'actor', header: 'By', sort: (r) => r.actor, csv: (r) => r.actor, cell: (r) => <span className="whitespace-nowrap text-ink-700">{r.actor}</span> },
  ];
  const filters: Filter<ActivityItem>[] = [
    { key: 'kind', label: 'Category', options: Object.entries(ACTIVITY_LABEL).map(([value, label]) => ({ value, label })), get: (r) => r.kind },
    { key: 'actor', label: 'By', options: actors.map((a) => ({ value: a, label: a })), get: (r) => r.actor },
  ];

  return (
    <div>
      <PageHeader title="Recent Activity" description="Registrations, payments, assessment events, security reviews, messages and staff actions in one chronological feed." />
      <div className="panel overflow-hidden" data-testid="activity-table">
        <DataTable rows={rows} columns={columns} rowKey={(r) => r.id} search={(r) => `${r.title} ${r.detail ?? ''} ${r.studentId ?? ''} ${byId.get(r.studentId ?? '')?.name ?? ''} ${r.actor}`} searchPlaceholder="Search activity or candidate"
          filters={filters} dateOf={(r) => r.at} dateLabel="Time" exportName="finsckool-activity" storageKey="fsk_admin_activity" initialSort={{ key: 'at', dir: 'desc' }} pageSize={50} emptyTitle="No activity matches" />
      </div>
      <SampleDataNote className="mt-3" />
    </div>
  );
}
