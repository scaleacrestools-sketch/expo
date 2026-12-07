'use client';
import * as React from 'react';
import Link from 'next/link';
import { Check, ChevronDown, FileSpreadsheet, FileText, Pencil, Sparkles, UploadCloud, X } from 'lucide-react';
import type { Difficulty, Question, QuestionType } from '@/types';
import { Alert, Button, Checkbox, DemoBadge, Field, Input, PageHeader, PageSkeleton, Progress, Segmented, Select, Switch, buttonClass, useToast } from '@/components/ui';
import { api, useActor } from '@/hooks/use-session';
import { draftSchema, isDuplicate, readFacts, validateNumeric, type Draft, type Extracted, type GenConfig, type GenResult } from '@/features/ai/generator';
import { ALL_SUBJECTS, DIFF_LABEL, TYPE_LABEL, dedupeKey, useQuestionBank } from '@/features/questions/use-question-bank';
import { patchQuestions } from '@/services/mock/actions';
import { addQuestions, recordDocument, updateDocument } from '@/services/mock/actions-content';
import { cn, fmtDateTime, uid } from '@/lib/utils';
import { QuestionView } from '../question-bank/question-view';
import { QuestionFormDialog, tableToText, textToTable, type QuestionDraftForm } from '../question-bank/question-form';

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ['pdf', 'xlsx', 'xls', 'csv', 'docx', 'txt'];
const SAMPLES = [
  { file: 'sample-financials.csv', label: 'Financial statement (CSV)', note: 'Income statement and balance sheet line items', icon: FileSpreadsheet },
  { file: 'sample-company-model.xlsx', label: 'Company model (XLSX)', note: 'Three sheets with multi-year financial data', icon: FileSpreadsheet },
  { file: 'sample-valuation-notes.txt', label: 'Valuation study notes (TXT)', note: 'Includes a planted instruction to show injection screening', icon: FileText },
];
// Question types the bundled deterministic engine can actually produce. The rest need the external AI service.
const ENGINE_TYPES: QuestionType[] = ['SINGLE', 'TRUE_FALSE', 'CALCULATION', 'EXCEL_DATA'];
const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const newId = () => `Q-AI-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

interface Meta { name: string; format: string; sizeBytes: number; kind: 'TABULAR' | 'TEXT'; sheets: number; pages: number; tables: number }
interface ReviewDraft { id: string; draft: Draft; decision: 'PENDING' | 'APPROVED' | 'REJECTED'; edited: boolean; invalid?: string }
type Generated = GenResult & { externalAiConnected: boolean; note?: string };

function uploadWithProgress(file: File, onProgress: (pct: number) => void): Promise<{ ok: boolean; status: number; json: any }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    const fd = new FormData(); fd.append('file', file);
    xhr.open('POST', '/api/documents/extract');
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => { let json: any = {}; try { json = JSON.parse(xhr.responseText); } catch { /* not json */ } resolve({ ok: xhr.status >= 200 && xhr.status < 300, status: xhr.status, json }); };
    xhr.onerror = () => resolve({ ok: false, status: 0, json: { error: { message: 'Network error. Check your connection and try again.' } } });
    xhr.send(fd);
  });
}

function PanelHead({ n, title, right }: { n: number; title: string; right?: React.ReactNode }) {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4">
      <h2 className="flex items-center gap-2 text-[13px] font-semibold text-ink-900"><span className="tabular flex h-[18px] w-[18px] items-center justify-center rounded-sm bg-ink-900 text-[11px] font-medium text-white">{n}</span>{title}</h2>
      {right}
    </div>
  );
}
const Dot = ({ cls, children }: { cls: string; children: React.ReactNode }) => <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] text-ink-900"><span className={cn('h-1.5 w-1.5 rounded-full', cls)} aria-hidden />{children}</span>;
const DOC_DOT: Record<string, string> = { UPLOADED: 'bg-ink-300', EXTRACTED: 'bg-info', GENERATED: 'bg-success', FAILED: 'bg-danger' };
type PanelId = 'source' | 'config' | 'review';

export default function AiGeneratorPage() {
  const { db, loaded } = useQuestionBank();
  const actor = useActor();
  const toast = useToast();
  const input = React.useRef<HTMLInputElement>(null);
  const [panel, setPanel] = React.useState<PanelId>('source');
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState<{ name: string; size: number; pct: number; phase: 'upload' | 'extract' } | null>(null);
  const [error, setError] = React.useState('');
  const [doc, setDoc] = React.useState<Extracted | null>(null);
  const [meta, setMeta] = React.useState<Meta | null>(null);
  const [preview, setPreview] = React.useState('');
  const [docId, setDocId] = React.useState('');
  const [cfg, setCfg] = React.useState<GenConfig>({ subject: 'Financial Statement Analysis', topic: '', subtopic: '', audience: 'ALL', difficulty: 'MIXED', count: 10, types: ['SINGLE', 'CALCULATION'], marks: 2, explanations: true, sourceRefs: true, language: 'English' });
  const [generating, setGenerating] = React.useState(false);
  const [result, setResult] = React.useState<Generated | null>(null);
  const [drafts, setDrafts] = React.useState<ReviewDraft[]>([]);
  const [editing, setEditing] = React.useState<{ id: string; form: QuestionDraftForm } | null>(null);
  const [showRejected, setShowRejected] = React.useState(false);
  const [keepPending, setKeepPending] = React.useState(false);
  const [added, setAdded] = React.useState<{ approved: number; pending: number; approvedIds: string[]; published: boolean } | null>(null);

  const facts = React.useMemo(() => (doc?.kind === 'TABULAR' ? doc.sheets.map(readFacts).filter((f) => Object.keys(f.metrics).length) : []), [doc]);
  if (!db) return <PageSkeleton />;

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setError('');
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (['xlsm', 'xlsb', 'docm', 'dotm', 'xltm'].includes(ext)) { setError('Macro-enabled files are not accepted. Save the file as .xlsx or .docx without macros and upload again.'); return; }
    if (!ALLOWED.includes(ext)) { setError(`".${ext}" files are not supported. Upload a PDF, XLSX, XLS, CSV, DOCX or TXT file.`); return; }
    if (file.size > MAX_BYTES) { setError(`This file is ${fmtBytes(file.size)}. The preview accepts files up to 4 MB.`); return; }
    if (file.size === 0) { setError('This file is empty.'); return; }
    setUploading({ name: file.name, size: file.size, pct: 0, phase: 'upload' });
    const r = await uploadWithProgress(file, (pct) => setUploading((u) => (u ? { ...u, pct, phase: pct >= 100 ? 'extract' : 'upload' } : u)));
    setUploading(null);
    const id = uid('doc');
    const base = { id, name: file.name, sizeBytes: file.size, format: ext.toUpperCase(), uploadedAt: new Date().toISOString(), uploadedBy: actor.name, generated: 0 };
    if (!r.ok) {
      const message = r.json?.error?.message ?? 'The document could not be processed.';
      setError(message);
      if (r.status !== 401 && r.status !== 403 && r.status !== 429) recordDocument({ ...base, status: 'FAILED', warnings: [message] }, actor);
      return;
    }
    const d = r.json.document as Extracted; const m = r.json.meta as Meta;
    recordDocument({ ...base, name: m.name, status: 'EXTRACTED', preview: String(r.json.preview ?? '').slice(0, 1200), tables: m.kind === 'TABULAR' ? m.sheets : undefined, pages: m.pages || undefined, warnings: d.warnings }, actor);
    setDoc(d); setMeta(m); setPreview(r.json.preview ?? ''); setDocId(id); setResult(null); setDrafts([]); setAdded(null);
    setCfg((c) => ({
      ...c, marks: db.settings.assessment.marksPerQuestion, topic: '', subtopic: '',
      subject: m.kind === 'TABULAR' ? 'Financial Statement Analysis' : /valuation/i.test(m.name) ? 'Valuation' : 'Accounting and Finance Fundamentals',
      types: m.kind === 'TABULAR' ? ['CALCULATION', 'EXCEL_DATA'] : ['SINGLE', 'TRUE_FALSE'],
    }));
    setPanel('source');
  };
  const loadSample = async (name: string) => {
    setError('');
    try { const res = await fetch(`/samples/${name}`); if (!res.ok) throw new Error(); const blob = await res.blob(); await handleFile(new File([blob], name, { type: blob.type })); }
    catch { setError('The sample file could not be loaded.'); }
  };

  const generate = async () => {
    if (!doc) return;
    setError(''); setGenerating(true);
    const existingTexts = db.questions.map((q) => dedupeKey(q).slice(0, 1200)).slice(0, 1500);
    const r = await api<Generated>('/api/ai/generate-questions', { document: doc, config: { ...cfg, topic: cfg.topic.trim(), subtopic: cfg.subtopic?.trim() || undefined }, existingTexts });
    setGenerating(false);
    if (!r.ok) { setError(r.message); return; }
    // Defence in depth: re-validate every draft in the browser too. Malformed output never reaches review.
    const clean: ReviewDraft[] = [];
    for (const d of r.data.drafts) { const p = draftSchema.safeParse(d); if (p.success && validateNumeric(p.data)) clean.push({ id: uid('d'), draft: p.data, decision: 'PENDING', edited: false }); }
    setResult(r.data); setDrafts(clean); setShowRejected(false); setKeepPending(false);
    updateDocument(docId, { warnings: r.data.warnings });
    setAdded(null); setPanel('review');
  };

  const decide = (id: string, decision: ReviewDraft['decision']) => setDrafts((ds) => ds.map((d) => (d.id === id ? { ...d, decision: decision === 'APPROVED' && d.invalid ? d.decision : decision } : d)));
  const approvable = drafts.filter((d) => !d.invalid);
  const approved = drafts.filter((d) => d.decision === 'APPROVED' && !d.invalid);
  const undecided = drafts.filter((d) => d.decision === 'PENDING' && !d.invalid);

  const saveEdit = (f: QuestionDraftForm) => {
    if (!editing) return;
    setDrafts((ds) => ds.map((d) => {
      if (d.id !== editing.id) return d;
      const next: Draft = { ...d.draft, text: f.text, type: f.type, options: f.options, correct: f.correct, explanation: f.explanation, subject: f.subject, topic: f.topic, subtopic: f.subtopic || undefined, difficulty: f.difficulty, marks: f.marks, estSeconds: f.estSeconds, table: textToTable(f.tableText) };
      const parsed = draftSchema.safeParse(next);
      let invalid: string | undefined;
      if (!parsed.success) invalid = 'Failed structured validation: ' + (parsed.error.issues[0]?.message ?? 'invalid question');
      else if (!validateNumeric(parsed.data)) invalid = `The marked answer no longer matches the deterministic calculation (${d.draft.check?.formula}; expected ${d.draft.check?.expected}${d.draft.check?.unit === 'abs' ? '' : d.draft.check?.unit}). Correct it or reject the draft.`;
      else if (isDuplicate(dedupeKey(next), [...db.questions.map(dedupeKey), ...ds.filter((x) => x.id !== d.id).map((x) => dedupeKey(x.draft))])) invalid = 'After editing, this question duplicates an existing question or another draft.';
      return { ...d, draft: parsed.success ? parsed.data : next, edited: true, invalid, decision: invalid ? 'PENDING' : d.decision };
    }));
    setEditing(null);
  };

  const addToBank = () => {
    const pick = [...approved.map((d) => ({ d, status: 'APPROVED' as const })), ...(keepPending ? undecided.map((d) => ({ d, status: 'PENDING' as const })) : [])];
    // Final gate before the bank: schema and numeric validation once more. Nothing is published here.
    const safe = pick.filter(({ d }) => { const p = draftSchema.safeParse(d.draft); return p.success && validateNumeric(p.data); });
    if (!safe.length) return;
    const at = new Date().toISOString();
    const questions: Question[] = safe.map(({ d, status }) => ({
      id: newId(), version: 1, text: d.draft.text, type: d.draft.type, options: d.draft.options, correct: d.draft.correct, explanation: d.draft.explanation,
      subject: d.draft.subject, topic: d.draft.topic, subtopic: d.draft.subtopic, difficulty: d.draft.difficulty, marks: d.draft.marks, estSeconds: d.draft.estSeconds,
      audience: cfg.audience, table: d.draft.table, source: 'AI', sourceDoc: d.draft.sourceDoc, sourcePage: d.draft.sourcePage, sheet: d.draft.sheet, cellRange: d.draft.cellRange,
      aiStatus: d.draft.aiStatus, reviewStatus: status, published: false, createdAt: at, updatedAt: at,
    }));
    const nApproved = safe.filter((x) => x.status === 'APPROVED').length;
    addQuestions(questions, actor, 'QUESTIONS_AI_ADDED', `${nApproved} approved and ${safe.length - nApproved} pending from ${meta?.name ?? 'document'}`);
    const current = db.documents.find((x) => x.id === docId);
    updateDocument(docId, { status: 'GENERATED', generated: (current?.generated ?? 0) + safe.length });
    setAdded({ approved: nApproved, pending: safe.length - nApproved, approvedIds: questions.filter((q) => q.reviewStatus === 'APPROVED').map((q) => q.id), published: false });
    setDrafts([]);
    toast({ tone: 'success', title: `${safe.length} question${safe.length === 1 ? '' : 's'} added to the bank`, description: 'All are unpublished. Publish them from the question bank when ready.' });
  };

  const publishAdded = () => {
    if (!added || added.published || !added.approvedIds.length) return;
    // Explicit action by the reviewer on questions they approved one by one. Pending drafts are never published.
    patchQuestions(added.approvedIds, { published: true }, actor, 'Published after review in the AI generator');
    setAdded({ ...added, published: true });
    toast({ tone: 'success', title: `${added.approvedIds.length} approved question${added.approvedIds.length === 1 ? '' : 's'} published` });
  };
  const reset = () => { setPanel('source'); setDoc(null); setMeta(null); setPreview(''); setResult(null); setDrafts([]); setAdded(null); setError(''); };

  const cfgValid = cfg.types.length > 0 && cfg.count >= 1 && cfg.count <= 40 && cfg.marks >= 0.5 && cfg.marks <= 10;
  const rejectedN = drafts.filter((d) => d.decision === 'REJECTED').length;
  const toAdd = approved.length + (keepPending ? undecided.length : 0);
  const show = (id: PanelId) => (panel === id ? 'flex' : 'hidden xl:flex');
  const editDraft = (d: ReviewDraft) => setEditing({ id: d.id, form: { text: d.draft.text, type: d.draft.type, options: [...d.draft.options], correct: [...d.draft.correct], explanation: d.draft.explanation, subject: d.draft.subject, topic: d.draft.topic, subtopic: d.draft.subtopic ?? '', difficulty: d.draft.difficulty, marks: d.draft.marks, estSeconds: d.draft.estSeconds, audience: cfg.audience, tableText: tableToText(d.draft.table), reviewStatus: 'PENDING', published: false } });

  return (
    <div>
      <PageHeader title="AI question generator" description="Nothing reaches the question bank without a reviewer's decision."
        actions={<><DemoBadge label="Demo · external AI not connected" /><Link href="/admin/documents" className={buttonClass('outline')}>Document history</Link></>} />

      <p className="mb-4 rounded-md border border-line bg-white px-4 py-2 text-[12.5px] leading-relaxed text-ink-500" data-testid="ai-disclosure">
        <span className="font-medium text-ink-900">This preview does not call an AI model.</span> A deterministic, rule-based generator on the server builds ratio, margin, growth and CAGR questions from financial tables, and definition and True or False questions from study text. The AI service adds the other question types under the same validation and human review.
      </p>
      {error && <Alert tone="error" className="mb-4" title="Something needs attention">{error}</Alert>}

      <div className="mb-3 xl:hidden">
        <Segmented label="Workspace step" value={panel} onChange={setPanel} options={[{ value: 'source', label: '1 Source' }, { value: 'config', label: '2 Configure' }, { value: 'review', label: `3 Review${drafts.length ? ` (${drafts.length})` : ''}` }]} />
      </div>

      <div className="panel grid overflow-hidden xl:h-[calc(100vh-232px)] xl:min-h-[540px] xl:grid-cols-[272px_304px_minmax(0,1fr)] xl:divide-x xl:divide-line 2xl:grid-cols-[320px_348px_minmax(0,1fr)]" data-testid="ai-workspace">
        {/* 1. Source documents */}
        <section className={cn(show('source'), 'min-h-0 min-w-0 flex-col')} aria-label="Source documents">
          <PanelHead n={1} title="Source documents" right={doc && <button onClick={reset} className="text-[12px] text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline">Clear</button>} />
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
            <div className="p-3">
              <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
                className={cn('rounded-md border border-dashed px-3 py-4 text-center transition-colors', dragging ? 'border-brand bg-brand-50' : 'border-line-strong bg-surface')} data-testid="dropzone">
                <UploadCloud className="mx-auto h-5 w-5 text-ink-400" aria-hidden />
                <p className="mt-1.5 text-[13px] font-medium text-ink-900">Drop a document here</p>
                <p className="mt-0.5 text-[12px] text-ink-500">PDF, XLSX, XLS, CSV, DOCX, TXT · up to 4 MB</p>
                <input ref={input} type="file" accept=".pdf,.xlsx,.xls,.csv,.docx,.txt" className="sr-only" aria-label="Upload a document" data-testid="file-input" onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }} />
                <Button variant="outline" size="sm" className="mt-2.5" onClick={() => input.current?.click()} disabled={!!uploading}>Browse files</Button>
              </div>
              {uploading && (
                <div className="mt-2 rounded-md border border-line p-2.5" role="status" data-testid="upload-progress">
                  <div className="flex items-center justify-between gap-3 text-[12.5px]"><span className="min-w-0 truncate font-medium text-ink-900">{uploading.name}</span><span className="tabular shrink-0 text-ink-500">{uploading.phase === 'upload' ? `${uploading.pct}%` : 'Extracting'}</span></div>
                  <Progress value={uploading.pct} tone="brand" className="mt-1.5" label="Upload progress" />
                </div>
              )}
            </div>

            {doc && meta && (
              <div className="border-t border-line">
                <p className="label px-4 pt-3">Selected document</p>
                <div className="px-4 pb-3 pt-1">
                  <p className="break-words text-[13.5px] font-medium text-ink-900">{meta.name}</p>
                  <p className="mt-0.5 text-[12px] text-ink-500">{meta.format} · {fmtBytes(meta.sizeBytes)} · {meta.kind === 'TABULAR' ? `${meta.sheets} sheet${meta.sheets === 1 ? '' : 's'} of financial data` : `${meta.pages || 1} page${meta.pages === 1 ? '' : 's'} of study text`}</p>
                  {doc.warnings.map((w) => <p key={w} className="mt-2 border-l-2 border-warning pl-2 text-[12px] leading-snug text-ink-700">{w}</p>)}
                  {facts.length > 0 && (
                    <div className="mt-2.5">
                      <p className="text-[12px] font-medium text-ink-700">Line items identified</p>
                      {facts.map((f) => <p key={f.sheet} className="mt-0.5 text-[12px] leading-snug text-ink-500"><span className="text-ink-700">{f.sheet}{f.periods.length ? ` (${f.periods.join(', ')})` : ''}:</span> {Object.values(f.metrics).map((m) => m.label).join(', ')}</p>)}
                    </div>
                  )}
                  {meta.kind === 'TABULAR' && !facts.length && <p className="mt-2 border-l-2 border-warning pl-2 text-[12px] leading-snug text-ink-700">No labelled financial line items such as Revenue, EBITDA or Net Income were recognised, so calculation questions may not be possible from this file.</p>}
                  <p className="mt-2.5 text-[12px] font-medium text-ink-700">Extracted content</p>
                  <pre className="scroll-thin mt-1 max-h-52 overflow-auto whitespace-pre-wrap rounded-md border border-line bg-surface p-2.5 font-mono text-[11.5px] leading-relaxed text-ink-700" data-testid="extract-preview">{preview || 'No preview available.'}</pre>
                </div>
              </div>
            )}

            <div className="border-t border-line">
              <p className="label px-4 pt-3">Sample files</p>
              <ul className="pb-1 pt-1">
                {SAMPLES.map((s) => (
                  <li key={s.file}><button onClick={() => loadSample(s.file)} disabled={!!uploading} data-testid={`sample-${s.file}`} className={cn('flex w-full items-start gap-2.5 px-4 py-2 text-left hover:bg-surface disabled:opacity-50', meta?.name === s.file && 'bg-brand-50')}>
                    <s.icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" /><span className="min-w-0"><span className="block text-[13px] text-ink-900">{s.label}</span><span className="block text-[12px] leading-snug text-ink-500">{s.note}</span></span>
                  </button></li>
                ))}
              </ul>
            </div>

            <div className="border-t border-line">
              <div className="flex items-center justify-between px-4 pt-3"><p className="label">Recent documents</p><Link href="/admin/documents" className="text-[12px] text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline">View all</Link></div>
              {db.documents.length ? (
                <ul className="pb-2 pt-1">
                  {db.documents.slice(0, 5).map((d) => (
                    <li key={d.id} className="px-4 py-1.5"><p className="truncate text-[13px] text-ink-900">{d.name}</p><p className="flex items-center gap-2 text-[12px] text-ink-500"><Dot cls={DOC_DOT[d.status]}><span className="text-ink-500">{d.status.charAt(0) + d.status.slice(1).toLowerCase()}</span></Dot>· {d.generated} question{d.generated === 1 ? '' : 's'} · {fmtDateTime(d.uploadedAt)}</p></li>
                  ))}
                </ul>
              ) : <p className="px-4 pb-3 pt-1 text-[12.5px] text-ink-500">No documents uploaded yet.</p>}
            </div>
          </div>
          {doc && <div className="shrink-0 border-t border-line p-3 xl:hidden"><Button variant="primary" className="w-full" onClick={() => setPanel('config')} data-testid="to-config">Continue to configuration</Button></div>}
          <p className="shrink-0 border-t border-line px-4 py-2.5 text-[11.5px] leading-snug text-ink-400">Files are checked against an allow-list, size limit and file signature. Macro formats are rejected and nothing in a document is executed. Content is treated as untrusted data.</p>
        </section>

        {/* 2. Configuration */}
        <section className={cn(show('config'), 'min-h-0 min-w-0 flex-col border-t border-line xl:border-t-0')} aria-label="Generation configuration">
          <PanelHead n={2} title="Configuration" />
          <fieldset disabled={!doc} className="scroll-thin min-h-0 flex-1 space-y-3 overflow-y-auto p-4 disabled:opacity-60 [&_.field]:h-9 [&_.field]:text-[13px]">
            {!doc && <p className="rounded-md border border-line bg-surface px-3 py-2 text-[12.5px] text-ink-500">Select a source document to set up generation.</p>}
            <Field label="Subject" htmlFor="g-subject" required><Select id="g-subject" value={cfg.subject} onChange={(e) => setCfg({ ...cfg, subject: e.target.value })}>{ALL_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Topic" htmlFor="g-topic"><Input id="g-topic" value={cfg.topic} maxLength={80} placeholder="Auto" onChange={(e) => setCfg({ ...cfg, topic: e.target.value })} /></Field>
              <Field label="Subtopic" htmlFor="g-sub"><Input id="g-sub" value={cfg.subtopic ?? ''} maxLength={80} onChange={(e) => setCfg({ ...cfg, subtopic: e.target.value })} /></Field>
            </div>
            <Field label="Target audience" htmlFor="g-aud" required><Select id="g-aud" value={cfg.audience} onChange={(e) => setCfg({ ...cfg, audience: e.target.value as GenConfig['audience'] })}><option value="ALL">All candidates</option><option value="FRESHER">Freshers and students</option><option value="PROFESSIONAL">Working professionals</option></Select></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Difficulty" htmlFor="g-diff" required><Select id="g-diff" value={cfg.difficulty} onChange={(e) => setCfg({ ...cfg, difficulty: e.target.value as GenConfig['difficulty'] })}><option value="MIXED">Mixed</option>{(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as Difficulty[]).map((d) => <option key={d} value={d}>{DIFF_LABEL[d]}</option>)}</Select></Field>
              <Field label="Language" htmlFor="g-lang"><Select id="g-lang" value={cfg.language} onChange={(e) => setCfg({ ...cfg, language: e.target.value })}><option value="English">English</option><option disabled>Hindi (needs external AI)</option></Select></Field>
              <Field label="Questions" htmlFor="g-count" required error={!(cfg.count >= 1 && cfg.count <= 40) ? 'Enter 1 to 40.' : undefined}><Input id="g-count" type="number" min={1} max={40} value={Number.isFinite(cfg.count) ? cfg.count : ''} className="tabular" onChange={(e) => setCfg({ ...cfg, count: e.target.value === '' ? NaN : Math.round(Number(e.target.value)) })} /></Field>
              <Field label="Marks each" htmlFor="g-marks" required error={!(cfg.marks >= 0.5 && cfg.marks <= 10) ? 'Enter 0.5 to 10.' : undefined}><Input id="g-marks" type="number" step={0.5} min={0.5} value={Number.isFinite(cfg.marks) ? cfg.marks : ''} className="tabular" onChange={(e) => setCfg({ ...cfg, marks: e.target.value === '' ? NaN : Number(e.target.value) })} /></Field>
            </div>
            <fieldset>
              <legend className="mb-1 text-[13px] font-medium text-ink-700">Question types <span className="text-danger" aria-hidden>*</span></legend>
              <div className="rounded-md border border-line">
                {(Object.keys(TYPE_LABEL) as QuestionType[]).map((t) => { const can = ENGINE_TYPES.includes(t); return (
                  <label key={t} className={cn('flex items-center gap-2 border-b border-line px-2.5 py-1.5 text-[13px] last:border-0', can ? 'text-ink-900' : 'text-ink-400')} title={can ? undefined : 'Available when the external AI service is connected'}>
                    <Checkbox checked={cfg.types.includes(t)} disabled={!can} onChange={(e) => setCfg({ ...cfg, types: e.target.checked ? [...cfg.types, t] : cfg.types.filter((x) => x !== t) })} />
                    <span className="min-w-0 flex-1 truncate">{TYPE_LABEL[t]}</span>{!can && <span className="shrink-0 text-[11px]">Needs AI</span>}
                  </label>
                ); })}
              </div>
              {!cfg.types.length && <p role="alert" className="mt-1 text-[12px] text-danger">Select at least one question type.</p>}
              {meta && <p className="mt-1 text-[12px] text-ink-400">{meta.kind === 'TABULAR' ? 'Tabular files produce calculation and Excel-data questions.' : 'Text files produce single-answer and True or False questions.'}</p>}
            </fieldset>
            <div className="divide-y divide-line border-y border-line">
              <div className="flex items-center justify-between gap-3 py-2"><span className="text-[13px] text-ink-900">Answer explanations</span><Switch label="Include answer explanations" checked={cfg.explanations} onChange={(v) => setCfg({ ...cfg, explanations: v })} /></div>
              <div className="flex items-center justify-between gap-3 py-2"><span className="text-[13px] text-ink-900">Source references</span><Switch label="Include source references" checked={cfg.sourceRefs} onChange={(v) => setCfg({ ...cfg, sourceRefs: v })} /></div>
              <div className="flex items-center justify-between gap-3 py-2"><span className="text-[13px] text-ink-900">Negative marking</span><span className="text-[12.5px] text-ink-500">{db.settings.assessment.negativeMarking > 0 ? `${db.settings.assessment.negativeMarking} per wrong answer` : 'Disabled'}</span></div>
            </div>
            {!loaded && <p className="text-[12px] text-ink-400">Loading the question bank for duplicate detection…</p>}
          </fieldset>
          <div className="shrink-0 border-t border-line p-3">
            <Button variant={drafts.length ? 'outline' : 'primary'} className="w-full" onClick={generate} loading={generating} disabled={!doc || !cfgValid} data-testid="generate"><Sparkles className="h-4 w-4" />{result ? 'Generate again' : 'Generate draft questions'}</Button>
          </div>
        </section>

        {/* 3. Generated questions */}
        <section className={cn(show('review'), 'min-h-0 min-w-0 flex-col border-t border-line xl:border-t-0')} aria-label="Generated questions">
          <PanelHead n={3} title="Generated questions" right={drafts.length > 0 && (
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => setDrafts((ds) => ds.map((d) => (d.invalid ? d : { ...d, decision: 'APPROVED' })))} data-testid="approve-all"><Check className="h-3.5 w-3.5" />Approve all {approvable.length}</Button>
              <Button variant="ghost" size="sm" onClick={() => setDrafts((ds) => ds.map((d) => ({ ...d, decision: 'REJECTED' })))}>Reject all</Button>
              <Button variant="ghost" size="sm" onClick={() => setDrafts((ds) => ds.map((d) => ({ ...d, decision: 'PENDING' })))}>Clear</Button>
            </div>
          )} />
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
            {added && meta ? (
              <div className="p-5">
                <h3 className="text-[16px] font-semibold text-ink-900" data-testid="added-summary">{added.approved + added.pending} question{added.approved + added.pending === 1 ? '' : 's'} added to the question bank</h3>
                <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-ink-500">{added.approved} approved{added.pending ? ` and ${added.pending} pending review` : ''}, generated from {meta.name}. {added.published ? 'The approved questions are now published and can be drawn into papers.' : 'None of them is published. Approved questions can be published now or later from the question bank; pending ones need a review first.'}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {added.approvedIds.length > 0 && !added.published && <Button variant="primary" onClick={publishAdded} data-testid="publish-added">Publish {added.approvedIds.length} approved</Button>}
                  <Link href="/admin/question-bank" className={buttonClass(added.published || !added.approvedIds.length ? 'primary' : 'outline')}>Open question bank</Link>
                  <Button variant="outline" onClick={() => { setResult(null); setAdded(null); setPanel('config'); }}>Generate more</Button>
                  <Button variant="ghost" onClick={reset}>New document</Button>
                </div>
              </div>
            ) : !result ? (
              <div className="p-5">
                <p className="text-[13.5px] font-medium text-ink-900">{generating ? 'Generating and validating drafts…' : 'No drafts yet'}</p>
                <p className="mt-1 max-w-md text-[13px] leading-relaxed text-ink-500">Drafts appear here for review. Each one passes these checks first:</p>
                <ol className="mt-3 max-w-md space-y-1.5 text-[13px] text-ink-700">
                  {['Structured output validation. Malformed drafts are discarded.', 'Numerical answers re-computed independently. Mismatches are discarded.', 'Duplicate detection against the bank and the other drafts.', 'Instruction-like text in the document is reported and ignored.', 'A reviewer approves, edits or rejects every draft.', 'Publishing is a separate, explicit action.'].map((t, i) => <li key={i} className="flex gap-2.5"><span className="tabular w-4 shrink-0 text-ink-400">{i + 1}.</span>{t}</li>)}
                </ol>
              </div>
            ) : (
              <>
                <dl className="grid grid-cols-5 border-b border-line text-center">
                  {[['Drafts', drafts.length], ['Candidates', result.stats.candidates], ['Failed checks', result.stats.schemaRejected + result.stats.validationRejected], ['Duplicates', result.stats.duplicates], ['Injection lines', result.stats.injectionLines]].map(([k, v]) => (
                    <div key={k as string} className="border-r border-line px-2 py-2 last:border-r-0"><dt className="truncate text-[11.5px] text-ink-500">{k}</dt><dd className={cn('tabular text-[15px] font-semibold', k !== 'Drafts' && k !== 'Candidates' && Number(v) > 0 ? 'text-danger' : 'text-ink-900')}>{v}</dd></div>
                  ))}
                </dl>
                <div className="space-y-2 px-4 pt-3">
                  <p className="text-[12px] text-ink-500">Engine: {result.engine}. External AI connected: {result.externalAiConnected ? 'yes' : 'no'}.</p>
                  {result.warnings.map((w) => <Alert key={w} tone="warning" title={/instruction-like/.test(w) ? 'Possible prompt injection detected' : undefined}><span data-testid="gen-warning">{w}</span></Alert>)}
                  {result.drafts.length > 0 && result.drafts.length < cfg.count && <p className="text-[12.5px] leading-snug text-ink-500">{result.drafts.length} of the {cfg.count} requested questions could be built. The sample engine only writes a question when the document contains the data it needs.</p>}
                </div>

                <ol className="mt-3 border-t border-line" data-testid="draft-list">
                  {drafts.map((d, i) => (
                    <li key={d.id} className={cn('border-b border-line border-l-2 px-4 py-3', d.decision === 'APPROVED' ? 'border-l-success' : d.decision === 'REJECTED' ? 'border-l-danger bg-surface' : 'border-l-transparent')} data-testid="draft-card">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="tabular text-[13px] font-semibold text-ink-900">Draft {i + 1}</span>
                          <Dot cls={d.decision === 'APPROVED' ? 'bg-success' : d.decision === 'REJECTED' ? 'bg-danger' : 'bg-warning'}>{d.decision === 'APPROVED' ? 'Approved' : d.decision === 'REJECTED' ? 'Rejected' : 'Awaiting review'}</Dot>
                          {d.edited && <span className="text-[12px] text-ink-500">Edited</span>}
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => editDraft(d)} data-testid="edit-draft"><Pencil className="h-3.5 w-3.5" />Edit</Button>
                          <Button variant={d.decision === 'REJECTED' ? 'danger' : 'outline'} size="sm" aria-pressed={d.decision === 'REJECTED'} onClick={() => decide(d.id, d.decision === 'REJECTED' ? 'PENDING' : 'REJECTED')}><X className="h-3.5 w-3.5" />Reject</Button>
                          <Button variant={d.decision === 'APPROVED' ? 'dark' : 'outline'} size="sm" aria-pressed={d.decision === 'APPROVED'} disabled={!!d.invalid} onClick={() => decide(d.id, d.decision === 'APPROVED' ? 'PENDING' : 'APPROVED')} data-testid="approve-draft"><Check className="h-3.5 w-3.5" />Approve</Button>
                        </div>
                      </div>
                      <div className={cn(d.decision === 'REJECTED' && 'opacity-60')}><QuestionView q={d.draft} compact /></div>
                      <p className="mt-2.5 text-[12px] leading-snug text-ink-500">
                        Structured output valid ·{' '}
                        {d.draft.check
                          ? (d.invalid ? <span className="font-medium text-danger">Numeric check failed</span> : <span data-testid="numeric-ok">Answer re-computed: {d.draft.check.formula} = {d.draft.check.expected}{d.draft.check.unit === 'abs' ? '' : d.draft.check.unit}</span>)
                          : 'Conceptual question, verify against the source'}
                        {' '}· No duplicate found
                      </p>
                      {d.invalid && <Alert tone="error" className="mt-2">{d.invalid}</Alert>}
                    </li>
                  ))}
                </ol>
                {!drafts.length && <div className="px-5 py-8"><p className="text-[13.5px] font-medium text-ink-900">No drafts to review</p><p className="mt-1 max-w-md text-[13px] leading-relaxed text-ink-500">Every candidate question was rejected by validation or duplicate detection, or the document did not contain usable content. Adjust the settings or try another document.</p></div>}

                {result.rejected.length > 0 && (
                  <div className="border-b border-line">
                    <button className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-surface" onClick={() => setShowRejected((v) => !v)} aria-expanded={showRejected} data-testid="toggle-rejected">
                      <span className="text-[13px] font-medium text-ink-900">Rejected automatically before review ({result.rejected.length})</span><ChevronDown className={cn('h-4 w-4 text-ink-400 transition-transform', showRejected && 'rotate-180')} />
                    </button>
                    {showRejected && <ul className="divide-y divide-line border-t border-line">{result.rejected.map((r, i) => <li key={i} className="px-4 py-2"><p className="text-[13px] text-ink-700">{r.text}{r.text.length >= 120 ? '…' : ''}</p><p className="mt-0.5 text-[12px] text-danger">{r.reason}</p></li>)}</ul>}
                  </div>
                )}
              </>
            )}
          </div>
          {result && !added && drafts.length > 0 && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-4 py-2.5">
              <div className="min-w-0 text-[12.5px] text-ink-500">
                <p><span className="tabular font-medium text-ink-900">{approved.length}</span> approved · {rejectedN} rejected · {drafts.length - approved.length - rejectedN} undecided</p>
                <label className="mt-1 flex items-center gap-2"><Checkbox checked={keepPending} onChange={(e) => setKeepPending(e.target.checked)} disabled={!undecided.length} /><span>Keep {undecided.length} undecided as Pending review</span></label>
              </div>
              <Button variant="primary" disabled={!toAdd} onClick={addToBank} data-testid="add-to-bank" title="Saved as unpublished. Publishing is a separate step.">Add {toAdd} to question bank</Button>
            </div>
          )}
        </section>
      </div>

      {editing && <QuestionFormDialog open onClose={() => setEditing(null)} initial={editing.form} lockStatus title="Edit draft question" description="Edits are re-validated. Numerical answers must still match the deterministic calculation." saveLabel="Save draft" onSave={(f) => saveEdit(f)} />}
    </div>
  );
}
