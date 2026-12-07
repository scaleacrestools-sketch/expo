'use client';
import * as React from 'react';
import Link from 'next/link';
import { Trash2, UploadCloud } from 'lucide-react';
import type { UploadedDocument } from '@/types';
import { Alert, Button, ConfirmDialog, DemoBadge, Drawer, KeyValue, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { deleteDocument } from '@/services/mock/actions-content';
import { cn, fmtDateTime } from '@/lib/utils';

const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const STATUS: Record<UploadedDocument['status'], { label: string; dot: string }> = {
  UPLOADED: { label: 'Uploaded', dot: 'bg-ink-300' }, EXTRACTED: { label: 'Extracted', dot: 'bg-info' }, GENERATED: { label: 'Questions generated', dot: 'bg-success' }, FAILED: { label: 'Failed', dot: 'bg-danger' },
};
const Status = ({ s }: { s: UploadedDocument['status'] }) => <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-ink-900"><span className={cn('h-1.5 w-1.5 rounded-full', STATUS[s].dot)} aria-hidden />{STATUS[s].label}</span>;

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
    { key: 'name', header: 'Document', sort: (d) => d.name, locked: true, cell: (d) => <span className="font-medium text-ink-900">{d.name}</span> },
    { key: 'format', header: 'Format', sort: (d) => d.format, cell: (d) => <span className="font-mono text-[12px] text-ink-500">{d.format}</span> },
    { key: 'size', header: 'Size', align: 'right', sort: (d) => d.sizeBytes, csv: (d) => d.sizeBytes, cell: (d) => fmtBytes(d.sizeBytes) },
    { key: 'status', header: 'Processing status', sort: (d) => d.status, cell: (d) => <Status s={d.status} /> },
    { key: 'warnings', header: 'Warnings', align: 'right', sort: (d) => d.warnings?.length ?? 0, csv: (d) => d.warnings?.length ?? 0, cell: (d) => <span className={cn('tabular', d.warnings?.length ? 'text-warning' : 'text-ink-400')}>{d.warnings?.length ?? 0}</span> },
    { key: 'generated', header: 'Questions', align: 'right', sort: (d) => d.generated, cell: (d) => <span className="tabular">{d.generated}</span> },
    { key: 'by', header: 'Uploaded by', sort: (d) => d.uploadedBy, cell: (d) => d.uploadedBy },
    { key: 'at', header: 'Uploaded', sort: (d) => d.uploadedAt, csv: (d) => d.uploadedAt, cell: (d) => <span className="whitespace-nowrap text-ink-500">{fmtDateTime(d.uploadedAt)}</span> },
    { key: 'actions', header: '', cell: (d) => <div className="flex justify-end" onClick={(e) => e.stopPropagation()}><button aria-label={`Delete ${d.name}`} title="Delete record" onClick={() => setConfirm(d)} className="rounded p-1.5 text-ink-400 hover:bg-surface-2 hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></button></div> },
  ];
  const filters: Filter<UploadedDocument>[] = [
    { key: 'format', label: 'Format', options: [...new Set(docs.map((d) => d.format))].sort().map((f) => ({ value: f, label: f })), get: (d) => d.format },
    { key: 'status', label: 'Status', options: Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label })), get: (d) => d.status },
  ];

  return (
    <div>
      <PageHeader title="Documents" description="Source files processed by the AI question generator."
        actions={<><DemoBadge /><Link href="/admin/ai-generator" className={buttonClass('primary')} data-testid="upload-document"><UploadCloud className="h-4 w-4" />Upload document</Link></>} />

      <MetricStrip className="mb-5" items={[
        { label: 'Documents', value: docs.length },
        { label: 'Questions generated', value: docs.reduce((a, d) => a + d.generated, 0) },
        { label: 'Awaiting generation', value: docs.filter((d) => d.status === 'EXTRACTED' || d.status === 'UPLOADED').length },
        { label: 'Failed', value: docs.filter((d) => d.status === 'FAILED').length },
      ]} />

      <div className="panel overflow-hidden">
        <DataTable<UploadedDocument> rows={docs} columns={columns} rowKey={(d) => d.id} filters={filters} search={(d) => `${d.name} ${d.uploadedBy} ${d.format}`} searchPlaceholder="Search documents"
          exportName="uploaded-documents" initialSort={{ key: 'at', dir: 'desc' }} onRowClick={(d) => setViewId(d.id)} emptyTitle="No documents yet" dateOf={(d) => d.uploadedAt} dateLabel="Uploaded" storageKey="fsk_documents" />
      </div>
      <p className="mt-3 text-[12.5px] leading-relaxed text-ink-500">File contents are not stored in this preview. Each upload is validated and parsed in memory on the server, then discarded; only the name, size, format, a short text preview and processing results are kept in the demo data in this browser. Production stores originals in private object storage with malware scanning and expiring signed links.</p>
      <SampleDataNote className="mt-1.5">Two sample document records are included. Your own uploads appear here as you use the generator.</SampleDataNote>

      <Drawer open={!!viewing} onClose={() => setViewId(null)} title={viewing?.name ?? ''} description="Document record" width="lg"
        footer={viewing && <><Button variant="ghost" size="sm" className="mr-auto" onClick={() => { setConfirm(viewing); setViewId(null); }}><Trash2 className="h-3.5 w-3.5" />Delete record</Button><Link href="/admin/question-bank" className={buttonClass('outline', 'sm')}>Open question bank</Link><Link href="/admin/ai-generator" className={buttonClass('primary', 'sm')}>Open generator</Link></>}>
        {viewing && (
          <div className="space-y-4">
            <KeyValue cols={3} items={[
              ['Format', viewing.format], ['Size', fmtBytes(viewing.sizeBytes)], ['Processing status', <Status key="s" s={viewing.status} />],
              ['Uploaded by', viewing.uploadedBy], ['Uploaded', fmtDateTime(viewing.uploadedAt)], ['Questions generated', viewing.generated],
              ['Sheets or tables', viewing.tables ?? '—'], ['Pages', viewing.pages ?? '—'], ['In bank from this file', db.questionsLoaded ? linked(viewing) : 'Open the question bank to load'],
            ]} />
            {viewing.warnings?.map((w) => <Alert key={w} tone={viewing.status === 'FAILED' ? 'error' : 'warning'}>{w}</Alert>)}
            <div>
              <p className="label">Extracted content preview</p>
              <pre className="scroll-thin mt-1.5 max-h-72 overflow-auto whitespace-pre-wrap rounded-md border border-line bg-surface p-3 font-mono text-[12px] leading-relaxed text-ink-700">{viewing.preview || 'No preview was captured for this document.'}</pre>
            </div>
            <p className="text-[12px] text-ink-400">To generate more questions from this document, upload it again in the generator. The original file is not retained in this preview.</p>
          </div>
        )}
      </Drawer>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} tone="danger" confirmLabel="Delete record" title="Delete this document record?"
        description={confirm ? `"${confirm.name}" will be removed from the history. Questions already added to the question bank from it are kept.` : undefined}
        onConfirm={() => { if (!confirm) return; deleteDocument(confirm.id, actor); toast({ tone: 'success', title: 'Document record deleted' }); }} />
    </div>
  );
}
