'use client';
import Link from 'next/link';
import { Button, PageHeader, SampleDataNote, Section, StatusBadge, Switch, buttonClass, useToast } from '@/components/ui';
import { Locked, StudentGate } from '@/components/student/bits';
import { journeyState } from '@/hooks/use-student';
import { PROGRAM } from '@/config/program';
import { buildRecommendation } from '@/features/reports/recommendation';
import { updateStudent, upsertApplication } from '@/services/mock/actions';
import { fmtDate, inr } from '@/lib/utils';

const STAGE_LABEL: Record<string, string> = { APPLIED: 'Interest registered', SHORTLISTED: 'Shortlisted', TECHNICAL: 'Technical interview', HR: 'HR round', OFFER: 'Offer', JOINED: 'Joined', REJECTED: 'Not selected' };

export default function CareerPathway() {
  const toast = useToast();
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const r = attempt?.result;
        if (!reportReleased || !r) return (<div><PageHeader title="Career Pathway" description="Your pathway is built from your assessment results." /><Locked state={journeyState(student)} /></div>);
        const actor = { name: student.name, role: 'Student' };
        const rec = buildRecommendation(student, r, db.settings);
        const fee = db.settings.payment.trainingFeePaise;
        const enrolled = db.enrollments.find((e) => e.studentId === student.id && e.status !== 'WITHDRAWN');
        const apps = db.applications.filter((x) => x.studentId === student.id);
        const eligible = r.scorePct >= 80 || enrolled?.status === 'COMPLETED' || student.tags.includes('PLACEMENT_READY') || apps.length > 0;
        const consent = student.consents.employerSharing;
        const jobs = db.jobs.filter((j) => j.status === 'OPEN');
        return (
          <div>
            <PageHeader title="Career Pathway" description={`Direction indicated by your results: ${rec.recommendedPath}.`} actions={<Link href="/student/counselling" className={buttonClass('outline', 'md')}>Discuss with a counsellor</Link>} />

            <Section title="Personalised plan" description={`Based on your ${r.scorePct}% overall score and subject-wise results. ${rec.readinessLabel}.`} flush>
              <ol className="divide-y divide-line">
                {rec.roadmap.map((p, i) => (
                  <li key={p.phase} className="grid gap-x-6 gap-y-1 px-4 py-3 md:grid-cols-[150px_240px_1fr]">
                    <p className="text-[12.5px] text-ink-500"><span className="tabular mr-2 text-ink-900">{i + 1}</span>{p.phase}</p>
                    <p className="text-[13.5px] font-medium text-ink-900">{p.title}</p>
                    <ul className="space-y-1">{p.items.map((it) => <li key={it} className="flex gap-2 text-[13px] leading-relaxed text-ink-700"><span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-ink-400" aria-hidden />{it}</li>)}</ul>
                  </li>
                ))}
              </ol>
            </Section>

            {rec.trainingRecommended ? (
              <Section title={`Optional training: ${PROGRAM.name}`} description={PROGRAM.summary} className="mt-5" flush>
                <p className="border-b border-line px-4 py-3 text-[13px] leading-relaxed text-ink-700"><span className="font-medium text-ink-900">Why it appears in your pathway.</span> Your results showed gaps in {rec.trainingFocus.join(', ') || 'some subjects'}. The programme is one way to close them; self-study and on-the-job practice are others. You are under no obligation to enrol.</p>
                <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
                  {PROGRAM.months.map((mo) => (
                    <div key={mo.n} className="px-4 py-3"><p className="text-[12px] text-ink-500">Month {mo.n}</p><p className="text-[13.5px] font-medium text-ink-900">{mo.title}</p><ul className="mt-2 space-y-1 text-[13px] text-ink-700">{mo.items.map((it) => <li key={it} className="flex gap-2"><span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-ink-400" aria-hidden />{it}</li>)}</ul></div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
                  <div><p className="text-[13.5px] font-medium text-ink-900">{enrolled ? `Enrolled. Status: ${enrolled.status.toLowerCase().replace('_', ' ')}, ${enrolled.progressPct}% complete` : 'Programme fee'}</p><p className="text-[12.5px] text-ink-500">{enrolled ? 'Your counsellor shares the schedule and module access.' : fee != null ? `${inr(fee)}, set by Finsckool administration.` : 'Not published here. Your counsellor confirms the fee in writing before any payment.'}</p></div>
                  {!enrolled && <Link href="/student/counselling" className={buttonClass('outline', 'md')}>Ask about this programme</Link>}
                </div>
                <p className="border-t border-line px-4 py-2.5 text-[12.5px] leading-relaxed text-ink-500">{PROGRAM.disclaimer}</p>
              </Section>
            ) : (
              <div className="panel mt-5 px-4 py-3"><p className="text-[13.5px] font-medium text-ink-900">Training is not indicated by your results</p><p className="mt-0.5 text-[13px] leading-relaxed text-ink-500">Your next steps are the practical assignment and a technical interview. Placement assistance means preparation support and introductions where openings exist. It is not a guaranteed offer.</p></div>
            )}

            <Section title="Placement screening" className="mt-5" description="Preparation support and introductions where openings exist. Not a guaranteed offer." flush>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-4 py-3">
                <div className="min-w-0 max-w-2xl"><p className="text-[13.5px] font-medium text-ink-900">Share my profile with employers</p><p className="text-[12.5px] leading-relaxed text-ink-500">Employers see your name, education, experience and assessment summary only for openings you express interest in, and only while this is on. Proctoring evidence is never shared.</p></div>
                <Switch checked={consent} label="Share my profile with employers" onChange={(v) => { updateStudent(student.id, { consents: { ...student.consents, employerSharing: v } }, actor, v ? 'EMPLOYER_SHARING_CONSENT_GIVEN' : 'EMPLOYER_SHARING_CONSENT_WITHDRAWN'); toast({ tone: 'info', title: v ? 'Profile sharing turned on' : 'Profile sharing turned off' }); }} />
              </div>
              {!eligible && <p className="border-b border-line px-4 py-3 text-[13px] leading-relaxed text-ink-500">Candidates move to placement screening after a strong assessment result plus a practical assignment and technical interview, or after completing training. You can still see the sample openings below.</p>}
              <div className="scroll-thin overflow-x-auto">
                <table className="w-full min-w-[720px]">
                  <thead><tr className="border-b border-line"><th className="th text-left">Role</th><th className="th text-left">Location</th><th className="th text-right">Experience</th><th className="th text-right">Indicative range</th><th className="th text-left">Apply by</th><th className="th text-right">Status</th></tr></thead>
                  <tbody>
                    {jobs.length === 0 && <tr><td colSpan={6} className="td text-ink-500">No open roles right now.</td></tr>}
                    {jobs.map((j) => { const c = db.companies.find((x) => x.id === j.companyId); const app = apps.find((x) => x.jobId === j.id); return (
                      <tr key={j.id} className="border-b border-line last:border-0">
                        <td className="td"><p className="font-medium text-ink-900">{j.title}</p><p className="text-[12.5px] text-ink-500">{c?.name}</p></td>
                        <td className="td">{j.location}</td>
                        <td className="td tabular text-right">{j.minExperience}+ yrs</td>
                        <td className="td tabular text-right">₹{j.salaryMin} to {j.salaryMax} LPA</td>
                        <td className="td tabular whitespace-nowrap">{fmtDate(j.deadline)}</td>
                        <td className="td text-right">{app ? <StatusBadge status={app.stage} label={STAGE_LABEL[app.stage]} /> : <Button variant="outline" size="sm" disabled={!eligible || !consent} title={!eligible ? 'Available after placement screening' : !consent ? 'Turn on profile sharing first' : undefined}
                          onClick={() => { upsertApplication({ jobId: j.id, studentId: student.id, stage: 'APPLIED', consentToShare: true }, actor); toast({ tone: 'success', title: 'Interest registered', description: 'The placement team will review your profile for this role.' }); }}>Express interest</Button>}</td>
                      </tr>
                    ); })}
                  </tbody>
                </table>
              </div>
            </Section>
            <SampleDataNote className="mt-3">Companies and openings shown here are fictional sample data, not verified employer partnerships.</SampleDataNote>
          </div>
        );
      }}
    </StudentGate>
  );
}
