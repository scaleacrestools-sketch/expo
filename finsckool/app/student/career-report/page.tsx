'use client';
import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Download, Printer, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Badge, Button, Card, CardBody, CardHeader, DemoBadge, PageHeader, StatusBadge, buttonClass } from '@/components/ui';
import { ReportLocked, StudentGate } from '@/components/assessment/student-bits';
import { ScoreBars } from '@/components/assessment/report-bits';
import { ScoreRing } from '@/components/landing/report-preview';
import { journeyState } from '@/hooks/use-student';
import { DEMO_MODE } from '@/config/app';
import { buildRecommendation } from '@/features/reports/recommendation';
import { downloadReportPdf } from '@/features/reports/pdf';
import { fmtDateTime, fmtDuration, titleCase } from '@/lib/utils';

const SHORT: Record<string, string> = { 'Accounting and Finance Fundamentals': 'Accounting', 'Financial Modeling': 'Modeling', 'Equity Research': 'Equity Research', 'Investment Banking': 'Inv. Banking', 'Valuation': 'Valuation', 'Practical Finance and AI': 'Finance and AI' };

export default function CareerReport() {
  const [busy, setBusy] = React.useState(false);
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const r = attempt?.result;
        if (!reportReleased || !r) return (<div className="space-y-6"><PageHeader title="Career Readiness Report" /><ReportLocked state={journeyState(student)} /></div>);
        const rec = buildRecommendation(student, r, db.settings);
        const radar = r.bySubject.map((s) => ({ subject: SHORT[s.key] ?? s.key, score: s.pct }));
        const secLabel = student.securityStatus === 'CLEAR' ? 'Clear' : 'Review completed';
        const pdf = async () => { setBusy(true); try { await downloadReportPdf(student, r, rec, { assessmentName: db.settings.assessment.name, securityStatus: secLabel, simulated: DEMO_MODE }); } finally { setBusy(false); } };
        return (
          <div className="space-y-6">
            <PageHeader title="Career Readiness Report" description="Generated from your actual assessment answers and the profile you provided."
              actions={<div className="flex gap-2 print:hidden"><Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4" />Print</Button><Button variant="primary" onClick={pdf} loading={busy} data-testid="download-pdf"><Download className="h-4 w-4" />Download PDF</Button></div>} />

            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-ink-900 px-6 py-4 text-white">
                <div><p className="font-display text-lg font-bold">{student.name}</p><p className="tabular text-[13px] text-white/60">{student.id} · {db.settings.assessment.name}</p></div>
                <div className="text-right text-[13px] text-white/70"><p>Assessed {fmtDateTime(r.submittedAt)}</p><p className="mt-0.5 inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-brand" />Security review: {secLabel}</p></div>
              </div>
              <div className="grid gap-6 p-6 md:grid-cols-[auto_1fr]">
                <div className="flex items-center justify-center"><ScoreRing value={r.scorePct} size={150} stroke={12} label="Overall" /></div>
                <div>
                  <p className="eyebrow">Career readiness level</p>
                  <h2 className="mt-1 text-xl font-bold" data-testid="readiness-label">{rec.readinessLabel}</h2>
                  <p className="mt-1 text-sm text-ink-500">{rec.readinessDescription}</p>
                  <dl className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
                    {[['Questions', r.totalQuestions], ['Correct', r.correct], ['Incorrect', r.incorrect], ['Unanswered', r.unanswered], ['Marks', `${r.marksAwarded}/${r.totalMarks}`], ['Time', fmtDuration(r.timeTakenSec)]].map(([l, v]) => <div key={l as string} className="rounded-lg border border-line bg-surface/60 px-3 py-2"><dd className="tabular text-[15px] font-bold text-ink-900">{v}</dd><dt className="text-[11.5px] text-ink-500">{l}</dt></div>)}
                  </dl>
                </div>
              </div>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card><CardHeader title="Subject-wise performance" /><CardBody><ScoreBars rows={r.bySubject} /></CardBody></Card>
              <Card>
                <CardHeader title="Skill profile" description="Your score in each subject area." />
                <CardBody>
                  <div className="h-[280px]" role="img" aria-label={`Radar chart of subject scores: ${radar.map((x) => `${x.subject} ${x.score}%`).join(', ')}`}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radar} outerRadius="72%">
                        <PolarGrid stroke="#E5E7EB" /><PolarAngleAxis dataKey="subject" tick={{ fontSize: 11.5, fill: '#4B5563' }} /><PolarRadiusAxis domain={[0, 100]} tickCount={5} tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} />
                        <Radar dataKey="score" stroke="#2D2D2E" strokeWidth={2} fill="#FBBD0D" fillOpacity={0.45} isAnimationActive={false} />
                        <Tooltip formatter={(v) => [`${v}%`, 'Score']} contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardBody>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card><CardHeader title="Difficulty-wise performance" /><CardBody><ScoreBars rows={r.byDifficulty} labelFor={titleCase} /></CardBody></Card>
              <Card>
                <CardHeader title="Technical strengths" />
                <CardBody>{rec.strengths.length ? <ul className="space-y-3">{rec.strengths.map((s) => <li key={s.subject} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-success" /><div><p className="text-sm font-semibold text-ink-900">{s.subject} <span className="tabular font-normal text-ink-500">· {s.pct}%</span></p><p className="text-[12.5px] text-ink-500">{s.note}</p></div></li>)}</ul> : <p className="text-sm text-ink-500">No subject reached the 75% strength threshold in this attempt. The improvement areas alongside show where to focus first.</p>}</CardBody>
              </Card>
              <Card>
                <CardHeader title="Areas for improvement" description="Skill gaps measured in this attempt." />
                <CardBody>{rec.improvements.length ? <ul className="space-y-3">{rec.improvements.map((s) => <li key={s.subject}><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-ink-900">{s.subject} <span className="tabular font-normal text-ink-500">· {s.pct}%</span></p><Badge tone={s.priority === 'High' ? 'red' : 'amber'}>{s.priority}</Badge></div><p className="mt-0.5 text-[12.5px] text-ink-500">{s.note}</p></li>)}</ul> : <p className="text-sm text-ink-500">Every subject was at or above 75%.</p>}</CardBody>
              </Card>
            </div>

            <Card>
              <CardHeader title="Recommended career path" action={<Sparkles className="h-4 w-4 text-brand-700" />} />
              <CardBody>
                <p className="font-display text-lg font-bold text-ink-900">{rec.recommendedPath}</p>
                <ul className="mt-3 space-y-2">{rec.pathRationale.map((x) => <li key={x} className="flex gap-2.5 text-sm leading-relaxed text-ink-700"><TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />{x}</li>)}</ul>
                <p className="mt-4 text-[12.5px] text-ink-400">Why you see this: the recommendation ranks the finance domains you selected by your measured score in each, then adds your experience and goals.</p>
              </CardBody>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader title="Recommended next steps" />
                <CardBody><ol className="space-y-3">{rec.nextSteps.map((x, i) => <li key={x} className="flex gap-3 text-sm leading-relaxed text-ink-700"><span className="tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-ink-900">{i + 1}</span>{x}</li>)}</ol>
                  <div className="mt-5 flex flex-wrap gap-3 print:hidden"><Link href="/student/counselling" className={buttonClass('dark', 'md')} data-testid="book-counselling-cta">Book career counselling<ArrowRight className="h-4 w-4" /></Link><Link href="/student/career-roadmap" className={buttonClass('outline', 'md')}>View my roadmap</Link></div>
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Personalised roadmap" />
                <CardBody><ol className="relative space-y-5 border-l border-line pl-5">{rec.roadmap.map((p) => <li key={p.phase} className="relative"><span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full border-2 border-white bg-ink-900" /><p className="text-[12px] font-semibold uppercase tracking-wider text-brand-700">{p.phase}</p><p className="text-sm font-semibold text-ink-900">{p.title}</p><ul className="mt-1 list-disc pl-4 text-[13px] leading-relaxed text-ink-500">{p.items.map((it) => <li key={it}>{it}</li>)}</ul></li>)}</ol></CardBody>
              </Card>
            </div>

            <Card className="p-5">
              <div className="flex flex-wrap items-center gap-3 text-[13px] text-ink-700"><span className="font-semibold text-ink-900">Security review status</span><StatusBadge status={student.securityStatus} />{DEMO_MODE && <DemoBadge label="Preview environment" />}</div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-ink-500">{rec.disclaimer} {rec.trainingRecommended ? 'Optional paid training may be recommended based on this performance; you are under no obligation to enrol. ' : ''}Your score was calculated on the server and has not been adjusted in any way.</p>
            </Card>
          </div>
        );
      }}
    </StudentGate>
  );
}
