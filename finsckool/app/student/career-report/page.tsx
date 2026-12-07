'use client';
import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Download, Printer } from 'lucide-react';
import { Button, DemoBadge, PageHeader, Section, StatusBadge, buttonClass, useToast } from '@/components/ui';
import { BandScale, Locked, ScoreTable, StudentGate } from '@/components/student/bits';
import { journeyState } from '@/hooks/use-student';
import { DEMO_MODE } from '@/config/app';
import { buildRecommendation } from '@/features/reports/recommendation';
import { downloadReportPdf } from '@/features/reports/pdf';
import { requestTechnicalScreening } from '@/services/mock/actions-student';
import { fmtDateTime, fmtDuration, titleCase } from '@/lib/utils';

export default function CareerReport() {
  const [busy, setBusy] = React.useState(false);
  const toast = useToast();
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const r = attempt?.result;
        if (!reportReleased || !r) return (<div><PageHeader title="Career Report" /><Locked state={journeyState(student)} /></div>);
        const rec = buildRecommendation(student, r, db.settings);
        const secLabel = student.securityStatus === 'CLEAR' ? 'Clear' : 'Review completed';
        const pdf = async () => { setBusy(true); try { await downloadReportPdf(student, r, rec, { assessmentName: db.settings.assessment.name, securityStatus: secLabel, simulated: DEMO_MODE }); } finally { setBusy(false); } };
        const booked = db.bookings.some((b) => b.studentId === student.id && b.status === 'BOOKED' && Date.parse(b.at) > Date.now());
        const screeningAsked = student.notes.some((n) => n.text.startsWith('Candidate requested technical screening'));
        const eligible = r.scorePct >= 80;
        return (
          <div>
            <PageHeader title="Career Report" description="Generated from your submitted answers and the profile you provided."
              actions={<div className="flex gap-2 print:hidden"><Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4" />Print</Button><Button variant="outline" onClick={pdf} loading={busy} data-testid="download-pdf"><Download className="h-4 w-4" />Download PDF</Button></div>} />

            <div className="panel">
              <div className="grid gap-x-6 gap-y-2 border-b border-line px-4 py-3 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
                {([['Candidate', student.name], ['Candidate ID', student.id], ['Assessed', fmtDateTime(r.submittedAt)], ['Security review', secLabel]] as [string, string][]).map(([k, v]) => <div key={k} className="min-w-0"><p className="label">{k}</p><p className="tabular truncate font-medium text-ink-900">{v}</p></div>)}
              </div>
              <div className="grid lg:grid-cols-[220px_1fr]">
                <div className="border-b border-line px-4 py-4 lg:border-b-0 lg:border-r">
                  <p className="label">Overall score</p>
                  <p className="tabular mt-1 text-[36px] font-semibold leading-10 text-ink-900">{r.scorePct}<span className="text-[20px] text-ink-500">%</span></p>
                  <p className="tabular mt-1 text-[12.5px] text-ink-500">{r.marksAwarded} of {r.totalMarks} marks</p>
                </div>
                <div className="px-4 py-4">
                  <p className="label">Recommendation</p>
                  <p className="mt-1 text-[16px] font-semibold text-ink-900" data-testid="readiness-label">{rec.readinessLabel}</p>
                  <p className="mt-0.5 max-w-2xl text-[13px] leading-relaxed text-ink-500">{rec.readinessDescription}</p>
                  <div className="mt-4"><BandScale score={r.scorePct} /></div>
                </div>
              </div>
              <dl className="grid grid-cols-3 border-t border-line sm:grid-cols-6">
                {([['Questions', r.totalQuestions], ['Correct', r.correct], ['Incorrect', r.incorrect], ['Unanswered', r.unanswered], ['Accuracy', r.correct + r.incorrect ? `${Math.round((r.correct / (r.correct + r.incorrect)) * 100)}%` : 'n/a'], ['Time taken', fmtDuration(r.timeTakenSec)]] as [string, React.ReactNode][]).map(([l, v]) => <div key={l} className="-mb-px -mr-px border-b border-r border-line px-4 py-2.5"><dt className="label">{l}</dt><dd className="tabular mt-0.5 text-[15px] font-semibold text-ink-900">{v}</dd></div>)}
              </dl>
            </div>

            <div className="mt-5 grid items-start gap-5 lg:grid-cols-2 [&>*]:min-w-0">
              <Section title="Subject-wise performance" flush><ScoreTable rows={r.bySubject} head="Subject" /></Section>
              <Section title="Difficulty-wise performance" flush>
                <ScoreTable rows={r.byDifficulty} head="Difficulty" labelFor={titleCase} />
                <p className="border-t border-line px-4 py-3 text-[12.5px] text-ink-500">Tick marks on each bar show the 60% and 80% thresholds.</p>
              </Section>
            </div>

            <div className="mt-5 grid items-start gap-5 lg:grid-cols-2 [&>*]:min-w-0">
              <Section title="Technical strengths" flush>
                {rec.strengths.length ? (
                  <table className="w-full"><tbody>{rec.strengths.map((s) => <tr key={s.subject} className="border-b border-line last:border-0"><td className="td align-top"><p className="font-medium text-ink-900">{s.subject}</p><p className="mt-0.5 text-[12.5px] text-ink-500">{s.note}</p></td><td className="td tabular w-16 text-right align-top font-semibold text-ink-900">{s.pct}%</td></tr>)}</tbody></table>
                ) : <p className="px-4 py-4 text-[13px] text-ink-500">No subject reached the 75% strength threshold in this attempt. The development areas alongside show where to focus first.</p>}
              </Section>
              <Section title="Development areas" description="Gaps measured in this attempt." flush>
                {rec.improvements.length ? (
                  <table className="w-full"><tbody>{rec.improvements.map((s) => <tr key={s.subject} className="border-b border-line last:border-0"><td className="td align-top"><p className="font-medium text-ink-900">{s.subject}</p><p className="mt-0.5 text-[12.5px] text-ink-500">{s.note}</p></td><td className="td w-24 whitespace-nowrap text-right align-top"><span className="tabular font-semibold text-ink-900">{s.pct}%</span><span className="block text-[12px] text-ink-500">{s.priority} priority</span></td></tr>)}</tbody></table>
                ) : <p className="px-4 py-4 text-[13px] text-ink-500">Every subject was at or above 75%.</p>}
              </Section>
            </div>

            <Section title="Indicated career direction" className="mt-5">
              <p className="text-[15px] font-semibold text-ink-900">{rec.recommendedPath}</p>
              <ul className="mt-2 space-y-1.5">{rec.pathRationale.map((x) => <li key={x} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink-700"><span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink-400" aria-hidden />{x}</li>)}</ul>
              <p className="mt-3 text-[12.5px] text-ink-500">Basis: the finance domains you selected are ranked by your measured score in each, then weighed with your experience and goals.</p>
            </Section>

            <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
              <Section title="Recommended next steps">
                <ol className="space-y-2">{rec.nextSteps.map((x, i) => <li key={x} className="flex gap-3 text-[13.5px] leading-relaxed text-ink-700"><span className="tabular w-4 shrink-0 text-ink-500">{i + 1}.</span>{x}</li>)}</ol>
              </Section>
              <div className="panel h-fit p-4 print:hidden">
                <p className="panel-title">Discuss this report</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-500">A 30-minute session with a career counsellor to go through these results. No obligation to enrol in anything.</p>
                <div className="mt-3 flex flex-col gap-2">
                  <Link href="/student/counselling" className={buttonClass('primary', 'md')} data-testid="book-counselling-cta">{booked ? 'Manage Career Consultation' : 'Book Career Consultation'}<ArrowRight className="h-4 w-4" /></Link>
                  {eligible && <Button variant="outline" disabled={screeningAsked} data-testid="proceed-screening" onClick={() => { requestTechnicalScreening(student.id, { name: student.name, role: 'Student' }); toast({ tone: 'success', title: 'Request recorded', description: 'The placement team will contact you about the technical screening round.' }); }}>{screeningAsked ? 'Technical Screening requested' : 'Proceed to Technical Screening'}</Button>}
                  <Link href="/student/career-pathway" className={buttonClass('ghost', 'md')}>View Career Pathway</Link>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-start gap-x-4 gap-y-2 border-t border-line pt-4">
              <span className="flex items-center gap-2 text-[12.5px] text-ink-500">Security review <StatusBadge status={student.securityStatus} /></span>{DEMO_MODE && <DemoBadge label="Preview environment" />}
              <p className="w-full max-w-4xl text-[12.5px] leading-relaxed text-ink-500">{rec.disclaimer} {rec.trainingRecommended ? 'Optional paid training may be recommended based on this performance; you are under no obligation to enrol. ' : ''}Your score was calculated on the server and has not been adjusted in any way.</p>
            </div>
          </div>
        );
      }}
    </StudentGate>
  );
}
