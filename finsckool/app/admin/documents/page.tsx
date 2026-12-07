'use client';
import * as React from 'react';
import Link from 'next/link';
import { Bot, FileStack, FileWarning, Sparkles, Trash2 } from 'lucide-react';
import type { UploadedDocument } from '@/types';
import { Alert, Badge, Button, Card, ConfirmDialog, DemoBadge, Dialog, KeyValue, PageHeader, PageSkeleton, SampleDataNote, StatCard, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { deleteDocument } from '@/services/mock/actions-content';
import { fmtDateTime } from '@/lib/utils';

const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const STATUS: Record<UploadedDocument['status'], { label: string; tone: 'blue' | 'green' | 'red' | 'slate' }> = {
  UPLOADED: { label: 'Uploaded', tone: 'slate' }, EXTRACTED: { label: 'Extracted', tone: 'blue' }, GENERATED: { label: 'Questions generated', tone: 'green' }, FAILED: { label: 'Failed', tone: 'red' },
};

export default function DocumentsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [viewId, setViewId] = React.useState<string | null>(null);
  const [confirm, setConfirm] = React.useState<UploadedDocument | null>(null);
  if (!db) return <PageSkeleton />;
  const docs = db.documents;
  const viewing = viewId ? docs.find((d) => d.id === viewId) : undefined;
  const linked = (d: UploadedDocument) => db.questions.filter((q) => q.sourceDoc === d.name).length;

  const columns: Column<UploadedDocument>[] = [
    { key: 'name', header: 'Document', sort: (d) => d.name, cell: (d) => <div className="min-w-[200px]"><p className="text-[13px] font-medium text-ink-900">{d.name}</p>{!!d.warnings?.length && <p className="mt-0.5 flex items-center gap-1 text-[11px] text-amber-700"><FileWarning className="h-3 w-3" />{d.warnings.length} warning{d.warnings.length === 1 ? '' : 's'}</p>}</div> },
    { key: 'format', header: 'Format', sort: (d) => d.format, cell: (d) => <Badge tone="neutral">{d.format}</Badge> },
    { key: 'size', header: 'Size', align: 'right', sort: (d) => d.sizeBytes, csv: (d) => d.sizeBytes, cell: (d) => fmtBytes(d.sizeBytes) },
    { key: 'status', header: 'Processing status', sort: (d) => d.status, cell: (d) => <Badge tone={STATUS[d.status].tone} dot>{STATUS[d.status].label}</Badge> },
    { key: 'generated', header: 'Questions generated', align: 'right', sort: (d) => d.generated, cell: (d) => d.generated },
    { key: 'by', header: 'Uploaded by', sort: (d) => d.uploadedBy, cell: (d) => d.uploadedBy },
    { key: 'at', header: 'Uploaded', sort: (d) => d.uploadedAt, csv: (d) => d.uploadedAt, cell: (d) => <span className="text-[12px] text-ink-500">{fmtDateTime(d.uploadedAt)}</span> },
    { key: 'actions', header: '', cell: (d) => <div className="flex justify-end" onClick={(e) => e.stopPropagation()}><button aria-label={`Delete ${d.name}`} title="Delete record" onClick={() => setConfirm(d)} className="rounded-md p-1.5 text-ink-400 hover:bg-danger-soft hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></button></div> },
  ];
  const filters: Filter<UploadedDocument>[] = [
    { key: 'format', label: 'Format', options: [...new Set(docs.map((d) => d.format))].sort().map((f) => ({ value: f, label: f })), get: (d) => d.format },
    { key: 'status', label: 'Status', options: Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label })), get: (d) => d.status },
  ];

  return (
    <div>
      <PageHeader eyebrow="Assessment Management" title="Uploaded documents" description="History of documents processed by the AI question generator, with extraction status and the number of questions each produced."
        actions={<><DemoBadge /><Link href="/admin/ai-generator" className={buttonClass('primary')}><Sparkles className="h-4 w-4" />Upload and generate</Link></>} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Documents" value={docs.length} icon={FileStack} />
        <StatCard label="Questions generated" value={docs.reduce((a, d) => a + d.generated, 0)} icon={Bot} tone="purple" />
        <StatCard label="Awaiting generation" value={docs.filter((d) => d.status === 'EXTRACTED' || d.status === 'UPLOADED').length} tone="blue" />
        <StatCard label="Failed" value={docs.filter((d) => d.status === 'FAILED').length} tone={docs.some((d) => d.status === 'FAILED') ? 'red' : 'neutral'} icon={FileWarning} />
      </div>

      <Alert tone="info" className="mb-5" title="File contents are not stored in this preview">
        Each upload is validated and parsed in memory on the server, then discarded. Only the file name, size, format, a short text preview and processing results are kept in the demo data in this browser. Production stores originals in private object storage with malware scanning and expiring signed links.
      </Alert>

      <Card className="overflow-hidden">
        <DataTable<UploadedDocument> rows={docs} columns={columns} rowKey={(d) => d.id} filters={filters} search={(d) => `${d.name} ${d.uploadedBy} ${d.format}`} searchPlaceholder="Search documents…"
          exportName="uploaded-documents" initialSort={{ key: 'at', dir: 'desc' }} onRowClick={(d) => setViewId(d.id)} emptyTitle="No documents yet" />
      </Card>
      <SampleDataNote className="mt-3">Two sample document records are included for demonstration. Your own uploads appear here as you use the generator.</SampleDataNote>

      <Dialog open={!!viewing} onClose={() => setViewId(null)} title={viewing?.name ?? ''} description="Document record" size="lg"
        footer={viewing && <><Button variant="danger" size="sm" className="mr-auto" onClick={() => { setConfirm(viewing); setViewId(null); }}><Trash2 className="h-3.5 w-3.5" />Delete record</Button><Link href="/admin/question-bank" className={buttonClass('outline', 'sm')}>Open question bank</Link><Button variant="dark" size="sm" onClick={() => setViewId(null)}>Close</Button></>}>
        {viewing && (
          <div className="space-y-4">
            <KeyValue cols={3} items={[
              ['Format', viewing.format], ['Size', fmtBytes(viewing.sizeBytes)], ['Processing status', <Badge key="s" tone={STATUS[viewing.status].tone} dot>{STATUS[viewing.status].label}</Badge>],
              ['Uploaded by', viewing.uploadedBy], ['Uploaded', fmtDateTime(viewing.uploadedAt)], ['Questions generated', viewing.generated],
              ['Sheets or tables', viewing.tables ?? '—'], ['Pages', viewing.pages ?? '—'], ['In bank from this file name', db.questionsLoaded ? linked(viewing) : 'Open the question bank to load'],
            ]} />
            {viewing.warnings?.map((w) => <Alert key={w} tone={viewing.status === 'FAILED' ? 'error' : 'warning'}>{w}</Alert>)}
            <div>
              <p className="text-xs font-medium text-ink-500">Extracted content preview</p>
              <pre className="scroll-thin mt-1.5 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-surface p-3 font-mono text-[12px] leading-relaxed text-ink-700">{viewing.preview || 'No preview was captured for this document.'}</pre>
            </div>
            <p className="text-xs text-ink-400">To generate more questions from this document, upload it again in the AI question generator. The original file is not retained in this preview.</p>
          </div>
        )}
      </Dialog>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} tone="danger" confirmLabel="Delete record" title="Delete this document record?"
        description={confirm ? `"${confirm.name}" will be removed from the history. Questions already added to the question bank from it are kept.` : undefined}
        onConfirm={() => { if (!confirm) return; deleteDocument(confirm.id, actor); toast({ tone: 'success', title: 'Document record deleted' }); }} />
    </div>
  );
}
