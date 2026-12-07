'use client';
import { Briefcase, Building2, MapPin, ShieldCheck } from 'lucide-react';
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, SampleDataNote, StatusBadge, Switch, useToast } from '@/components/ui';
import { StudentGate } from '@/components/assessment/student-bits';
import { updateStudent, upsertApplication } from '@/services/mock/actions';
import { fmtDate } from '@/lib/utils';

const STAGE_LABEL: Record<string, string> = { APPLIED: 'Interest registered', SHORTLISTED: 'Shortlisted', TECHNICAL: 'Technical interview', HR: 'HR round', OFFER: 'Offer', JOINED: 'Joined', REJECTED: 'Not selected' };

export default function Placements() {
  const toast = useToast();
  return (
    <StudentGate>
      {({ db, student, attempt, reportReleased }) => {
        const actor = { name: student.name, role: 'Student' };
        const apps = db.applications.filter((a) => a.studentId === student.id);
        const training = db.enrollments.find((e) => e.studentId === student.id);
        const advanced = reportReleased && attempt?.result?.category.key === 'ADVANCED';
        const eligible = advanced || training?.status === 'COMPLETED' || student.tags.includes('PLACEMENT_READY') || apps.length > 0;
        const consent = student.consents.employerSharing;
        const jobs = db.jobs.filter((j) => j.status === 'OPEN');
        return (
          <div className="space-y-6">
            <PageHeader title="Placement Opportunities" description="Placement assistance means preparation support and introductions where openings exist. It is not a guaranteed offer." />
            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ink-700" /><div><p className="text-sm font-semibold text-ink-900">Share my profile with employers</p><p className="max-w-xl text-[13px] text-ink-500">Employers see your name, education, experience and assessment summary only for openings you express interest in, and only while this is on. Proctoring evidence is never shared.</p></div></div>
                <Switch checked={consent} label="Share my profile with employers" onChange={(v) => { updateStudent(student.id, { consents: { ...student.consents, employerSharing: v } }, actor, v ? 'EMPLOYER_SHARING_CONSENT_GIVEN' : 'EMPLOYER_SHARING_CONSENT_WITHDRAWN'); toast({ tone: 'info', title: v ? 'Profile sharing turned on' : 'Profile sharing turned off' }); }} />
              </div>
            </Card>

            {apps.length > 0 && (
              <Card>
                <CardHeader title="My applications" />
                <ul className="divide-y divide-line">
                  {apps.map((a) => { const j = db.jobs.find((x) => x.id === a.jobId); const c = db.companies.find((x) => x.id === j?.companyId); return (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="text-sm font-semibold text-ink-900">{j?.title}</p><p className="text-[13px] text-ink-500">{c?.name} · updated {fmtDate(a.updatedAt)}</p>{a.feedback && <p className="mt-1 text-[12.5px] text-ink-700">Feedback: {a.feedback}</p>}</div><StatusBadge status={a.stage} label={STAGE_LABEL[a.stage]} /></li>
                  ); })}
                </ul>
              </Card>
            )}

            {!eligible && <Alert tone="info" title="How to become eligible for placement screening">Candidates move to placement screening after a strong assessment result plus a practical assignment and technical interview, or after completing the training programme. You can still browse the sample openings below.</Alert>}

            <Card>
              <CardHeader title="Open roles" description="Roles currently tracked by the placement team." action={<Badge tone="amber">Sample openings</Badge>} />
              {jobs.length === 0 ? <EmptyState icon={Briefcase} title="No open roles right now" description="New openings are added by the placement team as they are confirmed." /> : (
                <ul className="divide-y divide-line">
                  {jobs.map((j) => { const c = db.companies.find((x) => x.id === j.companyId); const applied = apps.some((a) => a.jobId === j.id); return (
                    <li key={j.id} className="px-5 py-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0"><p className="font-display text-[15px] font-bold text-ink-900">{j.title}</p><p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-500"><span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{c?.name}</span><span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{j.location}</span><span>{j.minExperience}+ yrs</span><span>Apply by {fmtDate(j.deadline)}</span></p><p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-ink-700">{j.description}</p><div className="mt-2 flex flex-wrap gap-1.5">{j.skills.map((s) => <span key={s} className="rounded-md bg-surface px-2 py-0.5 text-[12px] text-ink-700">{s}</span>)}</div></div>
                        <div className="text-right"><p className="tabular text-sm font-semibold text-ink-900">₹{j.salaryMin}–{j.salaryMax} LPA</p><p className="text-[11.5px] text-ink-400">Indicative range from the employer</p>
                          <Button variant={applied ? 'outline' : 'dark'} size="sm" className="mt-2" disabled={applied || !eligible || !consent} title={!eligible ? 'Available after placement screening' : !consent ? 'Turn on profile sharing first' : undefined}
                            onClick={() => { upsertApplication({ jobId: j.id, studentId: student.id, stage: 'APPLIED', consentToShare: true }, actor); toast({ tone: 'success', title: 'Interest registered', description: 'The placement team will review your profile for this role.' }); }}>{applied ? 'Interest registered' : 'Express interest'}</Button></div>
                      </div>
                    </li>
                  ); })}
                </ul>
              )}
            </Card>
            <SampleDataNote>Companies and openings shown here are fictional sample data, not verified employer partnerships.</SampleDataNote>
          </div>
        );
      }}
    </StudentGate>
  );
}
