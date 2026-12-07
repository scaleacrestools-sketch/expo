'use client';
import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Difficulty, Question, QuestionType } from '@/types';
import { Alert, Button, Checkbox, Dialog, Field, Input, Select, Textarea } from '@/components/ui';
import { ALL_SUBJECTS, DIFF_LABEL, TYPE_LABEL } from '@/features/questions/use-question-bank';
import { cn } from '@/lib/utils';
import { QuestionView } from './question-view';

export interface QuestionDraftForm {
  text: string; type: QuestionType; options: string[]; correct: number[]; explanation: string;
  subject: string; topic: string; subtopic: string; difficulty: Difficulty; marks: number; estSeconds: number;
  audience: Question['audience']; tableText: string; reviewStatus: Question['reviewStatus']; published: boolean;
}

export const emptyForm = (marks: number): QuestionDraftForm => ({
  text: '', type: 'SINGLE', options: ['', '', '', ''], correct: [], explanation: '', subject: ALL_SUBJECTS[0], topic: '', subtopic: '',
  difficulty: 'INTERMEDIATE', marks, estSeconds: 55, audience: 'ALL', tableText: '', reviewStatus: 'PENDING', published: false,
});
export const tableToText = (t?: Question['table']) => (t ? [t.headers.join(' | '), ...t.rows.map((r) => r.join(' | '))].join('\n') : '');
export function textToTable(s: string): Question['table'] | undefined {
  const lines = s.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return undefined;
  const cells = lines.map((l) => l.split('|').map((c) => c.trim()));
  return { headers: cells[0], rows: cells.slice(1) };
}
export const formFromQuestion = (q: Question): QuestionDraftForm => ({
  text: q.text, type: q.type, options: [...q.options], correct: [...q.correct], explanation: q.explanation, subject: q.subject, topic: q.topic, subtopic: q.subtopic ?? '',
  difficulty: q.difficulty, marks: q.marks, estSeconds: q.estSeconds, audience: q.audience, tableText: tableToText(q.table), reviewStatus: q.reviewStatus, published: q.published,
});

export function validateForm(f: QuestionDraftForm) {
  const e: Record<string, string> = {};
  if (f.text.trim().length < 12) e.text = 'Enter the question text (at least 12 characters).';
  if (f.text.length > 900) e.text = 'Keep the question under 900 characters.';
  const opts = f.options.map((o) => o.trim());
  if (opts.length < 2 || opts.some((o) => !o)) e.options = 'Every option needs text. Remove empty options (minimum 2).';
  else if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) e.options = 'Options must be different from each other.';
  if (!f.correct.length) e.correct = 'Mark the correct answer.';
  else if (f.type === 'MULTIPLE' && f.correct.length < 2) e.correct = 'A multiple-answer question needs at least two correct options.';
  else if (f.type !== 'MULTIPLE' && f.correct.length > 1) e.correct = 'This question type takes exactly one correct option.';
  if (!f.subject) e.subject = 'Choose a subject.';
  if (f.topic.trim().length < 2) e.topic = 'Enter a topic.';
  if (!(f.marks >= 0.5 && f.marks <= 10)) e.marks = 'Enter 0.5 to 10 marks.';
  if (!(Number.isInteger(f.estSeconds) && f.estSeconds >= 10 && f.estSeconds <= 600)) e.estSeconds = 'Enter 10 to 600 seconds.';
  if (f.tableText.trim()) {
    const t = textToTable(f.tableText);
    if (!t) e.tableText = 'A table needs a header line and at least one data line.';
    else if (t.rows.some((r) => r.length !== t.headers.length)) e.tableText = 'Every line must have the same number of cells as the header line.';
  }
  if (f.published && f.reviewStatus !== 'APPROVED') e.published = 'Only approved questions can be published.';
  return e;
}

export function QuestionFormDialog({ open, onClose, initial, title, description, onSave, lockStatus, saveLabel = 'Save question' }: {
  open: boolean; onClose: () => void; initial: QuestionDraftForm; title: string; description?: string;
  onSave: (f: QuestionDraftForm, change: string) => void; lockStatus?: boolean; saveLabel?: string;
}) {
  const [f, setF] = React.useState(initial);
  const [touched, setTouched] = React.useState(false);
  const [change, setChange] = React.useState('');
  React.useEffect(() => { if (open) { setF(initial); setTouched(false); setChange(''); } }, [open, initial]);
  const errors = validateForm(f);
  const err = (k: string) => (touched ? errors[k] : undefined);
  const set = <K extends keyof QuestionDraftForm>(k: K, v: QuestionDraftForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const multi = f.type === 'MULTIPLE';
  const setType = (t: QuestionType) => setF((x) => ({
    ...x, type: t,
    options: t === 'TRUE_FALSE' ? ['True', 'False'] : x.type === 'TRUE_FALSE' ? ['', '', '', ''] : x.options,
    correct: t === 'TRUE_FALSE' || x.type === 'TRUE_FALSE' ? [] : t === 'MULTIPLE' ? x.correct : x.correct.slice(0, 1),
  }));
  const toggleCorrect = (i: number) => set('correct', multi ? (f.correct.includes(i) ? f.correct.filter((c) => c !== i) : [...f.correct, i].sort()) : [i]);
  const removeOption = (i: number) => setF((x) => ({ ...x, options: x.options.filter((_, j) => j !== i), correct: x.correct.filter((c) => c !== i).map((c) => (c > i ? c - 1 : c)) }));
  const [asCandidate, setAsCandidate] = React.useState(false);
  const previewTable = textToTable(f.tableText);
  const submit = () => { setTouched(true); if (Object.keys(errors).length) return; onSave({ ...f, text: f.text.trim(), options: f.options.map((o) => o.trim()), topic: f.topic.trim(), subtopic: f.subtopic.trim(), explanation: f.explanation.trim() }, change.trim()); };

  return (
    <Dialog open={open} onClose={onClose} title={title} description={description} size="xl"
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={submit} data-testid="save-question">{saveLabel}</Button></>}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-4">
        {touched && Object.keys(errors).length > 0 && <Alert tone="error">Fix the highlighted fields before saving.</Alert>}
        <Field label="Question text" htmlFor="q-text" error={err('text')} required><Textarea id="q-text" data-autofocus rows={3} value={f.text} invalid={!!err('text')} onChange={(e) => set('text', e.target.value)} /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Question type" htmlFor="q-type" required><Select id="q-type" value={f.type} onChange={(e) => setType(e.target.value as QuestionType)}>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
          <Field label="Difficulty" htmlFor="q-diff" required><Select id="q-diff" value={f.difficulty} onChange={(e) => set('difficulty', e.target.value as Difficulty)}>{Object.entries(DIFF_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
          <Field label="Target audience" htmlFor="q-aud" required><Select id="q-aud" value={f.audience} onChange={(e) => set('audience', e.target.value as Question['audience'])}><option value="ALL">All candidates</option><option value="FRESHER">Freshers and students</option><option value="PROFESSIONAL">Working professionals</option></Select></Field>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-[13px] font-medium text-ink-700">Answer options <span className="text-danger" aria-hidden>*</span> <span className="font-normal text-ink-400">({multi ? 'tick every correct option' : 'select the one correct option'})</span></legend>
          <div className="space-y-2">
            {f.options.map((o, i) => (
              <div key={i} className={cn('flex items-center gap-2 rounded-md border px-2.5 py-1', f.correct.includes(i) ? 'border-success bg-success-soft' : 'border-line-strong')}>
                {multi
                  ? <Checkbox aria-label={`Option ${String.fromCharCode(65 + i)} is correct`} checked={f.correct.includes(i)} onChange={() => toggleCorrect(i)} />
                  : <input type="radio" name="q-correct" aria-label={`Option ${String.fromCharCode(65 + i)} is correct`} checked={f.correct.includes(i)} onChange={() => toggleCorrect(i)} className="h-4 w-4 shrink-0 accent-[#16A34A]" />}
                <span className="w-4 shrink-0 text-[12px] font-semibold text-ink-500">{String.fromCharCode(65 + i)}</span>
                <input aria-label={`Option ${String.fromCharCode(65 + i)} text`} value={o} disabled={f.type === 'TRUE_FALSE'} maxLength={300} onChange={(e) => set('options', f.options.map((x, j) => (j === i ? e.target.value : x)))} className="min-w-0 flex-1 bg-transparent py-1 text-sm text-ink-900 outline-none placeholder:text-ink-300" placeholder="Option text" />
                {f.type !== 'TRUE_FALSE' && <button type="button" aria-label={`Remove option ${String.fromCharCode(65 + i)}`} disabled={f.options.length <= 2} onClick={() => removeOption(i)} className="rounded p-1 text-ink-400 hover:bg-white hover:text-danger disabled:opacity-30"><Trash2 className="h-3.5 w-3.5" /></button>}
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between">
            {f.type !== 'TRUE_FALSE' && f.options.length < 6 ? <Button variant="ghost" size="sm" onClick={() => set('options', [...f.options, ''])}><Plus className="h-3.5 w-3.5" />Add option</Button> : <span />}
            {(err('options') || err('correct')) && <p role="alert" className="text-xs text-danger">{err('options') ?? err('correct')}</p>}
          </div>
        </fieldset>

        <Field label="Answer explanation" htmlFor="q-exp" hint="Shown to reviewers. Shown to candidates only if answer disclosure is enabled."><Textarea id="q-exp" rows={2} value={f.explanation} maxLength={900} onChange={(e) => set('explanation', e.target.value)} /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Subject" htmlFor="q-subj" error={err('subject')} required><Select id="q-subj" value={f.subject} onChange={(e) => set('subject', e.target.value)}>{(ALL_SUBJECTS.includes(f.subject) ? ALL_SUBJECTS : [f.subject, ...ALL_SUBJECTS]).map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
          <Field label="Topic" htmlFor="q-topic" error={err('topic')} required><Input id="q-topic" value={f.topic} maxLength={80} invalid={!!err('topic')} onChange={(e) => set('topic', e.target.value)} /></Field>
          <Field label="Subtopic" htmlFor="q-sub"><Input id="q-sub" value={f.subtopic} maxLength={80} onChange={(e) => set('subtopic', e.target.value)} /></Field>
          <Field label="Marks" htmlFor="q-marks" error={err('marks')} required><Input id="q-marks" type="number" step={0.5} min={0.5} value={Number.isFinite(f.marks) ? f.marks : ''} invalid={!!err('marks')} onChange={(e) => set('marks', e.target.value === '' ? NaN : Number(e.target.value))} /></Field>
          <Field label="Estimated time (seconds)" htmlFor="q-est" error={err('estSeconds')} required><Input id="q-est" type="number" step={5} min={10} value={Number.isFinite(f.estSeconds) ? f.estSeconds : ''} invalid={!!err('estSeconds')} onChange={(e) => set('estSeconds', e.target.value === '' ? NaN : Number(e.target.value))} /></Field>
          {!lockStatus && <Field label="Review status" htmlFor="q-rev" required><Select id="q-rev" value={f.reviewStatus} onChange={(e) => setF((x) => ({ ...x, reviewStatus: e.target.value as Question['reviewStatus'], published: e.target.value === 'APPROVED' ? x.published : false }))}><option value="PENDING">Pending review</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option></Select></Field>}
        </div>
        <Field label="Data table (optional)" htmlFor="q-table" error={err('tableText')} hint="One line per row, cells separated by | and the first line as the header. Example: Particulars | FY2025"><Textarea id="q-table" rows={3} value={f.tableText} invalid={!!err('tableText')} onChange={(e) => set('tableText', e.target.value)} className="font-mono text-[13px]" placeholder={'Particulars | FY2025\nRevenue | ₹50 Cr\nEBITDA | ₹20 Cr'} /></Field>
        {!lockStatus && (
          <label className={cn('flex items-start gap-2.5 rounded-md border border-line px-3 py-2.5 text-[13.5px]', f.reviewStatus !== 'APPROVED' && 'opacity-60')}>
            <Checkbox className="mt-0.5" checked={f.published} disabled={f.reviewStatus !== 'APPROVED'} onChange={(e) => set('published', e.target.checked)} />
            <span><span className="font-medium text-ink-900">Published</span><span className="block text-[13px] text-ink-500">Only approved questions can be published and drawn into candidate papers.</span></span>
          </label>
        )}
        {!lockStatus && <Field label="Change note" htmlFor="q-change" hint="Recorded in the version history."><Input id="q-change" value={change} maxLength={140} onChange={(e) => setChange(e.target.value)} placeholder="What changed and why" /></Field>}
      </div>
      <aside className="min-w-0 lg:sticky lg:top-0 lg:self-start" aria-label="Live preview" data-testid="question-live-preview">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="label">Live preview</p>
          <button type="button" onClick={() => setAsCandidate((v) => !v)} className="text-[12px] text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline">{asCandidate ? 'Show answer key' : 'Show as candidate'}</button>
        </div>
        <div className="rounded-md border border-line bg-surface p-3">
          <div className="rounded-md border border-line bg-white p-3">
            <QuestionView compact showAnswers={!asCandidate} q={{ text: f.text || 'Question text appears here.', type: f.type, options: f.options.map((o, i) => o || `Option ${String.fromCharCode(65 + i)}`), correct: f.correct, explanation: f.explanation, subject: f.subject, topic: f.topic || 'Topic', subtopic: f.subtopic || undefined, difficulty: f.difficulty, marks: Number.isFinite(f.marks) ? f.marks : 0, estSeconds: Number.isFinite(f.estSeconds) ? f.estSeconds : undefined, table: previewTable && previewTable.rows.every((r) => r.length === previewTable.headers.length) ? previewTable : undefined }} />
          </div>
        </div>
        <p className="mt-2 text-[12px] leading-snug text-ink-400">{asCandidate ? 'Candidates see options in a shuffled order and never receive the answer key during a test.' : 'Reviewer view with the answer key and explanation.'}</p>
      </aside>
      </div>
    </Dialog>
  );
}
