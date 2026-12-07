'use client';
import * as React from 'react';
import type { Blueprint, Settings } from '@/types';
import { DefList, Drawer, Segmented } from '@/components/ui';
import { cn } from '@/lib/utils';

type A = Settings['assessment'];
export type AssessmentStatus = A['status'];

export const ASSESSMENT_STATUS: Record<AssessmentStatus, { label: string; dot: string; note: string }> = {
  DRAFT: { label: 'Draft', dot: 'bg-warning', note: 'Not offered to new candidates until it is published.' },
  PUBLISHED: { label: 'Published', dot: 'bg-success', note: 'Offered to candidates with a verified payment.' },
  ARCHIVED: { label: 'Archived', dot: 'bg-ink-300', note: 'Closed to new attempts. Past results stay readable.' },
};

export function AssessmentStatusText({ status, className }: { status: AssessmentStatus; className?: string }) {
  const s = ASSESSMENT_STATUS[status] ?? ASSESSMENT_STATUS.DRAFT;
  return <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-ink-900', className)} data-testid="assessment-status"><span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} aria-hidden />{s.label}</span>;
}

const n = (v: number, fallback = '?') => (Number.isFinite(v) ? String(v) : fallback);

/** What a candidate is told about the assessment before starting. Built only from the values in the form. */
export function CandidatePreview({ open, onClose, a, blueprints, security }: {
  open: boolean; onClose: () => void; a: A; blueprints: Blueprint[];
  security: { requireWebcam: boolean; requireMic: boolean; requireFullscreen: boolean; warnAfter: number; flagAfter: number };
}) {
  const [aud, setAud] = React.useState<Blueprint['audience']>('FRESHER');
  const bp = blueprints.find((b) => b.audience === aud) ?? blueprints[0];
  const rules = [
    `${n(a.maxAttempts)} attempt${a.maxAttempts === 1 ? '' : 's'} permitted. The timer cannot be paused once the examination starts.`,
    a.negativeMarking > 0 ? `${a.negativeMarking} mark${a.negativeMarking === 1 ? '' : 's'} deducted for each wrong answer.` : 'No negative marking.',
    a.calculatorAllowed ? 'An on-screen calculator is provided. No other tools are permitted.' : 'Calculators and other tools are not permitted.',
    security.requireFullscreen ? 'The examination runs in full screen. Leaving it is recorded.' : 'Full screen is recommended.',
    [security.requireWebcam && 'webcam', security.requireMic && 'microphone'].filter(Boolean).length ? `A working ${[security.requireWebcam && 'webcam', security.requireMic && 'microphone'].filter(Boolean).join(' and ')} is required, with your consent.` : 'Webcam and microphone are not required.',
    a.resultPublishing === 'IMMEDIATE' ? 'Your result is available as soon as you submit.' : 'Your result is released after the session has been reviewed.',
    a.discloseAnswers ? 'Correct answers are shown in your report.' : 'The report shows your outcome per topic. The answer key is not disclosed.',
  ];
  return (
    <Drawer open={open} onClose={onClose} title="Candidate preview" description="Built from the values currently in the form, including unsaved changes." width="lg">
      <div data-testid="candidate-preview">
        <p className="label">Assessment</p>
        <h3 className="mt-1 text-[18px] font-semibold leading-6 text-ink-900">{a.name || 'Untitled assessment'}</h3>
        {a.description && <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-500">{a.description}</p>}

        <dl className="mt-4 grid grid-cols-2 border-l border-t border-line sm:grid-cols-4">
          {[['Questions', n(a.totalQuestions)], ['Total marks', n(a.totalMarks)], ['Duration', `${n(a.durationMinutes)} min`], ['Access', `${n(a.accessHours)} hours`]].map(([k, v]) => (
            <div key={k} className="border-b border-r border-line px-3 py-2.5"><dt className="label">{k}</dt><dd className="tabular mt-0.5 text-[16px] font-semibold text-ink-900">{v}</dd></div>
          ))}
        </dl>

        <div className="mt-6 flex items-center justify-between gap-3">
          <h4 className="text-[13.5px] font-semibold text-ink-900">Subject distribution</h4>
          {blueprints.length > 1 && <Segmented size="sm" label="Candidate type" value={aud} onChange={setAud} options={blueprints.map((b) => ({ value: b.audience, label: b.name }))} />}
        </div>
        {bp && (
          <table className="mt-2 w-full border-collapse">
            <thead><tr><th className="th border-y border-line">Subject</th><th className="th border-y border-line text-right">Questions</th><th className="th border-y border-line text-right">Marks</th></tr></thead>
            <tbody>
              {bp.subjects.map((s) => (
                <tr key={s.subject} className="border-b border-line"><td className="td">{s.subject}</td><td className="td tabular text-right">{n(s.count, '0')}</td><td className="td tabular text-right">{Number.isFinite(s.count * a.marksPerQuestion) ? s.count * a.marksPerQuestion : '?'}</td></tr>
              ))}
            </tbody>
          </table>
        )}

        <h4 className="mt-6 text-[13.5px] font-semibold text-ink-900">Rules shown to the candidate</h4>
        <ol className="mt-2 space-y-1.5 text-[13.5px] leading-relaxed text-ink-700">
          {rules.map((r, i) => <li key={i} className="flex gap-2.5"><span className="tabular w-4 shrink-0 text-ink-400">{i + 1}.</span><span>{r}</span></li>)}
        </ol>

        <h4 className="mt-6 text-[13.5px] font-semibold text-ink-900">Eligibility and validity</h4>
        <DefList className="mt-1" items={[
          ['Who can take it', a.eligibility || 'Not specified'],
          ['Access window', `${n(a.accessHours)} hours from payment verification`],
          ['Question order', a.randomise ? 'Randomised for every candidate' : 'Same order for every candidate'],
        ]} />
        <p className="mt-5 text-[12px] leading-relaxed text-ink-400">Questions and the answer key are never part of this preview. The paper itself is drawn on the server when an attempt starts.</p>
      </div>
    </Drawer>
  );
}
