'use client';
import * as React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, ArrowRight, Bot, Check, CheckCircle2, ChevronDown, CircleDashed, FileSpreadsheet, FileText, Pencil, RotateCcw, ShieldAlert, ShieldCheck, Sparkles, UploadCloud, X } from 'lucide-react';
import type { Difficulty, Question, QuestionType } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, Checkbox, DemoBadge, Field, Input, KeyValue, PageHeader, PageSkeleton, Progress, Select, StatCard, Switch, buttonClass, useToast } from '@/components/ui';
import { api, useActor } from '@/hooks/use-session';
import { draftSchema, isDuplicate, readFacts, validateNumeric, type Draft, type Extracted, type GenConfig, type GenResult } from '@/features/ai/generator';
import { ALL_SUBJECTS, DIFF_LABEL, TYPE_LABEL, dedupeKey, useQuestionBank } from '@/features/questions/use-question-bank';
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
const STEPS = ['Upload document', 'Extract and configure', 'Review drafts', 'Added to bank'];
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

function Stepper({ step }: { step: number }) {
  return (
    <ol className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Progress">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === step ? 'step' : undefined} className={cn('flex items-center gap-2.5 rounded-lg border px-3 py-2.5', i === step ? 'border-ink bg-white shadow-card' : i < step ? 'border-line bg-white' : 'border-line bg-surface/60')}>
          <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold', i < step ? 'bg-success text-white' : i === step ? 'bg-ink text-white' : 'bg-line text-ink-500')}>{i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>
          <span className={cn('truncate text-[13px] font-medium', i <= step ? 'text-ink-900' : 'text-ink-400')}>{s}</span>
        </li>
      ))}
    </ol>
  );
}

function Pipeline({ step, result }: { step: number; result: Generated | null }) {
  const rows: [string, 'done' | 'current' | 'todo', string?][] = [
    ['Secure file validation', step >= 1 ? 'done' : 'current', 'Extension allow-list, size limit, file signature, macro formats rejected'],
    ['Text and data extraction', step >= 1 ? 'done' : 'todo', 'Parsed in memory, nothing executed'],
    ['Tables and financial data', step >= 1 ? 'done' : 'todo'],
    ['Content classification and topics', step >= 1 ? 'done' : 'todo'],
    ['Question generation', step >= 2 ? 'done' : step === 1 ? 'current' : 'todo', 'Deterministic sample engine in this preview'],
    ['Structured output validation', step >= 2 ? 'done' : 'todo', result ? `${result.stats.schemaRejected} rejected` : undefined],
    ['Correct answer validation', step >= 2 ? 'done' : 'todo', result ? `${result.stats.validationRejected} rejected by re-computation` : undefined],
    ['Duplicate detection', step >= 2 ? 'done' : 'todo', result ? `${result.stats.duplicates} duplicates removed` : undefined],
    ['Admin review and approval', step >= 3 ? 'done' : step === 2 ? 'current' : 'todo', 'A person decides on every draft'],
    ['Publish to papers', 'todo', 'Separate explicit action in the question bank'],
  ];
  return (
    <Card>
      <CardHeader title="Processing workflow" />
      <CardBody className="pt-3">
        <ol className="space-y-2.5">
          {rows.map(([label, state, note]) => (
            <li key={label} className="flex gap-2.5">
              {state === 'done' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : state === 'current' ? <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" /> : <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" />}
              <div className="min-w-0"><p className={cn('text-[13px] font-medium', state === 'todo' ? 'text-ink-400' : 'text-ink-900')}>{label}</p>{note && <p className="text-xs text-ink-400">{note}</p>}</div>
            </li>
          ))}
        </ol>
      </CardBody>
    </Card>
  );
}

export default function AiGeneratorPage() {
  const { db, loaded } = useQuestionBank();
  const actor = useActor();
  const toast = useToast();
  const input = React.useRef<HTMLInputElement>(null);
  const [step, setStep] = React.useState(0);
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
  const [added, setAdded] = React.useState<{ approved: number; pending: number } | null>(null);

  React.useEffect(() => { window.scrollTo({ top: 0 }); }, [step]);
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
    setStep(1);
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
    setStep(2);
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
    setAdded({ approved: nApproved, pending: safe.length - nApproved });
    setStep(3);
    toast({ tone: 'success', title: `${safe.length} question${safe.length === 1 ? '' : 's'} added to the bank`, description: 'All are unpublished. Publish them from the question bank when ready.' });
  };

  const reset = () => { setStep(0); setDoc(null); setMeta(null); setPreview(''); setResult(null); setDrafts([]); setAdded(null); setError(''); };

  return (
    <div>
      <PageHeader eyebrow="Assessment Management" title="AI question generator" description="Turn finance documents into structured examination questions. Every draft is validated and must be reviewed by a person before it can enter the question bank."
        actions={<><DemoBadge label="Demo mode · external AI not connected" /><Link href="/admin/documents" className={buttonClass('outline')}>Document history</Link></>} />

      <Alert tone="warning" className="mb-5" title="This preview does not call an AI model">
        Questions here are produced by a deterministic, rule-based sample generator that runs on the server: financial tables become ratio, margin, growth and CAGR questions, and study text becomes definition and True or False questions. No external LLM is connected, so output is limited to those patterns. Connecting the AI service adds the remaining question types while keeping the same validation, duplicate checks and human review.
      </Alert>
      <Stepper step={step} />
      {error && <Alert tone="error" className="mb-5" title="Something needs attention">{error}</Alert>}

      {step === 0 && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-5">
            <Card>
              <CardBody>
                <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
                  className={cn('flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors', dragging ? 'border-brand bg-brand-50' : 'border-line bg-surface/50')} data-testid="dropzone">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-card"><UploadCloud className="h-6 w-6 text-ink-700" /></span>
                  <p className="mt-4 text-[15px] font-semibold text-ink-900">Drag and drop a document here</p>
                  <p className="mt-1 text-[13px] text-ink-500">PDF, XLSX, XLS, CSV, DOCX or TXT · up to 4 MB in this preview</p>
                  <input ref={input} type="file" accept=".pdf,.xlsx,.xls,.csv,.docx,.txt" className="sr-only" aria-label="Upload a document" data-testid="file-input" onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }} />
                  <Button variant="dark" className="mt-5" onClick={() => input.current?.click()} disabled={!!uploading}>Browse files</Button>
                </div>
                {uploading && (
                  <div className="mt-4 rounded-lg border border-line p-3.5" role="status" data-testid="upload-progress">
                    <div className="flex items-center justify-between gap-3 text-[13px]"><span className="min-w-0 truncate font-medium text-ink-900">{uploading.name}</span><span className="tabular shrink-0 text-ink-500">{fmtBytes(uploading.size)} · {uploading.phase === 'upload' ? `${uploading.pct}%` : 'Validating and extracting…'}</span></div>
                    <Progress value={uploading.pct} tone="brand" className="mt-2" label="Upload progress" />
                  </div>
                )}
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Or try a bundled sample" description="Sample files shipped with the preview so the full workflow can be demonstrated without your own documents." />
              <CardBody className="grid gap-2.5 pt-3 sm:grid-cols-3">
                {SAMPLES.map((s) => (
                  <button key={s.file} onClick={() => loadSample(s.file)} disabled={!!uploading} data-testid={`sample-${s.file}`} className="flex flex-col items-start rounded-lg border border-line p-3.5 text-left transition hover:border-ink hover:bg-surface disabled:opacity-50">
                    <s.icon className="h-5 w-5 text-ink-700" /><p className="mt-2 text-sm font-semibold text-ink-900">{s.label}</p><p className="mt-0.5 text-[12.5px] leading-snug text-ink-500">{s.note}</p>
                  </button>
                ))}
              </CardBody>
            </Card>
          </div>
          <div className="space-y-5">
            <Card>
              <CardHeader title="How uploads are handled" />
              <CardBody className="space-y-3 pt-3 text-[13px] leading-relaxed text-ink-700">
                {[
                  [ShieldCheck, 'Files are checked against an allow-list, a size limit and their real file signature. Macro-enabled formats are rejected and nothing inside a document is ever executed.'],
                  [ShieldAlert, 'Document content is treated as untrusted data. Text that looks like an instruction to the generator is reported and ignored.'],
                  [Bot, 'Every numerical answer is re-computed independently. A draft whose answer does not match is discarded before review.'],
                  [Check, 'Nothing is published automatically. Approved questions stay unpublished until you publish them in the question bank.'],
                ].map(([Icon, text], i) => { const I = Icon as typeof Check; return <p key={i} className="flex gap-2.5"><I className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" /><span>{text as string}</span></p>; })}
                <p className="border-t border-line pt-3 text-xs text-ink-400">In this preview the file is parsed in memory and discarded; only its name, size and a short text preview are kept in the demo data. Legacy .xls and scanned PDFs need the production document service.</p>
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Recent documents" action={<Link href="/admin/documents" className="text-[13px] font-medium text-ink-700 underline">View all</Link>} />
              <CardBody className="pt-3">
                {db.documents.length ? (
                  <ul className="divide-y divide-line">
                    {db.documents.slice(0, 4).map((d) => (
                      <li key={d.id} className="flex items-center justify-between gap-3 py-2"><div className="min-w-0"><p className="truncate text-[13px] font-medium text-ink-900">{d.name}</p><p className="text-xs text-ink-400">{fmtDateTime(d.uploadedAt)} · {d.generated} question{d.generated === 1 ? '' : 's'}</p></div><Badge tone={d.status === 'FAILED' ? 'red' : d.status === 'GENERATED' ? 'green' : 'blue'}>{d.status.charAt(0) + d.status.slice(1).toLowerCase()}</Badge></li>
                    ))}
                  </ul>
                ) : <p className="text-[13px] text-ink-500">No documents uploaded yet.</p>}
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {step === 1 && doc && meta && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-5">
            <Card>
              <CardHeader title="Extracted content" description="Review what was read from the document before generating questions." action={<Badge tone="green" dot>Extraction complete</Badge>} />
              <CardBody>
                <KeyValue cols={3} items={[
                  ['Document', meta.name], ['Format', meta.format], ['Size', fmtBytes(meta.sizeBytes)],
                  ['Content type', meta.kind === 'TABULAR' ? 'Financial data tables' : 'Study text'], [meta.kind === 'TABULAR' ? 'Sheets' : 'Pages', meta.kind === 'TABULAR' ? meta.sheets : meta.pages], ['Uploaded by', actor.name],
                ]} />
                {doc.warnings.map((w) => <Alert key={w} tone="warning" className="mt-4">{w}</Alert>)}
                {facts.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-medium text-ink-500">Financial line items identified</p>
                    {facts.map((f) => (
                      <div key={f.sheet} className="mt-1.5 flex flex-wrap items-center gap-1.5"><span className="text-[12px] font-semibold text-ink-700">{f.sheet}{f.periods.length ? ` (${f.periods.join(', ')})` : ''}:</span>{Object.values(f.metrics).map((m) => <Badge key={m.key} tone="neutral">{m.label}</Badge>)}</div>
                    ))}
                  </div>
                )}
                {meta.kind === 'TABULAR' && !facts.length && <Alert tone="warning" className="mt-4">No labelled financial line items (such as Revenue, EBITDA or Net Income) were recognised, so the sample engine may not be able to build calculation questions from this file.</Alert>}
                <p className="mt-4 text-xs font-medium text-ink-500">Content preview</p>
                <pre className="scroll-thin mt-1.5 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-surface p-3 font-mono text-[12px] leading-relaxed text-ink-700" data-testid="extract-preview">{preview || 'No preview available.'}</pre>
              </CardBody>
            </Card>
          </div>

          <div className="min-w-0 space-y-5">
            <Card>
              <CardHeader title="Generation settings" />
              <CardBody className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Subject" htmlFor="g-subject" required><Select id="g-subject" value={cfg.subject} onChange={(e) => setCfg({ ...cfg, subject: e.target.value })}>{ALL_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
                  <Field label="Target audience" htmlFor="g-aud" required><Select id="g-aud" value={cfg.audience} onChange={(e) => setCfg({ ...cfg, audience: e.target.value as GenConfig['audience'] })}><option value="ALL">All candidates</option><option value="FRESHER">Freshers and students</option><option value="PROFESSIONAL">Working professionals</option></Select></Field>
                  <Field label="Topic" htmlFor="g-topic" hint="Leave blank to let the engine name the topic per question."><Input id="g-topic" value={cfg.topic} maxLength={80} onChange={(e) => setCfg({ ...cfg, topic: e.target.value })} /></Field>
                  <Field label="Subtopic" htmlFor="g-sub"><Input id="g-sub" value={cfg.subtopic ?? ''} maxLength={80} onChange={(e) => setCfg({ ...cfg, subtopic: e.target.value })} /></Field>
                  <Field label="Difficulty" htmlFor="g-diff" required hint="Matching questions are generated first."><Select id="g-diff" value={cfg.difficulty} onChange={(e) => setCfg({ ...cfg, difficulty: e.target.value as GenConfig['difficulty'] })}><option value="MIXED">Mixed</option>{(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as Difficulty[]).map((d) => <option key={d} value={d}>{DIFF_LABEL[d]}</option>)}</Select></Field>
                  <Field label="Number of questions" htmlFor="g-count" required error={!(cfg.count >= 1 && cfg.count <= 40) ? 'Enter 1 to 40.' : undefined}><Input id="g-count" type="number" min={1} max={40} value={Number.isFinite(cfg.count) ? cfg.count : ''} onChange={(e) => setCfg({ ...cfg, count: e.target.value === '' ? NaN : Math.round(Number(e.target.value)) })} /></Field>
                  <Field label="Marks per question" htmlFor="g-marks" required error={!(cfg.marks >= 0.5 && cfg.marks <= 10) ? 'Enter 0.5 to 10.' : undefined}><Input id="g-marks" type="number" step={0.5} min={0.5} value={Number.isFinite(cfg.marks) ? cfg.marks : ''} onChange={(e) => setCfg({ ...cfg, marks: e.target.value === '' ? NaN : Number(e.target.value) })} /></Field>
                  <Field label="Language" htmlFor="g-lang" hint="Other languages need the external AI service."><Select id="g-lang" value={cfg.language} onChange={(e) => setCfg({ ...cfg, language: e.target.value })}><option value="English">English</option><option disabled>Hindi (needs external AI)</option></Select></Field>
                </div>
                <fieldset>
                  <legend className="mb-1.5 text-[13px] font-medium text-ink-700">Question types <span className="text-danger" aria-hidden>*</span></legend>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {(Object.keys(TYPE_LABEL) as QuestionType[]).map((t) => { const can = ENGINE_TYPES.includes(t); return (
                      <label key={t} className={cn('flex items-center gap-2 rounded-md border border-line px-2.5 py-1.5 text-[13px]', can ? 'text-ink-900' : 'bg-surface/60 text-ink-400')} title={can ? undefined : 'Available when the external AI service is connected'}>
                        <Checkbox checked={cfg.types.includes(t)} disabled={!can} onChange={(e) => setCfg({ ...cfg, types: e.target.checked ? [...cfg.types, t] : cfg.types.filter((x) => x !== t) })} />
                        <span className="min-w-0 flex-1 truncate">{TYPE_LABEL[t]}</span>{!can && <span className="shrink-0 text-[10px] uppercase tracking-wide">Needs AI</span>}
                      </label>
                    ); })}
                  </div>
                  {!cfg.types.length && <p role="alert" className="mt-1 text-xs text-danger">Select at least one question type.</p>}
                  <p className="mt-1.5 text-xs text-ink-400">{meta.kind === 'TABULAR' ? 'Tabular files produce calculation and Excel-data questions.' : 'Text files produce single-answer and True or False questions.'}</p>
                </fieldset>
                <div className="divide-y divide-line rounded-lg border border-line">
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5"><span className="text-[13px] font-medium text-ink-900">Include answer explanations</span><Switch label="Include answer explanations" checked={cfg.explanations} onChange={(v) => setCfg({ ...cfg, explanations: v })} /></div>
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5"><span className="text-[13px] font-medium text-ink-900">Include source references</span><Switch label="Include source references" checked={cfg.sourceRefs} onChange={(v) => setCfg({ ...cfg, sourceRefs: v })} /></div>
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5"><span className="text-[13px] text-ink-700">Negative marking</span><span className="text-[13px] text-ink-500">{db.settings.assessment.negativeMarking > 0 ? `−${db.settings.assessment.negativeMarking} per wrong answer` : 'Disabled'} (set at assessment level)</span></div>
                </div>
                {!loaded && <p className="text-xs text-ink-400">Loading the question bank for duplicate detection…</p>}
                <div className="flex flex-wrap justify-between gap-2 pt-1">
                  <Button variant="outline" onClick={reset}><ArrowLeft className="h-4 w-4" />Upload another</Button>
                  <Button variant="primary" onClick={generate} loading={generating} disabled={!cfg.types.length || !(cfg.count >= 1 && cfg.count <= 40) || !(cfg.marks >= 0.5 && cfg.marks <= 10)} data-testid="generate"><Sparkles className="h-4 w-4" />Generate draft questions</Button>
                </div>
              </CardBody>
            </Card>
            <Pipeline step={step} result={result} />
          </div>
        </div>
      )}

      {step === 2 && result && meta && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-5">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              <StatCard label="Drafts to review" value={drafts.length} tone="brand" icon={Sparkles} />
              <StatCard label="Candidates" value={result.stats.candidates} />
              <StatCard label="Failed checks" value={result.stats.schemaRejected + result.stats.validationRejected} tone={result.stats.schemaRejected + result.stats.validationRejected ? 'red' : 'neutral'} hint="Schema or numeric check" />
              <StatCard label="Duplicates" value={result.stats.duplicates} />
              <StatCard label="Injection lines" value={result.stats.injectionLines} tone={result.stats.injectionLines ? 'red' : 'neutral'} hint="Ignored as untrusted" icon={ShieldAlert} />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[13px]"><DemoBadge label="Deterministic sample engine" /><span className="text-ink-500">Engine: {result.engine}. External AI connected: {result.externalAiConnected ? 'yes' : 'no'}.</span></div>
            {result.warnings.map((w) => <Alert key={w} tone="warning" title={/instruction-like/.test(w) ? 'Possible prompt injection detected' : undefined}><span data-testid="gen-warning">{w}</span></Alert>)}
            {result.drafts.length > 0 && result.drafts.length < cfg.count && <Alert tone="info">{result.drafts.length} of the {cfg.count} requested questions could be built from this document. The sample engine only writes a question when the document contains the data it needs.</Alert>}

            {drafts.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-white px-4 py-2.5">
                <p className="text-[13px] text-ink-700"><span className="font-semibold text-ink-900">{approved.length}</span> approved · {drafts.filter((d) => d.decision === 'REJECTED').length} rejected · {drafts.filter((d) => d.decision === 'PENDING').length} undecided</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => setDrafts((ds) => ds.map((d) => (d.invalid ? d : { ...d, decision: 'APPROVED' })))} data-testid="approve-all"><Check className="h-3.5 w-3.5" />Approve all {approvable.length}</Button>
                  <Button variant="outline" size="sm" onClick={() => setDrafts((ds) => ds.map((d) => ({ ...d, decision: 'REJECTED' })))}><X className="h-3.5 w-3.5" />Reject all</Button>
                  <Button variant="ghost" size="sm" onClick={() => setDrafts((ds) => ds.map((d) => ({ ...d, decision: 'PENDING' })))}><RotateCcw className="h-3.5 w-3.5" />Clear decisions</Button>
                </div>
              </div>
            )}

            <ol className="space-y-4" data-testid="draft-list">
              {drafts.map((d, i) => (
                <li key={d.id}>
                  <Card className={cn('overflow-hidden', d.decision === 'APPROVED' && 'border-green-300', d.decision === 'REJECTED' && 'opacity-60')} data-testid="draft-card">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface/50 px-4 py-2.5">
                      <div className="flex flex-wrap items-center gap-2"><span className="tabular text-[13px] font-semibold text-ink-900">Draft {i + 1}</span>
                        {d.decision === 'APPROVED' ? <Badge tone="green" dot>Approved</Badge> : d.decision === 'REJECTED' ? <Badge tone="red" dot>Rejected</Badge> : <Badge tone="amber" dot>Awaiting your review</Badge>}
                        {d.edited && <Badge tone="blue">Edited</Badge>}
                      </div>
                      <div className="flex gap-1.5">
                        <Button variant="outline" size="sm" onClick={() => setEditing({ id: d.id, form: { text: d.draft.text, type: d.draft.type, options: [...d.draft.options], correct: [...d.draft.correct], explanation: d.draft.explanation, subject: d.draft.subject, topic: d.draft.topic, subtopic: d.draft.subtopic ?? '', difficulty: d.draft.difficulty, marks: d.draft.marks, estSeconds: d.draft.estSeconds, audience: cfg.audience, tableText: tableToText(d.draft.table), reviewStatus: 'PENDING', published: false } })}><Pencil className="h-3.5 w-3.5" />Edit</Button>
                        <Button variant={d.decision === 'REJECTED' ? 'danger' : 'outline'} size="sm" aria-pressed={d.decision === 'REJECTED'} onClick={() => decide(d.id, d.decision === 'REJECTED' ? 'PENDING' : 'REJECTED')}><X className="h-3.5 w-3.5" />Reject</Button>
                        <Button variant={d.decision === 'APPROVED' ? 'dark' : 'outline'} size="sm" aria-pressed={d.decision === 'APPROVED'} disabled={!!d.invalid} onClick={() => decide(d.id, d.decision === 'APPROVED' ? 'PENDING' : 'APPROVED')} data-testid="approve-draft"><Check className="h-3.5 w-3.5" />Approve</Button>
                      </div>
                    </div>
                    <CardBody>
                      <QuestionView q={d.draft} compact />
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-xs">
                        <span className="flex items-center gap-1 text-success"><CheckCircle2 className="h-3.5 w-3.5" />Structured output valid</span>
                        {d.draft.check
                          ? (d.invalid ? <span className="flex items-center gap-1 text-danger"><AlertTriangle className="h-3.5 w-3.5" />Numeric check failed</span> : <span className="flex items-center gap-1 text-success" data-testid="numeric-ok"><CheckCircle2 className="h-3.5 w-3.5" />Answer re-computed: {d.draft.check.formula} = {d.draft.check.expected}{d.draft.check.unit === 'abs' ? '' : d.draft.check.unit}</span>)
                          : <span className="flex items-center gap-1 text-ink-500"><CircleDashed className="h-3.5 w-3.5" />Conceptual question: no numeric check applies, verify against the source</span>}
                        <span className="flex items-center gap-1 text-success"><CheckCircle2 className="h-3.5 w-3.5" />No duplicate found</span>
                      </div>
                      {d.invalid && <Alert tone="error" className="mt-3">{d.invalid}</Alert>}
                    </CardBody>
                  </Card>
                </li>
              ))}
            </ol>
            {!drafts.length && <Card><CardBody className="py-10 text-center"><p className="text-sm font-semibold text-ink-900">No drafts to review</p><p className="mx-auto mt-1 max-w-md text-[13px] text-ink-500">Every candidate question was rejected by validation or duplicate detection, or the document did not contain usable content. Adjust the settings or try another document.</p></CardBody></Card>}

            {result.rejected.length > 0 && (
              <Card>
                <button className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left" onClick={() => setShowRejected((v) => !v)} aria-expanded={showRejected} data-testid="toggle-rejected">
                  <span className="text-sm font-semibold text-ink-900">Automatically rejected before review ({result.rejected.length})</span><ChevronDown className={cn('h-4 w-4 text-ink-400 transition-transform', showRejected && 'rotate-180')} />
                </button>
                {showRejected && (
                  <ul className="divide-y divide-line border-t border-line">
                    {result.rejected.map((r, i) => <li key={i} className="px-5 py-2.5"><p className="text-[13px] text-ink-700">{r.text}{r.text.length >= 120 ? '…' : ''}</p><p className="mt-0.5 text-xs font-medium text-danger">{r.reason}</p></li>)}
                  </ul>
                )}
              </Card>
            )}
          </div>

          <div className="space-y-5 xl:sticky xl:top-20 xl:self-start">
            <Card>
              <CardHeader title="Add to question bank" description={meta.name} />
              <CardBody className="space-y-3 pt-3">
                <p className="text-[13px] leading-relaxed text-ink-700">Approved drafts are saved as <strong>Approved, unpublished</strong> questions with source AI. Publishing is a separate step in the question bank.</p>
                <label className="flex items-start gap-2.5 text-[13px] text-ink-700"><Checkbox className="mt-0.5" checked={keepPending} onChange={(e) => setKeepPending(e.target.checked)} disabled={!undecided.length} /><span>Also keep the {undecided.length} undecided draft{undecided.length === 1 ? '' : 's'} in the bank as Pending review</span></label>
                <Button variant="primary" className="w-full" disabled={!approved.length && !(keepPending && undecided.length)} onClick={addToBank} data-testid="add-to-bank">Add {approved.length + (keepPending ? undecided.length : 0)} to question bank</Button>
                <Button variant="outline" className="w-full" onClick={() => setStep(1)}><ArrowLeft className="h-4 w-4" />Back to settings</Button>
                <p className="text-xs text-ink-400">Rejected drafts are discarded.</p>
              </CardBody>
            </Card>
            <Pipeline step={step} result={result} />
          </div>
        </div>
      )}

      {step === 3 && added && meta && (
        <Card className="mx-auto max-w-2xl">
          <CardBody className="py-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success"><CheckCircle2 className="h-6 w-6" /></span>
            <h2 className="mt-4 text-xl font-bold" data-testid="added-summary">{added.approved + added.pending} question{added.approved + added.pending === 1 ? '' : 's'} added to the question bank</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">{added.approved} approved{added.pending ? ` and ${added.pending} pending review` : ''}, generated from {meta.name}. None of them is published yet: open the question bank, filter by source AI and publish the ones you want candidates to receive.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <Link href="/admin/question-bank" className={buttonClass('primary')}>Open question bank<ArrowRight className="h-4 w-4" /></Link>
              <Button variant="outline" onClick={() => { setStep(1); setResult(null); setDrafts([]); setAdded(null); }}>Generate more from this document</Button>
              <Button variant="outline" onClick={reset}>Upload another document</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {editing && <QuestionFormDialog open onClose={() => setEditing(null)} initial={editing.form} lockStatus title="Edit draft question" description="Edits are re-validated. Numerical answers must still match the deterministic calculation." saveLabel="Save draft" onSave={(f) => saveEdit(f)} />}
    </div>
  );
}
