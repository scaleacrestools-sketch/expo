'use client';
import * as React from 'react';
import Link from 'next/link';
import { Ban, CheckCircle2, Clock, RefreshCw, Send, Workflow, XCircle } from 'lucide-react';
import type { NotificationLog } from '@/types';
import { Alert, Badge, Button, Card, DemoBadge, Dialog, KeyValue, PageHeader, PageSkeleton, SampleDataNote, StatCard, StatusBadge, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { CandidateCell, MessagePreview } from '@/components/ops/shared';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { retryNotification } from '@/services/mock/actions';
import { retryNotifications } from '@/services/mock/actions-ops';
import { fmtDateTime, titleCase } from '@/lib/utils';

const STATUS_LABEL: Record<NotificationLog['status'], string> = { QUEUED: 'Scheduled', SENT: 'Sent', DELIVERED: 'Delivered', READ: 'Read', FAILED: 'Failed', CANCELLED: 'Cancelled' };

export default function NotificationsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [openId, setOpenId] = React.useState<string | null>(null);

  if (!db) return <PageSkeleton />;
  const students = new Map(db.students.map((s) => [s.id, s]));
  const tplName = (k: string) => db.templates.find((t) => t.key === k)?.name ?? k;
  const logs = db.notifications;
  const sent = logs.filter((n) => n.status === 'SENT' || n.status === 'DELIVERED' || n.status === 'READ').length;
  const queued = logs.filter((n) => n.status === 'QUEUED').length;
  const cancelled = logs.filter((n) => n.status === 'CANCELLED').length;
  const failed = logs.filter((n) => n.status === 'FAILED');
  const attempted = sent + failed.length;
  const open = logs.find((n) => n.id === openId) ?? null;
  const when = (n: NotificationLog) => n.sentAt ?? n.scheduledFor ?? n.queuedAt;

  const columns: Column<NotificationLog>[] = [
    { key: 'queued', header: 'Queued', cell: (n) => <span className="tabular whitespace-nowrap text-[13px]">{fmtDateTime(n.queuedAt)}</span>, sort: (n) => Date.parse(n.queuedAt), csv: (n) => n.queuedAt },
    { key: 'candidate', header: 'Candidate', cell: (n) => <CandidateCell student={students.get(n.studentId)} id={n.studentId} />, sort: (n) => students.get(n.studentId)?.name ?? '', csv: (n) => `${students.get(n.studentId)?.name ?? ''} (${n.studentId})` },
    { key: 'channel', header: 'Channel and recipient', cell: (n) => <div className="min-w-0"><Badge tone={n.channel === 'WHATSAPP' ? 'green' : 'blue'}>{n.channel === 'WHATSAPP' ? 'WhatsApp' : 'Email'}</Badge><p className="tabular mt-1 max-w-[200px] truncate text-[11.5px] text-ink-400">{n.to}</p></div>, sort: (n) => n.channel, csv: (n) => `${n.channel} ${n.to}` },
    { key: 'template', header: 'Template', cell: (n) => <div className="min-w-0"><p className="max-w-[230px] truncate text-[13px] font-medium text-ink-900">{tplName(n.template)}</p><p className="text-[11.5px] text-ink-400">{titleCase(n.category)}</p></div>, sort: (n) => tplName(n.template), csv: (n) => n.template },
    { key: 'status', header: 'Status', cell: (n) => <div><StatusBadge status={n.status} label={STATUS_LABEL[n.status]} />{n.status === 'FAILED' && <p className="mt-1 max-w-[220px] text-[11.5px] leading-snug text-danger">{n.error}</p>}</div>, sort: (n) => n.status, csv: (n) => `${n.status}${n.error ? ` (${n.error})` : ''}` },
    { key: 'when', header: 'Scheduled or sent', cell: (n) => <span className="tabular whitespace-nowrap text-[13px] text-ink-500">{n.status === 'QUEUED' ? `Due ${fmtDateTime(n.scheduledFor)}` : n.status === 'CANCELLED' ? 'Not sent' : n.status === 'FAILED' ? `${n.attempts} tries` : fmtDateTime(when(n))}</span>, sort: (n) => Date.parse(when(n)), csv: (n) => when(n) },
    { key: 'actions', header: '', align: 'right', cell: (n) => n.status === 'FAILED' ? <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); retryNotification(n.id, actor); toast({ tone: 'success', title: 'Retry succeeded (simulated)', description: `${tplName(n.template)} to ${n.to}` }); }} data-testid="retry-notification"><RefreshCw className="h-3.5 w-3.5" />Retry</Button> : null },
  ];

  return (
    <div>
      <PageHeader eyebrow="Automation" title="Notification logs" description="Every WhatsApp and email message the automation rules queued, with delivery status and retries."
        actions={<><DemoBadge label="Demo mode · simulated outbox" /><Link href="/super-admin/automations" className={buttonClass('outline', 'sm')}><Workflow className="h-4 w-4" />Automation rules</Link></>} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Delivered" value={sent} icon={CheckCircle2} tone="green" hint="Simulated delivery" />
        <StatCard label="Scheduled" value={queued} icon={Clock} tone="brand" hint="Waiting for their send time" />
        <StatCard label="Cancelled" value={cancelled} icon={Ban} hint="No longer relevant" />
        <StatCard label="Failed" value={failed.length} icon={XCircle} tone={failed.length ? 'red' : 'neutral'} hint="After three tries" />
        <StatCard label="Delivery rate" value={attempted ? `${(Math.floor((sent / attempted) * 1000) / 10).toFixed(failed.length ? 1 : 0)}%` : '—'} icon={Send} tone="blue" hint="Delivered of attempted" />
      </div>

      {failed.length > 0 && (
        <Alert tone="error" title={`${failed.length} message(s) failed`} className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><span>The failures below are generated on purpose for sample numbers ending in 0000 so the retry flow can be demonstrated.</span>
            <Button size="sm" variant="outline" onClick={() => { retryNotifications(failed.map((n) => n.id), actor); toast({ tone: 'success', title: 'Retried all failed messages (simulated)' }); }}><RefreshCw className="h-3.5 w-3.5" />Retry all failed</Button></div>
        </Alert>
      )}

      <Card>
        <DataTable rows={logs} columns={columns} rowKey={(n) => n.id} pageSize={25} exportName="notification-logs" onRowClick={(n) => setOpenId(n.id)} initialSort={{ key: 'queued', dir: 'desc' }}
          search={(n) => `${students.get(n.studentId)?.name ?? ''} ${n.studentId} ${n.to} ${tplName(n.template)} ${n.body}`} searchPlaceholder="Search candidate, recipient or text"
          filters={[
            { key: 'channel', label: 'Channel', options: [{ value: 'WHATSAPP', label: 'WhatsApp' }, { value: 'EMAIL', label: 'Email' }], get: (n) => n.channel },
            { key: 'status', label: 'Status', options: (Object.keys(STATUS_LABEL) as NotificationLog['status'][]).filter((s) => logs.some((n) => n.status === s)).map((s) => ({ value: s, label: STATUS_LABEL[s] })), get: (n) => n.status },
            { key: 'category', label: 'Type', options: [{ value: 'TRANSACTIONAL', label: 'Transactional' }, { value: 'REMINDER', label: 'Reminder' }, { value: 'MARKETING', label: 'Marketing' }], get: (n) => n.category },
            { key: 'template', label: 'Template', options: [...new Set(logs.map((n) => n.template))].map((k) => ({ value: k, label: `${tplName(k)} (${k.startsWith('wa_') ? 'WhatsApp' : 'Email'})` })), get: (n) => n.template },
          ]}
          emptyTitle="No notifications" emptyDescription="Messages appear here as candidates register, pay and take the assessment." />
        <div className="border-t border-line px-5 py-3"><SampleDataNote>Sample data. No message in this list left the browser; real sending needs the WhatsApp and email providers to be connected.</SampleDataNote></div>
      </Card>

      <Dialog open={!!open} onClose={() => setOpenId(null)} size="lg" title={open ? tplName(open.template) : 'Message'} description={open ? `${open.channel === 'WHATSAPP' ? 'WhatsApp' : 'Email'} to ${open.to}` : undefined}
        footer={<>{open?.status === 'FAILED' && <Button variant="dark" onClick={() => { retryNotification(open.id, actor); toast({ tone: 'success', title: 'Retry succeeded (simulated)' }); }}><RefreshCw className="h-4 w-4" />Retry now</Button>}<Button variant="outline" onClick={() => setOpenId(null)}>Close</Button></>}>
        {open && (
          <div className="space-y-4">
            <KeyValue cols={3} items={[
              ['Status', <StatusBadge key="s" status={open.status} label={STATUS_LABEL[open.status]} />], ['Type', titleCase(open.category)], ['Tries', String(open.attempts)],
              ['Queued', fmtDateTime(open.queuedAt)], ['Scheduled for', fmtDateTime(open.scheduledFor)], ['Sent', open.sentAt ? fmtDateTime(open.sentAt) : 'Not sent'],
            ]} />
            {open.error && <Alert tone={open.status === 'FAILED' ? 'error' : 'info'}>{open.error}</Alert>}
            <MessagePreview channel={open.channel} subject={open.subject} body={open.body} button={open.button?.label} />
            <p className="text-[12px] text-ink-400">{open.simulated ? 'Simulated record. Nothing was sent to the recipient.' : 'Sent through the connected provider.'}</p>
          </div>
        )}
      </Dialog>
    </div>
  );
}
