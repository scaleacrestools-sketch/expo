'use client';
import * as React from 'react';
import Link from 'next/link';
import { Archive, ArchiveRestore, Check, Copy, Download, Eye, EyeOff, FileUp, History, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { Blueprint, Difficulty, Question } from '@/types';
import { Alert, Button, ConfirmDialog, Drawer, MetricStrip, PageHeader, PageSkeleton, Section, Segmented, Tabs, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column, type Filter } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { allocate, eligible, generatePaper } from '@/features/assessments/engine';
import { ALL_SUBJECTS, DIFF_LABEL, TYPE_LABEL, dedupeKey, useQuestionBank } from '@/features/questions/use-question-bank';
import { deleteQuestions, patchQuestions, saveQuestion } from '@/services/mock/actions';
import { addQuestions } from '@/services/mock/actions-content';
import { cn, downloadFile, fmtDate, fmtDateTime, toCsv } from '@/lib/utils';
import { QuestionView } from './question-view';
import { QuestionFormDialog, emptyForm, formFromQuestion, textToTable, type QuestionDraftForm } from './question-form';
import { ImportDialog, questionToCsvRow, type ImportRow } from './import-dialog';

const TABS = ['questions', 'archived', 'coverage'] as const;
const DIFFS: Difficulty[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const SOURCE_LABEL: Record<string, string> = { SEED: 'Seed bank', MANUAL: 'Manual', AI: 'AI generated', IMPORT: 'Imported' };
const REVIEW: Record<Question['reviewStatus'], { label: string; dot: string }> = { PENDING: { label: 'Pending review', dot: 'bg-warning' }, APPROVED: { label: 'Approved', dot: 'bg-success' }, REJECTED: { label: 'Rejected', dot: 'bg-danger' } };
const Dot = ({ cls, children }: { cls: string; children: React.ReactNode }) => <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><span className={cn('h-1.5 w-1.5 rounded-full', cls)} aria-hidden />{children}</span>;
function QuestionState({ q }: { q: Question }) {
  return (
    <div className="leading-5">
      <Dot cls={REVIEW[q.reviewStatus].dot}>{REVIEW[q.reviewStatus].label}</Dot>
      <span className="block text-[12px] text-ink-500">{q.archived ? 'Archived' : q.published ? 'Published' : 'Unpublished'}</span>
    </div>
  );
}
const newId = (p: string) => `Q-${p}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
const DAY = 86_400_000;
const ageBucket = (iso: string) => { const d = Date.now() - Date.parse(iso); return d <= 7 * DAY ? '7' : d <= 30 * DAY ? '30' : 'older'; };

type Editing = { mode: 'create' | 'edit' | 'duplicate'; form: QuestionDraftForm; q?: Question };

function Coverage({ blueprints, questions }: { blueprints: Blueprint[]; questions: Question[] }) {
  const active = questions.filter((q) => !q.archived);
  const bySubject = [...new Set([...ALL_SUBJECTS, ...active.map((q) => q.subject)])].map((s) => {
    const all = active.filter((q) => q.subject === s);
    return { s, total: all.length, ready: all.filter((q) => q.published && q.reviewStatus === 'APPROVED').length, pending: all.filter((q) => q.reviewStatus === 'PENDING').length };
  }).filter((r) => r.total > 0);
  const max = Math.max(1, ...bySubject.map((x) => x.total));
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {blueprints.map((bp) => {
          const pool = eligible(questions, bp.audience);
          const weights = DIFFS.map((d) => bp.difficulty[d]);
          let ok = true; let message = '';
          try { generatePaper(questions, bp, 1); } catch (e) { ok = false; message = e instanceof Error ? e.message : 'Not enough questions.'; }
          return (
            <Section key={bp.id} className="min-w-0 overflow-hidden" flush title={`Blueprint: ${bp.name}`} description="Available in the bank / required by the blueprint."
              actions={<Dot cls={ok ? 'bg-success' : 'bg-danger'}><span className="text-[13px] text-ink-900">{ok ? 'Paper can be generated' : 'Coverage gap'}</span></Dot>}>
              {!ok && <p role="alert" className="border-b border-line px-4 py-2 text-[12.5px] text-danger">{message}</p>}
              <div className="scroll-thin overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse" data-testid={`coverage-${bp.audience}`}>
                  <thead><tr className="border-b border-line"><th className="th">Subject</th>{DIFFS.map((d) => <th key={d} className="th text-right">{DIFF_LABEL[d]}</th>)}<th className="th text-right">Total</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {bp.subjects.map((s) => {
                      const quota = allocate(s.count, weights);
                      const inSubj = pool.filter((q) => q.subject === s.subject);
                      return (
                        <tr key={s.subject}>
                          <td className="td text-ink-900">{s.subject}</td>
                          {DIFFS.map((d, i) => { const have = inSubj.filter((q) => q.difficulty === d).length; return <td key={d} className="td tabular whitespace-nowrap text-right"><span className={cn(have < quota[i] ? 'font-medium text-warning' : 'text-ink-900')}>{have}</span><span className="text-ink-400"> / {quota[i]}</span></td>; })}
                          <td className="td tabular whitespace-nowrap text-right"><span className={cn('font-medium', inSubj.length < s.count ? 'text-danger' : 'text-ink-900')}>{inSubj.length}</span><span className="text-ink-400"> / {s.count}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Section>
          );
        })}
      </div>
      <Section title="Bank composition by subject" description="All active questions, including subjects that are not part of a blueprint." flush className="overflow-hidden">
        <div className="scroll-thin overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead><tr className="border-b border-line"><th className="th">Subject</th><th className="th w-[34%]">Share</th><th className="th text-right">Published</th><th className="th text-right">Pending review</th><th className="th text-right">Other</th><th className="th text-right">Total</th></tr></thead>
            <tbody className="divide-y divide-line">
              {bySubject.map((r) => (
                <tr key={r.s}>
                  <td className="td text-ink-900">{r.s}</td>
                  <td className="td"><div className="flex h-1.5 overflow-hidden rounded-sm bg-surface-2" role="img" aria-label={`${r.ready} published, ${r.pending} pending review, ${r.total} total`}><div className="bg-ink-900" style={{ width: `${(r.ready / max) * 100}%` }} /><div className="bg-warning" style={{ width: `${(r.pending / max) * 100}%` }} /><div className="bg-ink-300" style={{ width: `${((r.total - r.ready - r.pending) / max) * 100}%` }} /></div></td>
                  <td className="td tabular text-right font-medium text-ink-900">{r.ready}</td><td className="td tabular text-right">{r.pending}</td><td className="td tabular text-right text-ink-500">{r.total - r.ready - r.pending}</td><td className="td tabular text-right">{r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-4 py-2.5 text-[12.5px] leading-relaxed text-ink-500">A question counts towards coverage only when it is approved, published and not archived. Amber marks a short difficulty band, which is back-filled from the same subject. Red means the subject quota cannot be met. In this preview the live examination draws from the server seed bank; questions added here go live once the production database is connected.</p>
      </Section>
    </div>
  );
}

export default function QuestionBankPage() {
  const { db, loaded, loading, error, retry } = useQuestionBank();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [viewId, setViewId] = React.useState<string | null>(null);
  const [pane, setPane] = React.useState<'preview' | 'history'>('preview');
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
    { key: 'id', header: 'ID', sort: (q) => q.id, locked: true, cell: (q) => <span className="tabular whitespace-nowrap font-mono text-[12px] text-ink-500">{q.id}</span> },
    { key: 'text', header: 'Question', sort: (q) => q.text, className: 'max-w-[340px] whitespace-normal', cell: (q) => (
      <div className="min-w-[240px]"><p className="line-clamp-2 leading-snug text-ink-900">{q.text}</p><p className="mt-0.5 text-[12px] text-ink-500">{TYPE_LABEL[q.type]} · {q.topic}</p></div>
    ) },
    { key: 'subject', header: 'Subject', sort: (q) => q.subject, className: 'max-w-[170px] whitespace-normal', cell: (q) => <span className="leading-snug">{q.subject}</span> },
    { key: 'type', header: 'Type', defaultHidden: true, sort: (q) => q.type, cell: (q) => TYPE_LABEL[q.type] },
    { key: 'difficulty', header: 'Difficulty', sort: (q) => DIFFS.indexOf(q.difficulty), csv: (q) => q.difficulty, cell: (q) => DIFF_LABEL[q.difficulty] },
    { key: 'marks', header: 'Marks', align: 'right', sort: (q) => q.marks, cell: (q) => <span className="tabular">{q.marks}</span> },
    { key: 'source', header: 'Source', sort: (q) => q.source, cell: (q) => SOURCE_LABEL[q.source] },
    { key: 'version', header: 'Version', align: 'right', sort: (q) => q.version, cell: (q) => <span className="tabular">v{q.version}</span> },
    { key: 'updated', header: 'Updated', sort: (q) => q.updatedAt, csv: (q) => q.updatedAt, cell: (q) => <span className="whitespace-nowrap text-ink-500">{fmtDate(q.updatedAt)}</span> },
    { key: 'status', header: 'Status', sort: (q) => `${q.reviewStatus}${q.published ? 1 : 0}`, csv: (q) => `${q.reviewStatus}${q.published ? ' / PUBLISHED' : ' / UNPUBLISHED'}`, cell: (q) => <QuestionState q={q} /> },
    { key: 'actions', header: '', cell: (q) => (
      <div className="flex justify-end gap-0.5" onClick={(e) => e.stopPropagation()}>
        <button aria-label={`Edit ${q.id}`} title="Edit" onClick={() => setEditing({ mode: 'edit', form: formFromQuestion(q), q })} className="rounded p-1.5 text-ink-400 hover:bg-surface-2 hover:text-ink-900"><Pencil className="h-3.5 w-3.5" /></button>
        <button aria-label={`Duplicate ${q.id}`} title="Duplicate" onClick={() => setEditing({ mode: 'duplicate', form: { ...formFromQuestion(q), reviewStatus: 'PENDING', published: false }, q })} className="rounded p-1.5 text-ink-400 hover:bg-surface-2 hover:text-ink-900"><Copy className="h-3.5 w-3.5" /></button>
        <button aria-label={`Version history of ${q.id}`} title="Version history" onClick={() => { setPane('history'); setViewId(q.id); }} className="rounded p-1.5 text-ink-400 hover:bg-surface-2 hover:text-ink-900"><History className="h-3.5 w-3.5" /></button>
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
      <PageHeader title="Question bank" description="Only approved and published questions can be drawn into a candidate paper."
        actions={<>
          <Button variant="outline" onClick={() => setImporting(true)} disabled={!loaded} data-testid="open-import"><FileUp className="h-4 w-4" />Import</Button>
          <Button variant="outline" onClick={exportAll} disabled={!rows.length}><Download className="h-4 w-4" />Export all</Button>
          <Link href="/admin/ai-generator" className={buttonClass('outline')}><Sparkles className="h-4 w-4" />Generate with AI</Link>
          <Button variant="primary" onClick={() => setEditing({ mode: 'create', form: emptyForm(db.settings.assessment.marksPerQuestion) })} disabled={!loaded} data-testid="new-question"><Plus className="h-4 w-4" />New question</Button>
        </>} />

      {error && <Alert tone="error" className="mb-5" title="The question bank could not be loaded">{error} <button className="font-medium underline" onClick={retry}>Try again</button></Alert>}

      <MetricStrip className="mb-5" items={[
        { label: 'Active questions', value: loaded ? active.length : '…' },
        { label: 'Approved and published', value: loaded ? active.filter((q) => q.published && q.reviewStatus === 'APPROVED').length : '…', hint: 'Available to papers' },
        { label: 'Pending review', value: loaded ? active.filter((q) => q.reviewStatus === 'PENDING').length : '…' },
        { label: 'AI generated', value: loaded ? active.filter((q) => q.source === 'AI').length : '…', hint: `${active.filter((q) => q.source === 'AI' && !q.published).length} unpublished` },
        { label: 'Archived', value: loaded ? questions.length - active.length : '…' },
      ]} />

      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[
        { value: 'questions', label: 'Questions', count: active.length }, { value: 'archived', label: 'Archived', count: questions.length - active.length }, { value: 'coverage', label: 'Blueprint coverage' },
      ]} />

      {loading && !loaded ? <PageSkeleton /> : tab === 'coverage' ? <Coverage blueprints={db.blueprints} questions={questions} /> : (
        <div className="panel overflow-hidden" data-testid="question-table">
          <DataTable<Question> key={tab} rows={rows} columns={columns} rowKey={(q) => q.id} filters={filters} selectable pageSize={25} exportName="question-bank-view" storageKey={`fsk_qbank_${tab}`}
            dateOf={(q) => q.updatedAt} dateLabel="Updated"
            views={tab === 'questions' ? [{ id: 'all', label: 'All questions' }, { id: 'pending', label: 'Pending review', filters: { review: 'PENDING' } }, { id: 'ready', label: 'Approved, unpublished', filters: { review: 'APPROVED', published: 'no' } }, { id: 'ai', label: 'AI generated', filters: { source: 'AI' } }] : undefined}
            search={(q) => `${q.id} ${q.text} ${q.topic} ${q.subtopic ?? ''} ${q.subject} ${q.explanation}`} searchPlaceholder="Search text, topic or ID…"
            onRowClick={(q) => { setCandidateView(false); setPane('preview'); setViewId(q.id); }}
            emptyTitle={tab === 'archived' ? 'No archived questions' : 'No questions yet'} emptyDescription="Try changing the search or filters."
            bulkActions={(ids, clear) => tab === 'archived' ? (<>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'restore', clear)}><ArchiveRestore className="h-3.5 w-3.5" />Restore</Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete({ ids, clear })}><Trash2 className="h-3.5 w-3.5" />Delete</Button>
            </>) : (<>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'approve', clear)} data-testid="bulk-approve"><Check className="h-3.5 w-3.5" />Approve</Button>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'reject', clear)}><X className="h-3.5 w-3.5" />Reject</Button>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'publish', clear)} data-testid="bulk-publish"><Eye className="h-3.5 w-3.5" />Publish</Button>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'unpublish', clear)}><EyeOff className="h-3.5 w-3.5" />Unpublish</Button>
              <select aria-label="Assign subject to selected questions" value="" className="field field-sm w-auto text-[13px]"
                onChange={(e) => { if (!e.target.value) return; patchQuestions(ids, { subject: e.target.value }, actor, `Subject set to ${e.target.value}`); toast({ tone: 'success', title: `Subject updated on ${ids.length} question${ids.length === 1 ? '' : 's'}` }); clear(); }}>
                <option value="">Assign subject…</option>{ALL_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select aria-label="Set difficulty on selected questions" value="" className="field field-sm w-auto text-[13px]"
                onChange={(e) => { if (!e.target.value) return; patchQuestions(ids, { difficulty: e.target.value as Difficulty }, actor, `Difficulty set to ${DIFF_LABEL[e.target.value]}`); toast({ tone: 'success', title: `Difficulty updated on ${ids.length} question${ids.length === 1 ? '' : 's'}` }); clear(); }}>
                <option value="">Set difficulty…</option>{DIFFS.map((d) => <option key={d} value={d}>{DIFF_LABEL[d]}</option>)}
              </select>
              <Button variant="outline" size="sm" onClick={() => bulk(ids, 'archive', clear)}><Archive className="h-3.5 w-3.5" />Archive</Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete({ ids, clear })}><Trash2 className="h-3.5 w-3.5" />Delete</Button>
            </>)} />
        </div>
      )}

      <Drawer open={!!viewing} onClose={() => setViewId(null)} width="lg" title={viewing ? `${viewing.id} · version ${viewing.version}` : ''}
        description={viewing ? `${SOURCE_LABEL[viewing.source]} · created ${fmtDate(viewing.createdAt)} · modified ${fmtDateTime(viewing.updatedAt)}` : undefined}
        footer={viewing && (<>
          {viewing.archived
            ? <Button variant="outline" size="sm" className="mr-auto" onClick={() => bulk([viewing.id], 'restore')}><ArchiveRestore className="h-3.5 w-3.5" />Restore</Button>
            : <Button variant="ghost" size="sm" className="mr-auto" onClick={() => bulk([viewing.id], 'archive')} data-testid="archive-question"><Archive className="h-3.5 w-3.5" />Archive</Button>}
          {viewing.reviewStatus !== 'REJECTED' && <Button variant="outline" size="sm" onClick={() => bulk([viewing.id], 'reject')}><X className="h-3.5 w-3.5" />Reject</Button>}
          {viewing.reviewStatus !== 'APPROVED' && <Button variant="outline" size="sm" onClick={() => bulk([viewing.id], 'approve')} data-testid="approve-question"><Check className="h-3.5 w-3.5" />Approve</Button>}
          <Button variant="outline" size="sm" onClick={() => { setEditing({ mode: 'edit', form: formFromQuestion(viewing), q: viewing }); setViewId(null); }}><Pencil className="h-3.5 w-3.5" />Edit</Button>
          {viewing.published ? <Button variant="outline" size="sm" onClick={() => bulk([viewing.id], 'unpublish')}>Unpublish</Button> : <Button variant="primary" size="sm" disabled={viewing.reviewStatus !== 'APPROVED' || !!viewing.archived} title={viewing.reviewStatus !== 'APPROVED' ? 'Approve the question before publishing' : undefined} onClick={() => bulk([viewing.id], 'publish')} data-testid="publish-question">Publish</Button>}
        </>)}>
        {viewing && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-900">
                <Dot cls={REVIEW[viewing.reviewStatus].dot}>{REVIEW[viewing.reviewStatus].label}</Dot>
                <Dot cls={viewing.archived ? 'bg-ink-300' : viewing.published ? 'bg-success' : 'bg-ink-300'}>{viewing.archived ? 'Archived' : viewing.published ? 'Published' : 'Unpublished'}</Dot>
                <span className="text-ink-500">{viewing.audience === 'ALL' ? 'All candidates' : viewing.audience === 'FRESHER' ? 'Freshers' : 'Professionals'}</span>
                {viewing.aiStatus && <span className="text-ink-500">{viewing.aiStatus === 'VALIDATED' ? 'Numeric answer validated' : 'AI generated'}</span>}
              </div>
              <Segmented size="sm" label="Panel" value={pane} onChange={setPane} options={[{ value: 'preview', label: 'Preview' }, { value: 'history', label: `History (${viewing.history?.length ?? 0})` }]} />
            </div>
            {pane === 'preview' ? (
              <>
                <QuestionView q={viewing} showAnswers={!candidateView} />
                <div className="mt-4 flex items-start justify-between gap-4 border-t border-line pt-3">
                  <p className="text-[12px] leading-snug text-ink-400">{candidateView ? 'This is what a candidate sees. Options are shuffled per candidate and the answer key is never sent to the browser during a test.' : 'Reviewer view with the answer key and explanation.'}</p>
                  <Button variant="ghost" size="sm" className="shrink-0" onClick={() => setCandidateView((v) => !v)}>{candidateView ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}{candidateView ? 'Show answer key' : 'Candidate view'}</Button>
                </div>
              </>
            ) : (viewing.history ?? []).length ? (
              <>
                <ol className="border-l border-line" data-testid="version-history">
                  {[...(viewing.history ?? [])].reverse().map((h, i) => (
                    <li key={i} className="relative pb-4 pl-4 last:pb-0">
                      <span className={cn('absolute -left-[4px] top-1.5 h-[7px] w-[7px] rounded-full', i === 0 ? 'bg-ink-900' : 'bg-ink-300')} aria-hidden />
                      <p className="text-[13.5px] text-ink-900"><span className="tabular font-medium">Version {h.version}</span> · {h.change}</p>
                      <p className="text-[12px] text-ink-500">{h.by} · {fmtDateTime(h.at)}</p>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 border-t border-line pt-3 text-[12px] leading-snug text-ink-400">Every edit creates a new version. Attempts keep the version of each question they were issued, so past results are never rewritten.</p>
              </>
            ) : <p className="text-[13px] text-ink-500">No history recorded for this question. It is in its original seeded version.</p>}
          </div>
        )}
      </Drawer>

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
