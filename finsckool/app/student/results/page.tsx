'use client';
import Link from 'next/link';
import { MetricStrip, PageHeader, Section, StatusBadge, buttonClass } from '@/components/ui';
import { BandScale, Locked, ScoreTable, StudentGate } from '@/components/student/bits';
import { journeyState } from '@/hooks/use-student';
import { cn, fmtDateTime, fmtDuration, titleCase } from '@/lib/utils';

export default function Results() {
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const r = attempt?.result;
        if (!reportReleased || !r) return (<div><PageHeader title="Results" /><Locked state={journeyState(student)} /></div>);
        const a = db.settings.assessment;
        return (
          <div>
            <PageHeader title="Results" description={`${a.name}. Submitted ${fmtDateTime(r.submittedAt)}.`} actions={<Link href="/student/career-report" className={buttonClass('primary', 'md')}>Open Career Report</Link>} />
            <MetricStrip items={[
              { label: 'Overall score', value: `${r.scorePct}%` },
              { label: 'Marks', value: <span data-testid="result-marks">{r.marksAwarded} / {r.totalMarks}</span> },
              { label: 'Correct', value: r.correct }, { label: 'Incorrect', value: r.incorrect }, { label: 'Unanswered', value: r.unanswered },
              { label: 'Time taken', value: fmtDuration(r.timeTakenSec), hint: r.autoSubmitted ? 'Submitted automatically at time limit' : undefined },
            ]} />

            <Section title="Screening outcome" className="mt-5" actions={<span className="flex items-center gap-2 text-[12.5px] text-ink-500">Security review <StatusBadge status={student.securityStatus} /></span>}>
              <p className="text-[15px] font-semibold text-ink-900" data-testid="result-category">{r.category.label}</p>
              <p className="mt-0.5 max-w-2xl text-[13px] text-ink-500">{a.categories.find((c) => c.key === r.category.key)?.description}</p>
              <div className="mt-4"><BandScale score={r.scorePct} /></div>
            </Section>

            <div className="mt-5 grid items-start gap-5 lg:grid-cols-2 [&>*]:min-w-0">
              <Section title="Subject-wise performance" flush><ScoreTable rows={r.bySubject} head="Subject" /></Section>
              <Section title="Difficulty-wise performance" flush>
                <ScoreTable rows={r.byDifficulty} head="Difficulty" labelFor={titleCase} />
                <p className="border-t border-line px-4 py-3 text-[12.5px] leading-relaxed text-ink-500">Scores are calculated on the server from your submitted answers. {a.negativeMarking > 0 ? `${a.negativeMarking} mark is deducted for each incorrect answer.` : 'There is no negative marking.'} Tick marks on each bar show the 60% and 80% thresholds.</p>
              </Section>
            </div>

            <Section title="Question-level outcomes" className="mt-5" description={a.discloseAnswers ? 'Whether each question was answered correctly. Answer keys are not shown.' : undefined}>
              {a.discloseAnswers ? (<>
                <div className="grid grid-cols-10 gap-1 sm:grid-cols-[repeat(25,minmax(0,1fr))]">
                  {r.outcomes.map((o) => <span key={o.n} title={`Q${o.n}: ${o.subject}, ${o.outcome.toLowerCase()}`} className={cn('tabular flex h-7 items-center justify-center rounded border text-[11.5px] font-medium', o.outcome === 'CORRECT' ? 'border-ink bg-ink text-white' : o.outcome === 'INCORRECT' ? 'border-danger bg-danger-soft text-danger' : 'border-line bg-white text-ink-400')}>{o.n}</span>)}
                </div>
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-ink-500"><span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-ink align-middle" />Correct</span><span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm border border-danger bg-danger-soft align-middle" />Incorrect</span><span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm border border-line align-middle" />Unanswered</span></p>
              </>) : <p className="max-w-3xl text-[13px] leading-relaxed text-ink-500">To protect the reusable question bank, individual questions and answer keys are not shown after the assessment. The subject-wise and difficulty-wise tables above reflect every answer you submitted.</p>}
            </Section>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-500">Outcomes are provisional internal screening categories based on one assessment. They are not a universal employer eligibility standard and say nothing final about your career prospects.</p>
          </div>
        );
      }}
    </StudentGate>
  );
}
