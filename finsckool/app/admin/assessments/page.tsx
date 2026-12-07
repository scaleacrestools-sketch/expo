'use client';
import * as React from 'react';
import Link from 'next/link';
import { Eye, Settings2 } from 'lucide-react';
import { Alert, Button, ConfirmDialog, MetricStrip, PageHeader, PageSkeleton, Section, buttonClass, useToast } from '@/components/ui';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { setAssessmentStatus } from '@/services/mock/actions-content';
import { ASSESSMENT_STATUS, AssessmentStatusText, CandidatePreview, type AssessmentStatus } from '@/components/admin/content/assessment-shared';
import { fmtDateTime, relTime } from '@/lib/utils';

const DIFFS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;

export default function AssessmentsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [preview, setPreview] = React.useState(false);
  const [confirm, setConfirm] = React.useState<AssessmentStatus | null>(null);
  if (!db) return <PageSkeleton />;

  const a = db.settings.assessment;
  const p = db.settings.proctoring;
  const live = db.attempts.filter((t) => t.status === 'IN_PROGRESS').length;
  const submitted = db.attempts.filter((t) => t.status === 'SUBMITTED').length;
  const changes = db.audit.filter((l) => l.entity === 'assessments').slice(0, 8);
  const lastChange = changes[0];
  const next: { to: AssessmentStatus; label: string }[] = a.status === 'PUBLISHED' ? [{ to: 'DRAFT', label: 'Move to draft' }, { to: 'ARCHIVED', label: 'Archive' }]
    : a.status === 'DRAFT' ? [{ to: 'PUBLISHED', label: 'Publish' }, { to: 'ARCHIVED', label: 'Archive' }] : [{ to: 'DRAFT', label: 'Restore as draft' }];
  const confirmCopy: Record<AssessmentStatus, { title: string; body: string; label: string }> = {
    PUBLISHED: { title: 'Publish this assessment?', body: 'Candidates with a verified payment will be able to start it. Attempts already in progress keep the paper they were issued.', label: 'Publish' },
    DRAFT: { title: 'Move this assessment to draft?', body: `New candidates will not be offered the assessment until it is published again. ${live} attempt${live === 1 ? '' : 's'} in progress will continue unchanged.`, label: 'Move to draft' },
    ARCHIVED: { title: 'Archive this assessment?', body: `It will be closed to new attempts. Completed results and reports stay available. ${live} attempt${live === 1 ? '' : 's'} in progress will continue unchanged.`, label: 'Archive' },
  };

  return (
    <div>
      <PageHeader title="Assessments" description="Each assessment has one definition and a blueprint per candidate type."
        actions={<><Button variant="outline" onClick={() => setPreview(true)}><Eye className="h-4 w-4" />Candidate preview</Button><Link href="/admin/assessment-builder" className={buttonClass('primary')} data-testid="open-builder"><Settings2 className="h-4 w-4" />Open builder</Link></>} />

      <MetricStrip className="mb-5" items={[
        { label: 'Assessments', value: 1, hint: ASSESSMENT_STATUS[a.status]?.label },
        { label: 'Attempts in progress', value: live, hint: 'Unaffected by edits' },
        { label: 'Attempts submitted', value: submitted },
        { label: 'Blueprints', value: db.blueprints.length, hint: 'One per candidate type' },
        { label: 'Last change', value: <span className="text-[15px]">{lastChange ? relTime(lastChange.at) : 'None recorded'}</span>, hint: lastChange?.actor },
      ]} />

      <Section title="All assessments" flush className="mb-5 overflow-hidden">
        <div className="scroll-thin overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse" data-testid="assessments-table">
            <thead><tr className="border-b border-line">
              <th className="th">Assessment</th><th className="th">Status</th><th className="th text-right">Questions</th><th className="th text-right">Marks</th><th className="th text-right">Duration</th>
              <th className="th text-right">Attempts</th><th className="th">Validity</th><th className="th">Last published</th><th className="th text-right">Actions</th>
            </tr></thead>
            <tbody>
              <tr className="align-top">
                <td className="td max-w-[340px] whitespace-normal">
                  <Link href="/admin/assessment-builder" className="font-medium text-ink-900 hover:underline">{a.name}</Link>
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-ink-500">{a.description}</p>
                </td>
                <td className="td"><AssessmentStatusText status={a.status} /></td>
                <td className="td tabular text-right">{a.totalQuestions}</td>
                <td className="td tabular text-right">{a.totalMarks}</td>
                <td className="td tabular text-right">{a.durationMinutes} min</td>
                <td className="td tabular text-right">{a.maxAttempts}</td>
                <td className="td tabular whitespace-nowrap">{a.accessHours} hours</td>
                <td className="td whitespace-nowrap text-ink-500">{a.publishedAt ? fmtDateTime(a.publishedAt) : a.status === 'PUBLISHED' ? 'Since initial setup' : 'Not published'}</td>
                <td className="td">
                  <div className="flex justify-end gap-1.5">
                    {next.map((x) => <Button key={x.to} variant="outline" size="sm" onClick={() => setConfirm(x.to)} data-testid={`status-${x.to}`}>{x.label}</Button>)}
                    <Link href="/admin/assessment-builder" className={buttonClass('outline', 'sm')}>Edit</Link>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-4 py-2.5 text-[12.5px] text-ink-500">This build runs a single assessment. Running several assessments side by side needs the production database.</p>
      </Section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Section title="Blueprints" description="Candidates are routed by the candidate type chosen at registration." flush className="overflow-hidden"
          actions={<Link href="/admin/assessment-builder#subjects" className="link text-[13px]">Edit distribution</Link>}>
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse">
              <thead><tr className="border-b border-line"><th className="th">Blueprint</th><th className="th text-right">Subjects</th><th className="th text-right">Questions</th>{DIFFS.map((d) => <th key={d} className="th text-right">{d.charAt(0) + d.slice(1).toLowerCase()}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">
                {db.blueprints.map((b) => (
                  <tr key={b.id}><td className="td font-medium text-ink-900">{b.name}</td><td className="td tabular text-right">{b.subjects.filter((s) => s.count > 0).length}</td><td className="td tabular text-right">{b.subjects.reduce((s, x) => s + x.count, 0)}</td>{DIFFS.map((d) => <td key={d} className="td tabular text-right">{b.difficulty[d]}%</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-x-6 border-t border-line px-4 py-3 text-[13px] sm:grid-cols-2">
            {[
              ['Negative marking', a.negativeMarking > 0 ? `${a.negativeMarking} per wrong answer` : 'Disabled'],
              ['Randomisation', a.randomise ? 'Questions and options shuffled' : 'Fixed order'],
              ['Result publishing', a.resultPublishing === 'IMMEDIATE' ? 'On submission' : 'After session review'],
              ['Security rules', [p.requireFullscreen && 'Full screen', p.requireWebcam && 'Webcam', p.requireMic && 'Microphone'].filter(Boolean).join(', ') || 'None required'],
            ].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-line py-1.5 last:border-0 sm:[&:nth-last-child(2)]:border-0"><span className="text-ink-500">{k}</span><span className="text-right font-medium text-ink-900">{v}</span></div>)}
          </div>
        </Section>

        <Section title="Change history" description="From the audit log." flush>
          {changes.length ? (
            <ol className="divide-y divide-line">
              {changes.map((l) => (
                <li key={l.id} className="px-4 py-2.5">
                  <div className="flex items-baseline justify-between gap-3"><p className="text-[13px] font-medium text-ink-900">{l.action.replace(/^ASSESSMENT_/, '').replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase())}</p><p className="shrink-0 text-[12px] text-ink-400">{relTime(l.at)}</p></div>
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] text-ink-500">{l.actor}{l.detail ? ` · ${l.detail}` : ''}</p>
                </li>
              ))}
            </ol>
          ) : <p className="px-4 py-6 text-[13px] text-ink-500">No changes recorded yet. Edits made in the builder appear here.</p>}
        </Section>
      </div>

      {live > 0 && <Alert tone="info" className="mt-5">{live} attempt{live === 1 ? ' is' : 's are'} in progress. Each one runs on the paper snapshot it was issued at the start, so status changes and edits apply to new attempts only.</Alert>}

      <CandidatePreview open={preview} onClose={() => setPreview(false)} a={a} blueprints={db.blueprints} security={p} />
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} title={confirm ? confirmCopy[confirm].title : ''} description={confirm ? confirmCopy[confirm].body : undefined}
        confirmLabel={confirm ? confirmCopy[confirm].label : 'Confirm'} tone={confirm === 'PUBLISHED' ? 'primary' : confirm === 'ARCHIVED' ? 'danger' : 'dark'}
        onConfirm={() => { if (!confirm) return; setAssessmentStatus(confirm, actor); toast({ tone: 'success', title: `Assessment ${ASSESSMENT_STATUS[confirm].label.toLowerCase()}` }); }} />
    </div>
  );
}
