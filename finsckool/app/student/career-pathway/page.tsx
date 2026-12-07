'use client';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, GraduationCap, Info } from 'lucide-react';
import { Alert, Badge, Card, CardBody, CardHeader, PageHeader, buttonClass } from '@/components/ui';
import { ReportLocked, StudentGate } from '@/components/assessment/student-bits';
import { journeyState } from '@/hooks/use-student';
import { PROGRAM } from '@/config/program';
import { buildRecommendation } from '@/features/reports/recommendation';
import { inr } from '@/lib/utils';

export default function Roadmap() {
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const r = attempt?.result;
        if (!reportReleased || !r) return (<div className="space-y-6"><PageHeader title="My Career Roadmap" description="Your roadmap is built from your assessment results." /><ReportLocked state={journeyState(student)} /></div>);
        const rec = buildRecommendation(student, r, db.settings);
        const fee = db.settings.payment.trainingFeePaise;
        const enrolled = db.enrollments.find((e) => e.studentId === student.id && e.status !== 'WITHDRAWN');
        return (
          <div className="space-y-6">
            <PageHeader title="My Career Roadmap" description={`Target: ${rec.recommendedPath}`} />
            <Card>
              <CardHeader title="Your personalised plan" description={`Based on your ${r.scorePct}% overall score and subject-wise results.`} action={<Badge tone={rec.readinessKey === 'ADVANCED' ? 'green' : rec.readinessKey === 'INTERMEDIATE' ? 'amber' : 'blue'}>{rec.readinessLabel}</Badge>} />
              <CardBody>
                <ol className="grid gap-4 md:grid-cols-3">
                  {rec.roadmap.map((p, i) => (
                    <li key={p.phase} className="rounded-xl border border-line bg-surface/50 p-5">
                      <div className="flex items-center gap-2.5"><span className="tabular flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 text-[12px] font-bold text-white">{i + 1}</span><p className="text-[12px] font-semibold uppercase tracking-wider text-brand-700">{p.phase}</p></div>
                      <p className="mt-3 font-display text-[15px] font-bold text-ink-900">{p.title}</p>
                      <ul className="mt-2 space-y-1.5">{p.items.map((it) => <li key={it} className="flex gap-2 text-[13px] leading-relaxed text-ink-700"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300" />{it}</li>)}</ul>
                    </li>
                  ))}
                </ol>
              </CardBody>
            </Card>

            {rec.trainingRecommended ? (
              <Card>
                <CardHeader title={PROGRAM.name} description={PROGRAM.summary} action={<Badge tone="brand">Optional</Badge>} />
                <CardBody>
                  <Alert tone="info" title="Why this is suggested for you">Your results showed gaps in {rec.trainingFocus.join(', ') || 'some subjects'}. The programme is one way to close them; self-study and on-the-job practice are others. You are under no obligation to enrol.</Alert>
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    {PROGRAM.months.map((mo) => (
                      <div key={mo.n} className="rounded-xl border border-line p-5"><p className="text-[12px] font-semibold uppercase tracking-wider text-ink-400">Month {mo.n}</p><p className="mt-1 font-display text-[15px] font-bold text-ink-900">{mo.title}</p><ul className="mt-3 space-y-1.5 text-[13px] text-ink-700">{mo.items.map((it) => <li key={it} className="flex gap-2"><span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink-400" />{it}</li>)}</ul></div>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-surface p-5">
                    <div><p className="text-sm font-semibold text-ink-900">{enrolled ? 'You are enrolled in this programme' : 'Programme fee'}</p><p className="text-[13px] text-ink-500">{enrolled ? 'Track your modules under My Learning.' : fee != null ? `${inr(fee)} (set by Finsckool administration)` : 'Shared by your counsellor. Fees are confirmed in writing before any payment.'}</p></div>
                    {enrolled ? <Link href="/student/learning" className={buttonClass('dark', 'md')}><GraduationCap className="h-4 w-4" />Go to My Learning</Link> : <Link href="/student/counselling" className={buttonClass('primary', 'md')}>Discuss with a counsellor<ArrowRight className="h-4 w-4" /></Link>}
                  </div>
                  <p className="mt-3 flex gap-2 text-[12.5px] leading-relaxed text-ink-500"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />{PROGRAM.disclaimer}</p>
                </CardBody>
              </Card>
            ) : (
              <Card><CardBody><Alert tone="success" title="You can proceed directly to screening">Your results do not indicate a need for the training programme. Your next steps are the practical assignment and a technical interview. Placement assistance is not a guaranteed employment offer.</Alert><div className="mt-4 flex flex-wrap gap-3"><Link href="/student/counselling" className={buttonClass('primary', 'md')}>Book counselling</Link><Link href="/student/placements" className={buttonClass('outline', 'md')}>Placement opportunities</Link></div></CardBody></Card>
            )}
          </div>
        );
      }}
    </StudentGate>
  );
}
