'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Tag as TagIcon, UserCog } from 'lucide-react';
import type { Student } from '@/types';
import { Button, Card, Dialog, Field, PageHeader, PageSkeleton, SampleDataNote, Select, StatusBadge, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { setTags, updateStudent } from '@/services/mock/actions';
import { DERIVED_TAGS } from '@/features/crm/tags';
import { ScorePill, SOURCE_LABEL, TYPE_LABEL, TagChips, counsellorName, tagMeta } from '@/components/dashboard/admin-core-shared';
import { fmtDate, relTime } from '@/lib/utils';

const opt = (values: string[], label: (v: string) => string = (v) => v) => values.map((v) => ({ value: v, label: label(v) }));
const pretty = (v: string) => v.charAt(0) + v.slice(1).toLowerCase().replace(/_/g, ' ');

export default function StudentsPage() {
  const db = useDemo();
  const router = useRouter();
  const actor = useActor();
  const toast = useToast();
  const [bulk, setBulk] = React.useState<{ kind: 'tag-add' | 'tag-remove' | 'counsellor'; ids: string[]; clear: () => void } | null>(null);
  const [choice, setChoice] = React.useState('');

  if (!db) return <PageSkeleton />;
  const cats = [...db.settings.assessment.categories].sort((a, b) => b.min - a.min);
  const catOf = (s: Student) => (s.scorePct == null ? undefined : (cats.find((c) => s.scorePct! >= c.min) ?? cats[cats.length - 1]).key);
  const manualTags = db.tags.filter((t) => !DERIVED_TAGS.has(t.key));

  const columns: Column<Student>[] = [
    { key: 'id', header: 'Candidate ID', sort: (s) => s.id, csv: (s) => s.id, cell: (s) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{s.id}</span> },
    { key: 'name', header: 'Candidate name', sort: (s) => s.name, csv: (s) => s.name, cell: (s) => <span className="whitespace-nowrap font-medium text-ink-900">{s.name}</span> },
    { key: 'type', header: 'Candidate type', sort: (s) => s.candidateType, csv: (s) => TYPE_LABEL[s.candidateType], cell: (s) => <span className="whitespace-nowrap text-ink-700">{TYPE_LABEL[s.candidateType]}</span> },
    { key: 'payment', header: 'Payment', sort: (s) => s.paymentStatus, csv: (s) => s.paymentStatus, cell: (s) => <StatusBadge status={s.paymentStatus} /> },
    { key: 'assessment', header: 'Assessment', sort: (s) => s.assessmentStatus, csv: (s) => s.assessmentStatus, cell: (s) => <StatusBadge status={s.assessmentStatus} /> },
    { key: 'score', header: 'Score', align: 'right', sort: (s) => s.scorePct ?? -1, csv: (s) => s.scorePct ?? '', cell: (s) => <ScorePill pct={s.scorePct} /> },
    { key: 'security', header: 'Security', sort: (s) => s.securityStatus, csv: (s) => s.securityStatus, cell: (s) => <StatusBadge status={s.securityStatus} /> },
    { key: 'stage', header: 'CRM stage', sort: (s) => db.crmStages.indexOf(s.crmStage), csv: (s) => s.crmStage, cell: (s) => <span className="whitespace-nowrap text-ink-700">{s.crmStage}</span> },
    { key: 'counsellor', header: 'Counsellor', sort: (s) => counsellorName(db, s.counsellorId) ?? '', csv: (s) => counsellorName(db, s.counsellorId) ?? '', cell: (s) => <span className="whitespace-nowrap text-ink-700">{counsellorName(db, s.counsellorId) ?? <span className="text-ink-300">Unassigned</span>}</span> },
    { key: 'tags', header: 'Tags', csv: (s) => s.tags.join(' | '), cell: (s) => <span className="block min-w-[170px]"><TagChips db={db} tags={s.tags.filter((t) => !['META_ADS', 'GOOGLE_ADS', 'LINKEDIN_ADS', 'ORGANIC', 'REFERRAL', 'STUDENT', 'FRESHER', 'WORKING_PROFESSIONAL'].includes(t))} max={2} /></span> },
    { key: 'email', header: 'Email', sort: (s) => s.email, csv: (s) => s.email, cell: (s) => <span className="whitespace-nowrap text-ink-700">{s.email}</span> },
    { key: 'phone', header: 'WhatsApp number', csv: (s) => s.phone, cell: (s) => <span className="tabular whitespace-nowrap text-ink-700">{s.phone}</span> },
    { key: 'qualification', header: 'Qualification', sort: (s) => s.qualification, csv: (s) => s.qualification, cell: (s) => <span className="whitespace-nowrap text-ink-700">{s.qualification}</span> },
    { key: 'exp', header: 'Experience', align: 'right', sort: (s) => s.experienceYears ?? -1, csv: (s) => s.experienceYears ?? '', cell: (s) => <span className="tabular text-ink-700">{s.experienceYears != null ? `${s.experienceYears} yr` : '—'}</span> },
    { key: 'ctc', header: 'Current CTC (LPA)', align: 'right', sort: (s) => s.currentCtc ?? -1, csv: (s) => s.currentCtc ?? '', cell: (s) => <span className="tabular text-ink-700">{s.currentCtc != null ? `₹${s.currentCtc}` : '—'}</span> },
    { key: 'ectc', header: 'Expected CTC (LPA)', align: 'right', sort: (s) => s.expectedCtc ?? -1, csv: (s) => s.expectedCtc ?? '', cell: (s) => <span className="tabular text-ink-700">{s.expectedCtc != null ? `₹${s.expectedCtc}` : '—'}</span> },
    { key: 'source', header: 'Lead source', sort: (s) => s.leadSource, csv: (s) => SOURCE_LABEL[s.leadSource], cell: (s) => <span className="whitespace-nowrap text-ink-700">{SOURCE_LABEL[s.leadSource]}</span> },
    { key: 'registered', header: 'Registered', sort: (s) => Date.parse(s.createdAt), csv: (s) => s.createdAt, cell: (s) => <span className="whitespace-nowrap text-ink-500">{fmtDate(s.createdAt)}</span> },
    { key: 'activity', header: 'Last activity', sort: (s) => Date.parse(s.lastActivityAt), csv: (s) => s.lastActivityAt, cell: (s) => <span className="whitespace-nowrap text-ink-500">{relTime(s.lastActivityAt)}</span> },
    { key: 'actions', header: 'Actions', cell: (s) => <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); router.push(`/admin/candidates/${s.id}`); }}>View</Button> },
  ];

  const filters: Filter<Student>[] = [
    { key: 'payment', label: 'Payment', options: opt(['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'], pretty), get: (s) => s.paymentStatus },
    { key: 'assessment', label: 'Assessment', options: opt(['NOT_AVAILABLE', 'AVAILABLE', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED'], pretty), get: (s) => s.assessmentStatus },
    { key: 'security', label: 'Security', options: opt(['CLEAR', 'UNDER_REVIEW', 'REVIEW_COMPLETED', 'INVALIDATED'], pretty), get: (s) => s.securityStatus },
    { key: 'stage', label: 'Stage', options: opt(db.crmStages), get: (s) => s.crmStage },
    { key: 'source', label: 'Source', options: opt(Object.keys(SOURCE_LABEL), (k) => SOURCE_LABEL[k]), get: (s) => s.leadSource },
    { key: 'type', label: 'Type', options: opt(Object.keys(TYPE_LABEL), (k) => TYPE_LABEL[k]), get: (s) => s.candidateType },
    { key: 'category', label: 'Category', options: cats.map((c) => ({ value: c.key, label: pretty(c.key) })), get: catOf },
    { key: 'counsellor', label: 'Counsellor', options: [{ value: 'none', label: 'Unassigned' }, ...db.counsellors.map((c) => ({ value: c.id, label: c.name }))], get: (s) => s.counsellorId ?? 'none' },
    { key: 'tag', label: 'Tag', options: db.tags.map((t) => ({ value: t.key, label: t.label })), get: (s) => s.tags },
  ];

  const openBulk = (kind: 'tag-add' | 'tag-remove' | 'counsellor', ids: string[], clear: () => void) => { setChoice(''); setBulk({ kind, ids, clear }); };
  const applyBulk = () => {
    if (!bulk || !choice) return;
    if (bulk.kind === 'counsellor') {
      bulk.ids.forEach((id) => updateStudent(id, { counsellorId: choice === 'none' ? undefined : choice }, actor, 'COUNSELLOR_ASSIGNED'));
      toast({ tone: 'success', title: 'Counsellor updated', description: `${bulk.ids.length} candidate${bulk.ids.length === 1 ? '' : 's'} ${choice === 'none' ? 'unassigned' : `assigned to ${counsellorName(db, choice)}`}.` });
    } else {
      setTags(bulk.ids, choice, bulk.kind === 'tag-add', actor, 'Bulk update from the student list');
      toast({ tone: 'success', title: bulk.kind === 'tag-add' ? 'Tag added' : 'Tag removed', description: `${tagMeta(db, choice).label} ${bulk.kind === 'tag-add' ? 'added to' : 'removed from'} ${bulk.ids.length} candidate${bulk.ids.length === 1 ? '' : 's'}.` });
    }
    bulk.clear(); setBulk(null);
  };

  return (
    <div>
      <PageHeader title="Students" description="Every registered candidate with payment, assessment, security and CRM status. Select rows for bulk actions, or open a candidate to see the full journey." />
      <Card className="overflow-hidden">
        <DataTable rows={db.students} columns={columns} rowKey={(s) => s.id} search={(s) => `${s.name} ${s.id} ${s.email} ${s.phone} ${s.city} ${s.company ?? ''} ${s.college ?? ''}`} searchPlaceholder="Search name, ID, email, phone…"
          filters={filters} pageSize={10} selectable exportName="finsckool-students" onRowClick={(s) => router.push(`/admin/candidates/${s.id}`)} initialSort={{ key: 'activity', dir: 'desc' }}
          emptyTitle="No candidates match" emptyDescription="Clear the search or filters to see all candidates."
          bulkActions={(ids, clear) => (<>
            <Button variant="outline" size="sm" onClick={() => openBulk('tag-add', ids, clear)}><TagIcon className="h-3.5 w-3.5" />Add tag</Button>
            <Button variant="outline" size="sm" onClick={() => openBulk('tag-remove', ids, clear)}>Remove tag</Button>
            <Button variant="outline" size="sm" onClick={() => openBulk('counsellor', ids, clear)}><UserCog className="h-3.5 w-3.5" />Assign counsellor</Button>
          </>)} />
      </Card>
      <SampleDataNote className="mt-3" />

      <Dialog open={!!bulk} onClose={() => setBulk(null)} size="sm" title={bulk?.kind === 'counsellor' ? 'Assign counsellor' : bulk?.kind === 'tag-add' ? 'Add tag' : 'Remove tag'} description={`Applies to ${bulk?.ids.length ?? 0} selected candidate${bulk?.ids.length === 1 ? '' : 's'}. The change is written to the audit log.`}
        footer={<><Button variant="outline" onClick={() => setBulk(null)}>Cancel</Button><Button variant="dark" disabled={!choice} onClick={applyBulk}>Apply</Button></>}>
        {bulk?.kind === 'counsellor' ? (
          <Field label="Counsellor" htmlFor="bulk-counsellor"><Select id="bulk-counsellor" value={choice} onChange={(e) => setChoice(e.target.value)}><option value="">Select a counsellor</option>{db.counsellors.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}<option value="none">Unassigned</option></Select></Field>
        ) : (
          <Field label="Tag" htmlFor="bulk-tag" hint="Lifecycle tags such as payment, assessment and security status are derived from verified state and cannot be set by hand."><Select id="bulk-tag" value={choice} onChange={(e) => setChoice(e.target.value)}><option value="">Select a tag</option>{manualTags.map((t) => <option key={t.key} value={t.key}>{t.label} ({t.group})</option>)}</Select></Field>
        )}
      </Dialog>
    </div>
  );
}
