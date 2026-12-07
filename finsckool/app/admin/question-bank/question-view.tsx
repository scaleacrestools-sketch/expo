'use client';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui';
import { DIFF_LABEL, DIFF_TONE, TYPE_LABEL } from '@/features/questions/use-question-bank';
import { cn } from '@/lib/utils';
import type { Difficulty } from '@/types';

export interface ViewableQuestion {
  text: string; type: string; options: string[]; correct: number[]; explanation?: string;
  subject: string; topic: string; subtopic?: string; difficulty: Difficulty; marks: number; estSeconds?: number;
  table?: { headers: string[]; rows: string[][] };
  sourceDoc?: string; sourcePage?: number; sheet?: string; cellRange?: string;
}

export function QuestionTable({ table }: { table: { headers: string[]; rows: string[][] } }) {
  return (
    <div className="scroll-thin mt-3 overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-max border-collapse text-[13px]">
        <thead className="bg-surface"><tr>{table.headers.map((h, i) => <th key={i} className={cn('px-3 py-1.5 text-left font-semibold text-ink-700', i > 0 && 'text-right')}>{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={cn('px-3 py-1.5 text-ink-700', j > 0 && 'tabular text-right')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Renders a question as a candidate sees it; with showAnswers it also reveals the key, explanation and source reference. */
export function QuestionView({ q, showAnswers = true, compact }: { q: ViewableQuestion; showAnswers?: boolean; compact?: boolean }) {
  const refs = [q.sourceDoc && `Document: ${q.sourceDoc}`, q.sourcePage != null && `Page ${q.sourcePage}`, q.sheet && `Sheet: ${q.sheet}`, q.cellRange && `Cells: ${q.cellRange}`].filter(Boolean) as string[];
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone="slate">{TYPE_LABEL[q.type] ?? q.type}</Badge>
        <Badge tone={DIFF_TONE[q.difficulty]}>{DIFF_LABEL[q.difficulty]}</Badge>
        <Badge tone="neutral">{q.subject}</Badge>
        <span className="text-xs text-ink-400">{q.topic}{q.subtopic ? ` · ${q.subtopic}` : ''} · {q.marks} mark{q.marks === 1 ? '' : 's'}{q.estSeconds ? ` · about ${q.estSeconds}s` : ''}</span>
      </div>
      <p className={cn('mt-2.5 whitespace-pre-wrap font-medium leading-relaxed text-ink-900', compact ? 'text-sm' : 'text-[15px]')}>{q.text}</p>
      {q.table && <QuestionTable table={q.table} />}
      <ul className="mt-3 space-y-1.5">
        {q.options.map((o, i) => { const right = showAnswers && q.correct.includes(i); return (
          <li key={i} className={cn('flex items-start gap-2.5 rounded-lg border px-3 py-2 text-sm', right ? 'border-green-300 bg-success-soft text-green-900' : 'border-line text-ink-700')}>
            <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold', right ? 'bg-success text-white' : 'bg-surface text-ink-500')}>{right ? <Check className="h-3 w-3" /> : String.fromCharCode(65 + i)}</span>
            <span className="min-w-0 break-words">{o}{right && <span className="sr-only"> (correct answer)</span>}</span>
          </li>
        ); })}
      </ul>
      {showAnswers && q.explanation && <div className="mt-3 rounded-lg bg-surface px-3 py-2.5 text-[13px] leading-relaxed text-ink-700"><span className="font-semibold text-ink-900">Explanation: </span>{q.explanation}</div>}
      {showAnswers && refs.length > 0 && <p className="mt-2 text-xs text-ink-400">Source reference: {refs.join(' · ')}</p>}
    </div>
  );
}
