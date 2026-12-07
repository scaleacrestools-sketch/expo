'use client';
import * as React from 'react';
import Link from 'next/link';
import { Archive, ArchiveRestore, BookOpen, Bot, Check, CheckCircle2, Copy, Download, Eye, EyeOff, FileUp, History, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Blueprint, Difficulty, Question } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, Dialog, EmptyState, PageHeader, PageSkeleton, StatCard, StatusBadge, Tabs, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { allocate, eligible, generatePaper } from '@/features/assessments/engine';
import { ALL_SUBJECTS, DIFF_LABEL, DIFF_TONE, TYPE_LABEL, dedupeKey, useQuestionBank } from '@/features/questions/use-question-bank';
import { deleteQuestions, patchQuestions, saveQuestion } from '@/services/mock/actions';
import { addQuestions } from '@/services/mock/actions-content';
import { cn, downloadFile, fmtDate, fmtDateTime, toCsv } from '@/lib/utils';
import { QuestionView } from './question-view';
import { QuestionFormDialog, emptyForm, formFromQuestion, textToTable, type QuestionDraftForm } from './question-form';
import { ImportDialog, questionToCsvRow, type ImportRow } from './import-dialog';

const TABS = ['questions', 'archived', 'coverage'] as const;
const DIFFS: Difficulty[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const SOURCE_LABEL: Record<string, string> = { SEED: 'Seed bank', MANUAL: 'Manual', AI: 'AI generated', IMPORT: 'Imported' };
const SOURCE_TONE = { SEED: 'slate', MANUAL: 'blue', AI: 'purple', IMPORT: 'indigo' } as const;
const newId = (p: string) => `Q-${p}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
const DAY = 86_400_000;
const ageBucket = (iso: string) => { const d = Date.now() - Date.parse(iso); return d <= 7 * DAY ? '7' : d <= 30 * DAY ? '30' : 'older'; };

type Editing = { mode: 'create' | 'edit' | 'duplicate'; form: QuestionDraftForm; q?: Question };

function Coverage({ blueprints, questions }: { blueprints: Blueprint[]; questions: Question[] }) {
  const active = questions.filter((q) => !q.archived);
  const bySubject = ALL_SUBJECTS.map((s) => {
    const all = active.filter((q) => q.subject === s);
    return { s, total: all.length, ready: all.filter((q) => q.published && q.reviewStatus === 'APPROVED').length, pending: all.filter((q) => q.reviewStatus === 'PENDING').length };
  }).filter((r) => r.total > 0);
  const extra = [...new Set(active.map((q) => q.subject))].filter((s) => !ALL_SUBJECTS.includes(s));
  return (
    <div className="space-y-5">
      <Alert tone="info" title="What coverage means">A question counts towards coverage only when it is approved, published and not archived. In this preview the live examination draws from the server seed bank, so questions you add here appear in coverage and the sample paper, and go live once the production database is connected.</Alert>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {blueprints.map((bp) => {
          const pool = eligible(questions, bp.audience);
          const weights = DIFFS.map((d) => bp.difficulty[d]);
          let ok = true; let message = '';
          try { generatePaper(questions, bp, 1); } catch (e) { ok = false; message = e instanceof Error ? e.message : 'Not enough questions.'; }
          return (
            <Card key={bp.id} className="min-w-0">
              <CardHeader title={`Blueprint: ${bp.name}`} description="Required by the blueprint versus available in the bank." action={ok ? <Badge tone="green" dot>Paper can be generated</Badge> : <Badge tone="red" dot>Coverage gap</Badge>} />
              <CardBody className="pt-3">
                {!ok && <Alert tone="error" className="mb-3">{message}</Alert>}
                <div className="scroll-thin overflow-x-auto">
                  <table className="w-full min-w-[480px] border-collapse text-sm" data-testid={`coverage-${bp.audience}`}>
                    <thead><tr className="border-b border-line"><th className="th pl-0">Subject</th>{DIFFS.map((d) => <th key={d} className="th text-right">{DIFF_LABEL[d]}</th>)}<th className="th pr-0 text-right">Total</th></tr></thead>
                    <tbody className="divide-y divide-line">
                      {bp.subjects.map((s) => {
                        const quota = allocate(s.count, weights);
                        const inSubj = pool.filter((q) => q.subject === s.subject);
                        return (
                          <tr key={s.subject}>
                            <td className="td pl-0 font-medium text-ink-900">{s.subject}</td>
                            {DIFFS.map((d, i) => { const have = inSubj.filter((q) => q.difficulty === d).length; return <td key={d} className="td tabular whitespace-nowrap text-right"><span className={cn(have < quota[i] ? 'font-semibold text-warning' : 'text-ink-900')}>{have}</span><span className="text-ink-400"> / {quota[i]}</span></td>; })}
                            <td className="td tabular whitespace-nowrap pr-0 text-right"><span className={cn('font-semibold', inSubj.length < s.count ? 'text-danger' : 'text-success')}>{inSubj.length}</span><span className="text-ink-400"> / {s.count}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-ink-400">Available / required. Amber means a difficulty band is short and is back-filled from the same subject. Red means the subject quota cannot be met.</p>
              </CardBody>
            </Card>
          );
        })}
      </div>
      <Card>
        <CardHeader title="Bank composition by subject" description="All active questions, including subjects that are not part of a blueprint yet." />
        <CardBody className="space-y-3 pt-3">
          {bySubject.map((r) => (
            <div key={r.s} className="grid items-center gap-2 sm:grid-cols-[minmax(0,260px)_1fr_auto]">
              <p className="truncate text-sm text-ink-900">{r.s}</p>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-line" role="img" aria-label={`${r.ready} published, ${r.pending} pending review, ${r.total} total`}>
                <div className="bg-success" style={{ width: `${(r.ready / Math.max(...bySubject.map((x) => x.total))) * 100}%` }} /><div className="bg-warning" style={{ width: `${(r.pending / Math.max(...bySubject.map((x) => x.total))) * 100}%` }} /><div className="bg-ink-300" style={{ width: `${((r.total - r.ready - r.pending) / Math.max(...bySubject.map((x) => x.total))) * 100}%` }} />
              </div>
              <p className="tabular text-right text-[13px] text-ink-500"><span className="font-semibold text-ink-900">{r.ready}</span> published · {r.pending} pending · {r.total} total</p>
            </div>
          ))}
          {extra.length > 0 && <p className="text-xs text-ink-400">Other subjects in the bank: {extra.join(', ')}</p>}
          <div className="flex flex-wrap gap-4 border-t border-line pt-3 text-xs text-ink-500"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" />Approved and published</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-warning" />Pending review</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ink-300" />Unpublished or rejected</span></div>
        </CardBody>
      </Card>
    </div>
  );
}

export default function QuestionBankPage() {
  const { db, loaded, loading, error, retry } = useQuestionBank();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [viewId, setViewId] = React.useState<string | null>(null);
  const [historyId, setHistoryId] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState<Editing | null>(null);
  const [importing, setImporting] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState<{ ids: string[]; clear?: () => void } | null>(null);
  const [candidateView, setCandidateView] = React.useState(false);

  const questions = React.useMemo(() => db?.questions ?? [], [db]);
  const rows = React.useMemo(() => questions.filter((q) => (tab === 'archived' ? q.archived : !q.archived)), [questions, tab]);
  const existingKeys = React.useMemo(() => questions.map(dedupeKey), [questions]);
  if (!db) return <PageSkeleton />;

  const active = questions.filter((q) => !q.archived);
  const viewing = viewId ? questions.find((q) => q.id === viewId) : undefined;
  const historyOf = historyId ? questions.find((q) => q.id === historyId) : undefined;
  const byId = (ids: string[]) => questions.filter((q) => ids.includes(q.id));

  const bulk = (ids: string[], action: 'approve' | 'reject' | 'publish' | 'unpublish' | 'archive' | 'restore', clear?: () => void) => {
    const sel = byId(ids);
    if (action === 'publish') {
      const ok = sel.filter((q) => q.reviewStatus === 'APPROVED' && !q.archived);
      if (ok.length) patchQuestions(ok.map((q) => q.id), { published: true }, actor, 'Published');
      const skipped = sel.length - ok.length;
      toast({ tone: ok.length ? 'success' : 'warning', title: ok.length ? `${ok.length} question${ok.length === 1 ? '' : 's'} published` : 'Nothing was published', description: skipped ? `${skipped} skipped: only approved, active questions can be published.` : undefined });
    } else {
      const map = {
        approve: [{ reviewStatus: 'APPROVED' as const }, 'Approved after review', 'approved'], reject: [{ reviewStatus: 'REJECTED' as const, published: false }, 'Rejected in review', 'rejected and unpublished'],
        unpublish: [{ published: false }, 'Unpublished', 'unpublished'], archive: [{ archived: true, published: false }, 'Archived', 'archived and unpublished'], restore: [{ archived: false }, 'Restored from archive', 'restored'],
      } as const;
      const [patch, change, word] = map[action];
      patchQuestions(ids, patch, actor, change);
      toast({ tone: 'success', title: `${ids.length} question${ids.length === 1 ? '' : 's'} ${word}`, description: action === 'approve' ? 'Approved questions stay unpublished until you publish them.' : undefined });
    }
    clear?.();
  };

  const onSave = (f: QuestionDraftForm, change: string) => {
    if (!editing) return;
    const base = { text: f.text, type: f.type, options: f.options, correct: f.correct, explanation: f.explanation, subject: f.subject, topic: f.topic, subtopic: f.subtopic || undefined, difficulty: f.difficulty, marks: f.marks, estSeconds: f.estSeconds, audience: f.audience, table: textToTable(f.tableText), reviewStatus: f.reviewStatus, published: f.reviewStatus === 'APPROVED' && f.published };
    if (editing.mode === 'edit' && editing.q) {
      saveQuestion({ ...editing.q, ...base }, actor, change || 'Edited');
      toast({ tone: 'success', title: `Saved as version ${editing.q.version + 1}`, description: 'Completed attempts keep the version they were taken on.' });
    } else {
      const at = new Date().toISOString();
      const id = newId('MAN');
      saveQuestion({ ...base, id, version: 1, source: 'MANUAL', createdAt: at, updatedAt: at }, actor, change || (editing.mode === 'duplicate' ? `Duplicated from ${editing.q?.id}` : 'Created manually'));
      toast({ tone: 'success', title: 'Question created', description: base.published ? 'It is approved and published.' : 'It is unpublished until approved and published.' });
    }
    setEditing(null);
  };

  const onImport = (valid: ImportRow[], fileName: string) => {
    const at = new Date().toISOString();
    addQuestions(valid.map((r) => ({ ...r.question!, id: newId('IMP'), version: 1, createdAt: at, updatedAt: at, sourceDoc: fileName })), actor, 'QUESTIONS_IMPORTED', `${valid.length} question(s) imported from ${fileName}`);
    setImporting(false);
    toast({ tone: 'success', title: `${valid.length} question${valid.length === 1 ? '' : 's'} imported`, description: 'Saved as pending review and unpublished.' });
  };

  const exportAll = () => downloadFile(`finsckool-question-bank-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows.map(questionToCsvRow)));

  const columns: Column<Question>[] = [
    { key: 'id', header: 'ID', sort: (q) => q.id, cell: (q) => <div><span className="tabular whitespace-nowrap text-[12px] text-ink-700">{q.id}</span><span className="tabular block whitespace-nowrap text-[11px] text-ink-400">v{q.version} · {fmtDate(q.updatedAt)}</span></div> },
    { key: 'text', header: 'Question', sort: (q) => q.text, className: 'max-w-[340px] whitespace-normal', cell: (q) => (
      <div className="min-w-[220px]"><p className="line-clamp-2 text-[13px] font-medium leading-snug text-ink-900">{q.text}</p><p className="mt-0.5 text-[11px] text-ink-400">{TYPE_LABEL[q.type]} · {q.topic}</p></div>
    ) },
    { key: 'subject', header: 'Subject', sort: (q) => q.subject, className: 'max-w-[170px] whitespace-normal', cell: (q) => <span className="text-[13px] leading-snug">{q.subject}</span> },
    { key: 'difficulty', header: 'Difficulty', sort: (q) => DIFFS.indexOf(q.difficulty), csv: (q) => q.difficulty, cell: (q) => <Badge tone={DIFF_TONE[q.difficulty]}>{DIFF_LABEL[q.difficulty]}</Badge> },
    { key: 'source', header: 'Source', sort: (q) => q.source, cell: (q) => <Badge tone={SOURCE_TONE[q.source]}>{SOURCE_LABEL[q.source]}</Badge> },
    { key: 'status', header: 'Status', sort: (q) => `${q.reviewStatus}${q.published ? 1 : 0}`, csv: (q) => `${q.reviewStatus}${q.published ? ' / PUBLISHED' : ' / UNPUBLISHED'}`, cell: (q) => (
      <div className="flex flex-col items-start gap-1"><StatusBadge status={q.reviewStatus} label={q.reviewStatus === 'PENDING' ? 'Pending review' : undefined} />{q.published ? <Badge tone="green" dot>Published</Badge> : <Badge tone="slate">Unpublished</Badge>}</div>
    ) },
    { key: 'actions', header: '', cell: (q) => (
      <div className="flex justify-end gap-0.5" onClick={(e) => e.stopPropagation()}>
        <button aria-label={`Edit ${q.id}`} title="Edit" onClick={() => setEditing({ mode: 'edit', form: formFromQuestion(q), q })} className="rounded-md p-1.5 text-ink-400 hover:bg-surface hover:text-ink"><Pencil className="h-3.5 w-3.5" /></button>
        <button aria-label={`Duplicate ${q.id}`} title="Duplicate" onClick={() => setEditing({ mode: 'duplicate', form: { ...formFromQuestion(q), reviewStatus: 'PENDING', published: false }, q })} className="rounded-md p-1.5 text-ink-400 hover:bg-surface hover:text-ink"><Copy className="h-3.5 w-3.5" /></button>
        <button aria-label={`Version history of ${q.id}`} title="Version history" onClick={() => setHistoryId(q.id)} className="rounded-md p-1.5 text-ink-400 hover:bg-surface hover:text-ink"><History className="h-3.5 w-3.5" /></button>
      </div>
    ) },
  ];
  const opt = (vals: string[], label: (v: string) => string = (v) => v) => vals.map((v) => ({ value: v, label: label(v) }));
  const filters: Filter<Question>[] = [
    { key: 'subject', label: 'Subject', options: opt([...new Set(rows.map((q) => q.subject))].sort()), get: (q) => q.subject },
    { key: 'topic', label: 'Topic', options: opt([...new Set(rows.map((q) => q.topic))].sort()), get: (q) => q.topic },
    { key: 'difficulty', label: 'Difficulty', options: opt(DIFFS, (d) => DIFF_LABEL[d]), get: (q) => q.difficulty },
    { key: 'type', label: 'Type', options: opt(Object.keys(TYPE_LABEL), (t) => TYPE_LABEL[t]), get: (q) => q.type },
    { key: 'audience', label: 'Audience', options: [{ value: 'ALL', label: 'All candidates' }, { value: 'FRESHER', label: 'Freshers' }, { value: 'PROFESSIONAL', label: 'Professionals' }], get: (q) => q.audience },
    { key: 'source', label: 'Source', options: opt(Object.keys(SOURCE_LABEL), (s) => SOURCE_LABEL[s]), get: (q) => q.source },
    { key: 'review', label: 'Approval', options: [{ value: 'PENDING', label: 'Pending review' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }], get: (q) => q.reviewStatus },
    { key: 'published', label: 'Published', options: [{ value: 'yes', label: 'Published' }, { value: 'no', label: 'Unpublished' }], get: (q) => (q.published ? 'yes' : 'no') },
    { key: 'created', label: 'Created', options: [{ value: '7', label: 'Last 7 days' }, { value: '30', label: '8 to 30 days ago' }, { value: 'older', label: 'Older than 30 days' }], get: (q) => ageBucket(q.createdAt) },
  ];

  return (
    <div>
      <PageHeader eyebrow="Assessment Management" title="Question bank" description="Create, review, version and publish examination questions. Only approved and published questions can be drawn into a candidate paper."
        actions={<>
          <Button variant="outline" onClick={exportAll} disabled={!rows.length}><Download className="h-4 w-4" />Export all</Button>
          <Button variant="outline" onClick={() => setImporting(true)} disabled={!loaded} data-testid="open-import"><FileUp className="h-4 w-4" />Import</Button>
          <Link href="/admin/ai-generator" className={buttonClass('outline')}><Bot className="h-4 w-4" />Generate with AI</Link>
          <Button variant="primary" onClick={() => setEditing({ mode: 'create', form: emptyForm(db.settings.assessment.marksPerQuestion) })} disabled={!loaded} data-testid="new-question"><Plus className="h-4 w-4" />New question</Button>
        </>} />

      {error && <Alert tone="error" className="mb-5" title="The question bank could not be loaded">{error} <button className="font-semibold underline" onClick={retry}>Try again</button></Alert>}

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Active questions" value={loaded ? active.length : '…'} icon={BookOpen} />
        <StatCard label="Approved and published" value={loaded ? active.filter((q) => q.published && q.reviewStatus === 'APPROVED').length : '…'} icon={CheckCircle2} tone="green" />
        <StatCard label="Pending review" value={loaded ? active.filter((q) => q.reviewStatus === 'PENDING').length : '…'} icon={Eye} tone="brand" />
        <StatCard label="AI generated" value={loaded ? active.filter((q) => q.source === 'AI').length : '…'} icon={Bot} tone="purple" hint={`${active.filter((q) => q.source === 'AI' && !q.published).length} unpublished`} />
        <StatCard label="Archived" value={loaded ? questions.length - active.length : '…'} icon={Archive} />
      </div>

      <Tabs className="mb-5" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[
        { value: 'questions', label: 'Questions', count: active.length }, { value: 'archived', label: 'Archived', count: questions.length - active.length }, { value: 'coverage', label: 'Blueprint coverage' },
      ]} />

      {loading && !loaded ? <PageSkeleton /> : tab === 'coverage' ? <Coverage blueprints={db.blueprints} questions={questions} /> : (
        <Card className="overflow-hidden">
          <DataTable<Question> key={tab} rows={rows} columns={columns} rowKey={(q) => q.id} filters={filters} selectable pageSize={10} exportName="question-bank-view"
            search={(q) => `${q.id} ${q.text} ${q.topic} ${q.subtopic ?? ''} ${q.subject} ${q.explanation}`} searchPlaceholder="Search text, topic or ID…"
            onRowClick={(q) => { setCandidateView(false); setViewId(q.id); }}
            emptyTitle={tab === 'archived' ? 'No archived questions' : 'No questions yet'} emptyDescription="Try changing the search or filters."
            bulkActions={(ids, clear) => tab === 'archived' ? (<>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'restore', clear)}><ArchiveRestore className="h-3.5 w-3.5" />Restore</Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete({ ids, clear })}><Trash2 className="h-3.5 w-3.5" />Delete</Button>
            </>) : (<>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'approve', clear)} data-testid="bulk-approve"><Check className="h-3.5 w-3.5" />Approve</Button>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'reject', clear)}><X className="h-3.5 w-3.5" />Reject</Button>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'publish', clear)} data-testid="bulk-publish"><Eye className="h-3.5 w-3.5" />Publish</Button>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'unpublish', clear)}><EyeOff className="h-3.5 w-3.5" />Unpublish</Button>
              <select aria-label="Assign subject to selected questions" value="" className="field h-8 w-auto py-0 pr-7 text-[13px]"
                onChange={(e) => { if (!e.target.value) return; patchQuestions(ids, { subject: e.target.value }, actor, `Subject set to ${e.target.value}`); toast({ tone: 'success', title: `Subject updated on ${ids.length} question${ids.length === 1 ? '' : 's'}` }); clear(); }}>
                <option value="">Assign subject…</option>{ALL_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select aria-label="Set difficulty on selected questions" value="" className="field h-8 w-auto py-0 pr-7 text-[13px]"
                onChange={(e) => { if (!e.target.value) return; patchQuestions(ids, { difficulty: e.target.value as Difficulty }, actor, `Difficulty set to ${DIFF_LABEL[e.target.value]}`); toast({ tone: 'success', title: `Difficulty updated on ${ids.length} question${ids.length === 1 ? '' : 's'}` }); clear(); }}>
                <option value="">Set difficulty…</option>{DIFFS.map((d) => <option key={d} value={d}>{DIFF_LABEL[d]}</option>)}
              </select>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'archive', clear)}><Archive className="h-3.5 w-3.5" />Archive</Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete({ ids, clear })}><Trash2 className="h-3.5 w-3.5" />Delete</Button>
            </>)} />
        </Card>
      )}

      {/* Preview */}
      <Dialog open={!!viewing} onClose={() => setViewId(null)} size="lg" title={viewing ? `${viewing.id} · version ${viewing.version}` : ''} description={viewing ? `${SOURCE_LABEL[viewing.source]} · created ${fmtDate(viewing.createdAt)} · last modified ${fmtDateTime(viewing.updatedAt)}` : undefined}
        footer={viewing && (<>
          <Button variant="ghost" size="sm" className="mr-auto" onClick={() => setCandidateView((v) => !v)}>{candidateView ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}{candidateView ? 'Show answer key' : 'Candidate view'}</Button>
          {viewing.reviewStatus !== 'APPROVED' && <Button variant="outline" size="sm" onClick={() => bulk([viewing.id], 'approve')}><Check className="h-3.5 w-3.5" />Approve</Button>}
          {viewing.reviewStatus !== 'REJECTED' && <Button variant="outline" size="sm" onClick={() => bulk([viewing.id], 'reject')}><X className="h-3.5 w-3.5" />Reject</Button>}
          {viewing.published ? <Button variant="outline" size="sm" onClick={() => bulk([viewing.id], 'unpublish')}>Unpublish</Button> : <Button variant="outline" size="sm" disabled={viewing.reviewStatus !== 'APPROVED' || !!viewing.archived} title={viewing.reviewStatus !== 'APPROVED' ? 'Approve the question before publishing' : undefined} onClick={() => bulk([viewing.id], 'publish')}>Publish</Button>}
          <Button variant="dark" size="sm" onClick={() => { setEditing({ mode: 'edit', form: formFromQuestion(viewing), q: viewing }); setViewId(null); }}><Pencil className="h-3.5 w-3.5" />Edit</Button>
        </>)}>
        {viewing && (
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              <StatusBadge status={viewing.reviewStatus} label={viewing.reviewStatus === 'PENDING' ? 'Pending review' : undefined} />
              {viewing.published ? <Badge tone="green" dot>Published</Badge> : <Badge tone="slate">Unpublished</Badge>}
              {viewing.archived && <Badge tone="slate">Archived</Badge>}
              {viewing.aiStatus && <StatusBadge status={viewing.aiStatus} label={viewing.aiStatus === 'VALIDATED' ? 'Numeric answer validated' : viewing.aiStatus === 'GENERATED' ? 'AI generated' : undefined} />}
              <Badge tone="neutral">{viewing.audience === 'ALL' ? 'All candidates' : viewing.audience === 'FRESHER' ? 'Freshers' : 'Professionals'}</Badge>
            </div>
            <QuestionView q={viewing} showAnswers={!candidateView} />
            {candidateView && <p className="mt-3 text-xs text-ink-400">This is what a candidate sees. Options are shuffled per candidate and the answer key is never sent to the browser during a test.</p>}
          </div>
        )}
      </Dialog>

      {/* Version history */}
      <Dialog open={!!historyOf} onClose={() => setHistoryId(null)} title={historyOf ? `Version history · ${historyOf.id}` : ''} description="Edits create a new version. Completed attempts keep referring to the version they were taken on." size="md">
        {historyOf && ((historyOf.history ?? []).length ? (
          <ol className="space-y-3">
            {[...(historyOf.history ?? [])].reverse().map((h, i) => (
              <li key={i} className="flex gap-3">
                <span className="tabular mt-0.5 flex h-6 w-9 shrink-0 items-center justify-center rounded-md bg-surface text-[11px] font-semibold text-ink-700">v{h.version}</span>
                <div className="min-w-0"><p className="text-sm font-medium text-ink-900">{h.change}</p><p className="text-xs text-ink-400">{h.by} · {fmtDateTime(h.at)}</p></div>
              </li>
            ))}
          </ol>
        ) : <EmptyState title="No history recorded" />)}
      </Dialog>

      {editing && (
        <QuestionFormDialog open onClose={() => setEditing(null)} initial={editing.form} onSave={onSave}
          title={editing.mode === 'edit' ? `Edit ${editing.q?.id}` : editing.mode === 'duplicate' ? `Duplicate ${editing.q?.id}` : 'New question'}
          description={editing.mode === 'edit' ? `Saving creates version ${(editing.q?.version ?? 1) + 1}. Earlier attempts are not altered.` : 'New questions start unpublished. Approve and publish to make them available to papers.'}
          saveLabel={editing.mode === 'edit' ? 'Save new version' : 'Create question'} />
      )}
      <ImportDialog open={importing} onClose={() => setImporting(false)} existing={existingKeys} defaultMarks={db.settings.assessment.marksPerQuestion} onImport={onImport} />
      <ConfirmDialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)} tone="danger" confirmLabel="Delete permanently" title={`Delete ${confirmDelete?.ids.length ?? 0} question${confirmDelete?.ids.length === 1 ? '' : 's'}?`}
        description="This removes the questions from the bank. Archive instead if they have been used in assessments, so historic records stay readable."
        onConfirm={() => { if (!confirmDelete) return; deleteQuestions(confirmDelete.ids, actor); toast({ tone: 'success', title: `${confirmDelete.ids.length} question${confirmDelete.ids.length === 1 ? '' : 's'} deleted` }); confirmDelete.clear?.(); }} />
    </div>
  );
}
