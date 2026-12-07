'use client';
import Link from 'next/link';
import { CheckCircle2, CircleSlash, Clock, Lock, Target, XCircle } from 'lucide-react';
import { Alert, Card, CardBody, CardHeader, PageHeader, StatCard, StatusBadge, buttonClass } from '@/components/ui';
import { ReportLocked, StudentGate } from '@/components/assessment/student-bits';
import { ScoreBars } from '@/components/assessment/report-bits';
import { ScoreRing } from '@/components/landing/report-preview';
import { journeyState } from '@/hooks/use-student';
import { cn, fmtDateTime, fmtDuration, titleCase } from '@/lib/utils';

export default function Results() {
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const r = attempt?.result;
        if (!reportReleased || !r) return (<div className="space-y-6"><PageHeader title="Assessment Results" /><ReportLocked state={journeyState(student)} /></div>);
        const disclose = db.settings.assessment.discloseAnswers;
        return (
          <div className="space-y-6">
            <PageHeader title="Assessment Results" description={`${db.settings.assessment.name} · submitted ${fmtDateTime(r.submittedAt)}`} actions={<Link href="/student/career-report" className={buttonClass('primary', 'md')}>Open Career Readiness Report</Link>} />
            <Card className="p-6">
              <div className="flex flex-wrap items-center gap-6">
                <ScoreRing value={r.scorePct} size={132} label="Overall" />
                <div className="min-w-0 flex-1">
                  <p className="eyebrow">Provisional screening category</p>
                  <h2 className="mt-1 text-xl font-bold" data-testid="result-category">{r.category.label}</h2>
                  <p className="mt-1 max-w-xl text-sm text-ink-500">{db.settings.assessment.categories.find((c) => c.key === r.category.key)?.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-ink-500"><span>Security review:</span><StatusBadge status={student.securityStatus} />{r.autoSubmitted && <span className="rounded-full bg-surface px-2 py-0.5">Auto-submitted at time limit</span>}</div>
                </div>
              </div>
            </Card>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <StatCard label="Marks" value={<span data-testid="result-marks">{r.marksAwarded} / {r.totalMarks}</span>} icon={Target} tone="brand" />
              <StatCard label="Correct" value={r.correct} icon={CheckCircle2} tone="green" />
              <StatCard label="Incorrect" value={r.incorrect} icon={XCircle} tone="red" />
              <StatCard label="Unanswered" value={r.unanswered} icon={CircleSlash} />
              <StatCard label="Time taken" value={fmtDuration(r.timeTakenSec)} icon={Clock} />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card><CardHeader title="Subject-wise performance" /><CardBody><ScoreBars rows={r.bySubject} /></CardBody></Card>
              <Card><CardHeader title="Difficulty-wise performance" /><CardBody><ScoreBars rows={r.byDifficulty} labelFor={titleCase} /><p className="mt-5 text-[12.5px] leading-relaxed text-ink-500">Scores are calculated on the server from your submitted answers. {db.settings.assessment.negativeMarking > 0 ? `${db.settings.assessment.negativeMarking} mark is deducted for each incorrect answer.` : 'There is no negative marking.'}</p></CardBody></Card>
            </div>
            <Card>
              <CardHeader title="Question-level outcomes" description={disclose ? 'Whether each question was answered correctly. Answer keys are not shown.' : undefined} />
              <CardBody>
                {disclose ? (
                  <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(25,minmax(0,1fr))]">
                    {r.outcomes.map((o) => <span key={o.n} title={`Q${o.n}: ${o.subject} · ${o.outcome.toLowerCase()}`} className={cn('tabular flex h-8 items-center justify-center rounded-md text-[11.5px] font-semibold', o.outcome === 'CORRECT' ? 'bg-success text-white' : o.outcome === 'INCORRECT' ? 'bg-danger text-white' : 'bg-line text-ink-700')}>{o.n}</span>)}
                  </div>
                ) : <Alert tone="info" title="Question-level details are not disclosed"><span className="flex gap-2"><Lock className="mt-0.5 hidden h-4 w-4" />To protect the reusable question bank, individual questions and answer keys are not shown after the assessment. Your subject-wise and difficulty-wise performance above reflects every answer you submitted.</span></Alert>}
              </CardBody>
            </Card>
            <p className="text-[12.5px] leading-relaxed text-ink-400">Categories are provisional internal screening categories based on one assessment. They are not a universal employer eligibility standard.</p>
          </div>
        );
      }}
    </StudentGate>
  );
}
