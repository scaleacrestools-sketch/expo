'use client';
import * as React from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { Difficulty, Question, QuestionType } from '@/types';
import { Alert, Badge, Button, Dialog } from '@/components/ui';
import { api } from '@/hooks/use-session';
import { isDuplicate } from '@/features/ai/generator';
import { ALL_SUBJECTS, TYPE_LABEL, dedupeKey } from '@/features/questions/use-question-bank';
import { downloadFile, toCsv } from '@/lib/utils';

type Cell = string | number | null;
export interface ImportRow { line: number; question?: Omit<Question, 'id' | 'version' | 'createdAt' | 'updatedAt'>; errors: string[]; text: string }

const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
export const IMPORT_COLUMNS = ['text', 'type', 'option_a', 'option_b', 'option_c', 'option_d', 'option_e', 'option_f', 'correct', 'explanation', 'subject', 'topic', 'subtopic', 'difficulty', 'marks', 'audience'];

export function questionToCsvRow(q: Question) {
  return {
    id: q.id, text: q.text, type: q.type,
    ...Object.fromEntries(LETTERS.map((l, i) => [`option_${l}`, q.options[i] ?? ''])),
    correct: q.correct.map((c) => String.fromCharCode(65 + c)).join('|'), explanation: q.explanation, subject: q.subject, topic: q.topic, subtopic: q.subtopic ?? '',
    difficulty: q.difficulty, marks: q.marks, audience: q.audience, source: q.source, review_status: q.reviewStatus, published: q.published ? 'yes' : 'no', version: q.version,
  };
}

const TEMPLATE = toCsv([
  { text: 'A company reports revenue of ₹200 Cr and EBITDA of ₹50 Cr. What is its EBITDA margin?', type: 'CALCULATION', option_a: '20%', option_b: '25%', option_c: '40%', option_d: '50%', option_e: '', option_f: '', correct: 'B', explanation: 'EBITDA margin = 50 / 200 = 25%.', subject: 'Accounting and Finance Fundamentals', topic: 'Margins', subtopic: '', difficulty: 'BEGINNER', marks: 2, audience: 'ALL' },
  { text: 'Which of the following are non-cash charges in the income statement?', type: 'MULTIPLE', option_a: 'Depreciation', option_b: 'Amortisation', option_c: 'Salaries paid', option_d: 'Rent paid', option_e: '', option_f: '', correct: 'A|B', explanation: 'Depreciation and amortisation allocate past capital spending and involve no cash outflow in the period.', subject: 'Accounting and Finance Fundamentals', topic: 'Non-cash Items', subtopic: '', difficulty: 'INTERMEDIATE', marks: 2, audience: 'ALL' },
]);

export function parseImport(rows: Cell[][], existing: string[], defaultMarks: number): ImportRow[] {
  if (rows.length < 2) return [];
  const header = rows[0].map((c) => norm(String(c ?? '')));
  const col = (name: string, ...alts: string[]) => [name, ...alts].map((n) => header.indexOf(n)).find((i) => i >= 0) ?? -1;
  const idx = {
    text: col('text', 'question', 'question_text'), type: col('type', 'question_type'), correct: col('correct', 'correct_answer', 'answer'), explanation: col('explanation', 'answer_explanation'),
    subject: col('subject'), topic: col('topic'), subtopic: col('subtopic'), difficulty: col('difficulty'), marks: col('marks'), audience: col('audience', 'target_audience'),
    options: LETTERS.map((l) => col(`option_${l}`, `option${l}`, l)),
  };
  const seen = [...existing];
  return rows.slice(1).map((r, i) => {
    const get = (j: number) => (j >= 0 && r[j] != null ? String(r[j]).trim() : '');
    const errors: string[] = [];
    const text = get(idx.text);
    if (idx.text < 0) errors.push('Missing "text" column');
    else if (text.length < 12) errors.push('Question text is too short');
    else if (text.length > 900) errors.push('Question text is longer than 900 characters');
    const options = idx.options.map(get).filter((o) => o !== '');
    if (options.length < 2) errors.push('At least two options are required');
    if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) errors.push('Options must be unique');
    const correct = [...new Set(get(idx.correct).split(/[|,;\s]+/).filter(Boolean).map((t) => (/^[a-f]$/i.test(t) ? t.toLowerCase().charCodeAt(0) - 97 : /^[1-6]$/.test(t) ? Number(t) - 1 : -1)))].sort();
    if (!correct.length) errors.push('Correct answer is missing (use letters such as B or A|C)');
    else if (correct.some((c) => c < 0 || c >= options.length)) errors.push('Correct answer does not match an option');
    const rawType = norm(get(idx.type)).toUpperCase();
    let type = (rawType || (correct.length > 1 ? 'MULTIPLE' : 'SINGLE')) as QuestionType;
    if (!(type in TYPE_LABEL)) { errors.push(`Unknown question type "${get(idx.type)}"`); type = 'SINGLE'; }
    if (type === 'MULTIPLE' && correct.length < 2) errors.push('Multiple-answer questions need two or more correct options');
    if (type !== 'MULTIPLE' && correct.length > 1) errors.push('Only multiple-answer questions can have more than one correct option');
    const subject = ALL_SUBJECTS.find((s) => s.toLowerCase() === get(idx.subject).toLowerCase());
    if (!subject) errors.push(get(idx.subject) ? `Unknown subject "${get(idx.subject)}"` : 'Subject is missing');
    const topic = get(idx.topic); if (topic.length < 2) errors.push('Topic is missing');
    const difficulty = (get(idx.difficulty).toUpperCase() || 'INTERMEDIATE') as Difficulty;
    if (!['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].includes(difficulty)) errors.push(`Unknown difficulty "${get(idx.difficulty)}"`);
    const marks = get(idx.marks) === '' ? defaultMarks : Number(get(idx.marks));
    if (!(marks >= 0.5 && marks <= 10)) errors.push('Marks must be between 0.5 and 10');
    const audience = (get(idx.audience).toUpperCase() || 'ALL') as Question['audience'];
    if (!['ALL', 'FRESHER', 'PROFESSIONAL'].includes(audience)) errors.push(`Unknown audience "${get(idx.audience)}"`);
    if (!errors.length && isDuplicate(dedupeKey({ text }), seen)) errors.push('Duplicate of an existing question or an earlier row');
    if (errors.length) return { line: i + 2, errors, text };
    seen.push(dedupeKey({ text }));
    return {
      line: i + 2, errors, text,
      question: {
        text, type, options, correct, explanation: get(idx.explanation), subject: subject!, topic, subtopic: get(idx.subtopic) || undefined, difficulty, marks,
        estSeconds: difficulty === 'ADVANCED' ? 80 : difficulty === 'BEGINNER' ? 35 : 55, audience, source: 'IMPORT', reviewStatus: 'PENDING', published: false,
      },
    };
  });
}

export function ImportDialog({ open, onClose, existing, defaultMarks, onImport }: { open: boolean; onClose: () => void; existing: string[]; defaultMarks: number; onImport: (rows: ImportRow[], fileName: string) => void }) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const [rows, setRows] = React.useState<ImportRow[] | null>(null);
  const [fileName, setFileName] = React.useState('');
  const input = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { if (open) { setRows(null); setError(''); setFileName(''); } }, [open]);

  const onFile = async (file?: File) => {
    if (!file) return;
    setError(''); setRows(null); setFileName(file.name);
    if (!/\.(csv|xlsx)$/i.test(file.name)) { setError('Choose a .csv or .xlsx file.'); return; }
    setBusy(true);
    const fd = new FormData(); fd.append('file', file);
    // The same hardened upload route used by the AI generator validates and parses the file in memory.
    const r = await api<{ document: { sheets: { name: string; rows: Cell[][] }[] } }>('/api/documents/extract', fd);
    setBusy(false);
    if (!r.ok) { setError(r.message); return; }
    const sheet = r.data.document.sheets[0];
    if (!sheet || sheet.rows.length < 2) { setError('The file has no data rows. Use the template to see the expected columns.'); return; }
    const parsed = parseImport(sheet.rows, existing, defaultMarks);
    if (!parsed.length) { setError('No rows could be read from the file.'); return; }
    setRows(parsed);
  };
  const valid = rows?.filter((r) => r.question) ?? [];
  const invalid = rows?.filter((r) => !r.question) ?? [];

  return (
    <Dialog open={open} onClose={onClose} title="Import questions" description="Upload a CSV or Excel file. Every row is validated before anything is added." size="xl"
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="dark" disabled={!valid.length} onClick={() => onImport(valid, fileName)} data-testid="confirm-import">Import {valid.length || ''} valid question{valid.length === 1 ? '' : 's'}</Button></>}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-line bg-surface/60 p-4">
          <FileSpreadsheet className="h-8 w-8 shrink-0 text-ink-400" />
          <div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink-900">{fileName || 'Choose a .csv or .xlsx file (up to 4 MB)'}</p><p className="text-[13px] text-ink-500">Columns: {IMPORT_COLUMNS.join(', ')}</p></div>
          <input ref={input} type="file" accept=".csv,.xlsx" className="sr-only" aria-label="Question import file" data-testid="import-file" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
          <Button variant="outline" size="sm" onClick={() => downloadFile('finsckool-question-import-template.csv', TEMPLATE)}><Download className="h-3.5 w-3.5" />Template</Button>
          <Button variant="dark" size="sm" loading={busy} onClick={() => input.current?.click()}><Upload className="h-3.5 w-3.5" />Choose file</Button>
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        <Alert tone="info">Imported questions are saved as <strong>Pending review</strong> and unpublished. They can be drawn into candidate papers only after a reviewer approves and publishes them.</Alert>
        {rows && (
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[13px]"><Badge tone="green">{valid.length} valid</Badge><Badge tone={invalid.length ? 'red' : 'slate'}>{invalid.length} rejected</Badge><span className="text-ink-500">Rejected rows are skipped; fix them in the file and import again.</span></div>
            <div className="scroll-thin max-h-[46vh] overflow-auto rounded-lg border border-line">
              <table className="w-full min-w-[640px] border-collapse text-[13px]" data-testid="import-preview">
                <thead className="sticky top-0 bg-surface"><tr><th className="th">Row</th><th className="th">Question</th><th className="th">Subject</th><th className="th">Answer</th><th className="th">Validation</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.line} className={r.question ? '' : 'bg-danger-soft/50'}>
                      <td className="td tabular">{r.line}</td>
                      <td className="td max-w-[300px]"><span className="line-clamp-2">{r.text || <em className="text-ink-400">empty</em>}</span></td>
                      <td className="td">{r.question?.subject ?? ''}</td>
                      <td className="td tabular">{r.question ? r.question.correct.map((c) => String.fromCharCode(65 + c)).join(', ') : ''}</td>
                      <td className="td">{r.question ? <Badge tone="green" dot>Valid</Badge> : <ul className="space-y-0.5 text-xs text-red-700">{r.errors.map((e) => <li key={e}>{e}</li>)}</ul>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
