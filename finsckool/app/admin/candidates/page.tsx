'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpRight, SlidersHorizontal, Tag as TagIcon, UserCog } from 'lucide-react';
import type { Note, Student } from '@/types';
import { Button, DefList, Dialog, Drawer, Field, Input, PageHeader, PageSkeleton, SampleDataNote, Select, StatusBadge, Textarea, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter, type TableView } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { addNote, setTags, updateStudent } from '@/services/mock/actions';
import { DERIVED_TAGS } from '@/features/crm/tags';
import { ScorePill, SOURCE_LABEL, counsellorName, tagMeta } from '@/components/dashboard/admin-core-shared';
import { Initials, TYPE_SHORT, TagList, listTags } from '@/components/admin/candidates/shared';
import { fmtDate, fmtDateTime, relTime } from '@/lib/utils';

const opt = (values: string[], label: (v: string) => string = (v) => v) => values.map((v) => ({ value: v, label: label(v) }));
const pretty = (v: string) => v.charAt(0) + v.slice(1).toLowerCase().replace(/_/g, ' ');

const VIEWS: (TableView & { title: string; description: string })[] = [
  { id: 'all', label: 'All candidates', title: 'All Candidates', description: 'Every registered candidate with payment, assessment and security status.' },
  { id: 'registrations', label: 'Registrations', title: 'Registrations', description: 'Registered candidates who have not completed the assessment fee payment.', filters: { payment: 'PENDING' } },
  { id: 'paid', label: 'Paid', title: 'Paid Candidates', description: 'Candidates whose assessment fee was verified by the server.', filters: { payment: 'SUCCESS' } },
  { id: 'pending', label: 'Pending assessment', title: 'Pending Assessments', description: 'Paid candidates with open access who have not started the assessment.', filters: { assessment: 'AVAILABLE' } },
  { id: 'completed', label: 'Completed', title: 'Completed Assessments', description: 'Candidates who have submitted the assessment.', filters: { assessment: 'COMPLETED' } },
];
type Advanced = { type: string; counsellor: string; stage: string; source: string; category: string; tag: string; city: string; scoreMin: string; scoreMax: string };
const NO_ADVANCED: Advanced = { type: '', counsellor: '', stage: '', source: '', category: '', tag: '', city: '', scoreMin: '', scoreMax: '' };

export default function CandidatesPage() {
  const db = useDemo();
  const router = useRouter();
  const params = useSearchParams();
  const actor = useActor();
  const toast = useToast();
  const viewParam = params.get('view') ?? 'all';
  const view = VIEWS.find((v) => v.id === viewParam) ?? VIEWS[0];
  const [bulk, setBulk] = React.useState<{ kind: 'tag-add' | 'tag-remove' | 'counsellor'; ids: string[]; clear: () => void } | null>(null);
  const [choice, setChoice] = React.useState('');
  const [advOpen, setAdvOpen] = React.useState(false);
  const [adv, setAdv] = React.useState<Advanced>(NO_ADVANCED);
  const [draft, setDraft] = React.useState<Advanced>(NO_ADVANCED);
  const [quickId, setQuickId] = React.useState<string | null>(null);
  const [note, setNote] = React.useState('');

  if (!db) return <PageSkeleton />;
  const cats = [...db.settings.assessment.categories].sort((a, b) => b.min - a.min);
  const catOf = (s: Student) => (s.scorePct == null ? undefined : (cats.find((c) => s.scorePct! >= c.min) ?? cats[cats.length - 1]).key);
  const manualTags = db.tags.filter((t) => !DERIVED_TAGS.has(t.key));
  const advCount = Object.values(adv).filter(Boolean).length;
  const rows = db.students.filter((s) => {
    if (adv.type && s.candidateType !== adv.type) return false;
    if (adv.counsellor && (s.counsellorId ?? 'none') !== adv.counsellor) return false;
    if (adv.stage && s.crmStage !== adv.stage) return false;
    if (adv.source && s.leadSource !== adv.source) return false;
    if (adv.category && catOf(s) !== adv.category) return false;
    if (adv.tag && !s.tags.includes(adv.tag)) return false;
    if (adv.city && !s.city.toLowerCase().includes(adv.city.trim().toLowerCase())) return false;
    if (adv.scoreMin && (s.scorePct == null || s.scorePct < Number(adv.scoreMin))) return false;
    if (adv.scoreMax && (s.scorePct == null || s.scorePct > Number(adv.scoreMax))) return false;
    return true;
  });
  const quick = quickId ? db.students.find((s) => s.id === quickId) ?? null : null;
  const muted = 'whitespace-nowrap text-ink-700';

  const columns: Column<Student>[] = [
    { key: 'id', header: 'Candidate ID', locked: true, sort: (s) => s.id, csv: (s) => s.id, cell: (s) => <span className="tabular whitespace-nowrap text-[12.5px] text-ink-500">{s.id}</span> },
    { key: 'name', header: 'Name', locked: true, sort: (s) => s.name, csv: (s) => s.name, cell: (s) => <Link href={`/admin/candidates/${s.id}`} onClick={(e) => e.stopPropagation()} className="whitespace-nowrap font-medium text-ink-900 hover:underline">{s.name}</Link> },
    { key: 'type', header: 'Type', sort: (s) => s.candidateType, csv: (s) => TYPE_SHORT[s.candidateType], cell: (s) => <span className={muted}>{TYPE_SHORT[s.candidateType]}</span> },
    { key: 'domain', header: 'Career domain', sort: (s) => s.domains[0] ?? '', csv: (s) => s.domains.join(' | '), cell: (s) => <span className={muted} title={s.domains.join(', ')}>{s.domains[0] ?? '—'}{s.domains.length > 1 && <span className="text-ink-400"> +{s.domains.length - 1}</span>}</span> },
    { key: 'payment', header: 'Payment', sort: (s) => s.paymentStatus, csv: (s) => s.paymentStatus, cell: (s) => <StatusBadge status={s.paymentStatus} /> },
    { key: 'assessment', header: 'Assessment', sort: (s) => s.assessmentStatus, csv: (s) => s.assessmentStatus, cell: (s) => <StatusBadge status={s.assessmentStatus} /> },
    { key: 'score', header: 'Score', align: 'right', sort: (s) => s.scorePct ?? -1, csv: (s) => s.scorePct ?? '', cell: (s) => <ScorePill pct={s.scorePct} /> },
    { key: 'security', header: 'Security', sort: (s) => s.securityStatus, csv: (s) => s.securityStatus, cell: (s) => <StatusBadge status={s.securityStatus} /> },
    { key: 'counsellor', header: 'Counsellor', sort: (s) => counsellorName(db, s.counsellorId) ?? '', csv: (s) => counsellorName(db, s.counsellorId) ?? '', cell: (s) => <span className={muted}>{counsellorName(db, s.counsellorId) ?? <span className="text-ink-400">Unassigned</span>}</span> },
    { key: 'email', header: 'Email', sort: (s) => s.email, csv: (s) => s.email, cell: (s) => <span className={muted}>{s.email}</span> },
    { key: 'phone', header: 'Phone', csv: (s) => s.phone, cell: (s) => <span className={`tabular ${muted}`}>{s.phone}</span> },
    { key: 'tags', header: 'Tags', csv: (s) => s.tags.join(' | '), cell: (s) => <TagList db={db} tags={listTags(s)} max={2} /> },
    { key: 'registered', header: 'Registered', sort: (s) => Date.parse(s.createdAt), csv: (s) => s.createdAt, cell: (s) => <span className="whitespace-nowrap text-ink-500">{fmtDate(s.createdAt)}</span> },
    { key: 'stage', header: 'CRM stage', defaultHidden: true, sort: (s) => db.crmStages.indexOf(s.crmStage), csv: (s) => s.crmStage, cell: (s) => <span className={muted}>{s.crmStage}</span> },
    { key: 'city', header: 'City', defaultHidden: true, sort: (s) => s.city, csv: (s) => s.city, cell: (s) => <span className={muted}>{s.city}</span> },
    { key: 'qualification', header: 'Qualification', defaultHidden: true, sort: (s) => s.qualification, csv: (s) => s.qualification, cell: (s) => <span className={muted}>{s.qualification}</span> },
    { key: 'exp', header: 'Experience', defaultHidden: true, align: 'right', sort: (s) => s.experienceYears ?? -1, csv: (s) => s.experienceYears ?? '', cell: (s) => <span className="tabular text-ink-700">{s.experienceYears != null ? `${s.experienceYears} yr` : '—'}</span> },
    { key: 'source', header: 'Lead source', defaultHidden: true, sort: (s) => s.leadSource, csv: (s) => SOURCE_LABEL[s.leadSource], cell: (s) => <span className={muted}>{SOURCE_LABEL[s.leadSource]}</span> },
    { key: 'activity', header: 'Last activity', defaultHidden: true, sort: (s) => Date.parse(s.lastActivityAt), csv: (s) => s.lastActivityAt, cell: (s) => <span className="whitespace-nowrap text-ink-500">{relTime(s.lastActivityAt)}</span> },
    { key: 'actions', header: '', locked: true, cell: (s) => <button type="button" className="link whitespace-nowrap text-[13px]" data-testid="quick-actions" onClick={(e) => { e.stopPropagation(); setNote(''); setQuickId(s.id); }}>Quick actions</button> },
  ];

  const filters: Filter<Student>[] = [
    { key: 'payment', label: 'Payment', options: opt(['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'], pretty), get: (s) => s.paymentStatus },
    { key: 'assessment', label: 'Assessment', options: opt(['NOT_AVAILABLE', 'AVAILABLE', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED'], pretty), get: (s) => s.assessmentStatus },
    { key: 'security', label: 'Security', options: opt(['CLEAR', 'UNDER_REVIEW', 'REVIEW_COMPLETED', 'INVALIDATED'], pretty), get: (s) => s.securityStatus },
  ];

  const openBulk = (kind: 'tag-add' | 'tag-remove' | 'counsellor', ids: string[], clear: () => void) => { setChoice(''); setBulk({ kind, ids, clear }); };
  const applyBulk = () => {
    if (!bulk || !choice) return;
    const n = `${bulk.ids.length} candidate${bulk.ids.length === 1 ? '' : 's'}`;
    if (bulk.kind === 'counsellor') {
      bulk.ids.forEach((id) => updateStudent(id, { counsellorId: choice === 'none' ? undefined : choice }, actor, 'COUNSELLOR_ASSIGNED'));
      toast({ tone: 'success', title: 'Counsellor updated', description: `${n} ${choice === 'none' ? 'unassigned' : `assigned to ${counsellorName(db, choice)}`}.` });
    } else {
      setTags(bulk.ids, choice, bulk.kind === 'tag-add', actor, 'Bulk update from the candidate list');
      toast({ tone: 'success', title: bulk.kind === 'tag-add' ? 'Tag added' : 'Tag removed', description: `${tagMeta(db, choice).label} ${bulk.kind === 'tag-add' ? 'added to' : 'removed from'} ${n}.` });
    }
    bulk.clear(); setBulk(null);
  };
  const changeView = (id: string) => {
    if (id === viewParam || !VIEWS.some((v) => v.id === id)) return;
    router.replace(id === 'all' ? '/admin/candidates' : `/admin/candidates?view=${id}`, { scroll: false });
  };

  return (
    <div>
      <PageHeader title={view.title} description={view.description} />
      <div className="panel overflow-hidden" data-testid="candidates-table">
        <DataTable rows={rows} columns={columns} rowKey={(s) => s.id} search={(s) => `${s.name} ${s.id} ${s.email} ${s.phone} ${s.city} ${s.company ?? ''} ${s.college ?? ''}`} searchPlaceholder="Search name, ID, email, phone"
          filters={filters} views={VIEWS} initialView={view.id} onViewChange={changeView} storageKey="fsk_admin_candidates" dateOf={(s) => s.createdAt} dateLabel="Registered"
          pageSize={25} selectable exportName="finsckool-candidates" onRowClick={(s) => router.push(`/admin/candidates/${s.id}`)} initialSort={{ key: 'registered', dir: 'desc' }}
          emptyTitle="No candidates match" emptyDescription="Clear the search or filters to see all candidates."
          toolbar={<Button variant="outline" size="sm" onClick={() => { setDraft(adv); setAdvOpen(true); }} data-testid="advanced-filters" className={advCount ? 'border-ink-900' : ''}><SlidersHorizontal className="h-3.5 w-3.5" />More filters{advCount > 0 && ` (${advCount})`}</Button>}
          bulkActions={(ids, clear) => (<>
            <Button variant="outline" size="sm" onClick={() => openBulk('tag-add', ids, clear)} data-testid="bulk-tag"><TagIcon className="h-3.5 w-3.5" />Add tag</Button>
            <Button variant="outline" size="sm" onClick={() => openBulk('tag-remove', ids, clear)}>Remove tag</Button>
            <Button variant="outline" size="sm" onClick={() => openBulk('counsellor', ids, clear)} data-testid="bulk-assign"><UserCog className="h-3.5 w-3.5" />Assign counsellor</Button>
          </>)} />
      </div>
      <SampleDataNote className="mt-3" />

      <Drawer open={advOpen} onClose={() => setAdvOpen(false)} title="More filters" description="Combined with the search, view and filters above the table."
        footer={<><Button variant="ghost" onClick={() => { setAdv(NO_ADVANCED); setDraft(NO_ADVANCED); setAdvOpen(false); }}>Reset</Button><Button variant="dark" onClick={() => { setAdv(draft); setAdvOpen(false); }} data-testid="apply-filters">Apply filters</Button></>}>
        <div className="space-y-4">
          <Field label="Candidate type" htmlFor="af-type"><Select id="af-type" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })}><option value="">Any type</option>{Object.entries(TYPE_SHORT).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Counsellor" htmlFor="af-counsellor"><Select id="af-counsellor" value={draft.counsellor} onChange={(e) => setDraft({ ...draft, counsellor: e.target.value })}><option value="">Any counsellor</option><option value="none">Unassigned</option>{db.counsellors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="CRM stage" htmlFor="af-stage"><Select id="af-stage" value={draft.stage} onChange={(e) => setDraft({ ...draft, stage: e.target.value })}><option value="">Any stage</option>{db.crmStages.map((s) => <option key={s}>{s}</option>)}</Select></Field>
          <Field label="Lead source" htmlFor="af-source"><Select id="af-source" value={draft.source} onChange={(e) => setDraft({ ...draft, source: e.target.value })}><option value="">Any source</option>{Object.entries(SOURCE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Result category" htmlFor="af-cat"><Select id="af-cat" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}><option value="">Any category</option>{cats.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</Select></Field>
          <Field label="Tag" htmlFor="af-tag"><Select id="af-tag" value={draft.tag} onChange={(e) => setDraft({ ...draft, tag: e.target.value })}><option value="">Any tag</option>{db.tags.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}</Select></Field>
          <Field label="City" htmlFor="af-city"><Input id="af-city" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} placeholder="For example Mumbai" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Score from (%)" htmlFor="af-min"><Input id="af-min" type="number" min={0} max={100} value={draft.scoreMin} onChange={(e) => setDraft({ ...draft, scoreMin: e.target.value })} /></Field>
            <Field label="Score to (%)" htmlFor="af-max"><Input id="af-max" type="number" min={0} max={100} value={draft.scoreMax} onChange={(e) => setDraft({ ...draft, scoreMax: e.target.value })} /></Field>
          </div>
        </div>
      </Drawer>

      <Drawer open={!!quick} onClose={() => setQuickId(null)} title={quick?.name ?? 'Candidate'} description={quick ? <span className="tabular">{quick.id}</span> : undefined}
        footer={quick && <Link href={`/admin/candidates/${quick.id}`} className={buttonClass('dark', 'md')}>Open full profile<ArrowUpRight className="h-4 w-4" /></Link>}>
        {quick && (
          <div className="space-y-5" data-testid="quick-drawer">
            <div className="flex items-center gap-3"><Initials name={quick.name} /><div className="min-w-0 text-[13px]"><p className="truncate text-ink-900">{quick.email}</p><p className="tabular text-ink-500">+91 {quick.phone} · {quick.city}</p></div></div>
            <DefList items={[
              ['Payment', <StatusBadge key="p" status={quick.paymentStatus} />], ['Assessment', <StatusBadge key="a" status={quick.assessmentStatus} />],
              ['Score', <ScorePill key="s" pct={quick.scorePct} />], ['Security', <StatusBadge key="x" status={quick.securityStatus} />],
              ['Access expires', quick.access ? fmtDateTime(quick.access.expiry) : '—'], ['Last activity', relTime(quick.lastActivityAt)],
            ]} />
            <Field label="Assigned counsellor" htmlFor="qa-counsellor"><Select id="qa-counsellor" value={quick.counsellorId ?? ''} onChange={(e) => { updateStudent(quick.id, { counsellorId: e.target.value || undefined }, actor, 'COUNSELLOR_ASSIGNED'); toast({ tone: 'success', title: 'Counsellor updated' }); }}><option value="">Unassigned</option>{db.counsellors.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
            <Field label="Priority" htmlFor="qa-priority"><Select id="qa-priority" value={quick.priority} onChange={(e) => { updateStudent(quick.id, { priority: e.target.value as Student['priority'] }, actor, 'PRIORITY_CHANGED'); toast({ tone: 'success', title: 'Priority updated' }); }}>{['LOW', 'MEDIUM', 'HIGH'].map((p) => <option key={p} value={p}>{pretty(p)}</option>)}</Select></Field>
            <Field label="Add a note" htmlFor="qa-note" hint="Visible to staff only.">
              <Textarea id="qa-note" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What was discussed or decided?" />
            </Field>
            <Button variant="outline" size="sm" disabled={note.trim().length < 3} onClick={() => { addNote(quick.id, 'NOTE' as Note['kind'], note.trim(), actor); setNote(''); toast({ tone: 'success', title: 'Note added' }); }}>Save note</Button>
            <div><p className="label mb-1.5">Tags</p><TagList db={db} tags={listTags(quick)} max={12} wrap /></div>
          </div>
        )}
      </Drawer>

      <Dialog open={!!bulk} onClose={() => setBulk(null)} size="sm" title={bulk?.kind === 'counsellor' ? 'Assign counsellor' : bulk?.kind === 'tag-add' ? 'Add tag' : 'Remove tag'} description={`Applies to ${bulk?.ids.length ?? 0} selected candidate${bulk?.ids.length === 1 ? '' : 's'}. The change is written to the audit log.`}
        footer={<><Button variant="outline" onClick={() => setBulk(null)}>Cancel</Button><Button variant="dark" disabled={!choice} onClick={applyBulk}>Apply</Button></>}>
        {bulk?.kind === 'counsellor' ? (
          <Field label="Counsellor" htmlFor="bulk-counsellor"><Select id="bulk-counsellor" value={choice} onChange={(e) => setChoice(e.target.value)}><option value="">Select a counsellor</option>{db.counsellors.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}<option value="none">Unassigned</option></Select></Field>
        ) : (
          <Field label="Tag" htmlFor="bulk-tag" hint="Lifecycle tags are derived from verified records and cannot be set by hand."><Select id="bulk-tag" value={choice} onChange={(e) => setChoice(e.target.value)}><option value="">Select a tag</option>{manualTags.map((t) => <option key={t.key} value={t.key}>{t.label} ({t.group})</option>)}</Select></Field>
        )}
      </Dialog>
    </div>
  );
}
