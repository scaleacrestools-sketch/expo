'use client';
import * as React from 'react';
import Link from 'next/link';
import { Briefcase, MapPin, Plus } from 'lucide-react';
import { Alert, Badge, Button, Card, Dialog, EmptyState, Field, Input, PageHeader, PageSkeleton, SampleDataNote, StatusBadge, Textarea, useToast } from '@/components/ui';
import { useActor } from '@/hooks/use-session';
import { saveJob } from '@/services/mock/actions-org';
import { STAGE_LABEL, canShareWithEmployer } from '@/features/placements/stages';
import { fmtDate } from '@/lib/utils';
import type { Application } from '@/types';
import { StaffCompanyPicker, useEmployer } from '../use-employer';

const blank = () => ({ title: '', description: '', skills: '', location: '', minExperience: 0, salaryMin: 0, salaryMax: 0, deadline: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10) });
const FUNNEL: Application['stage'][] = ['APPLIED', 'SHORTLISTED', 'TECHNICAL', 'HR', 'OFFER', 'JOINED'];

export default function EmployerJobsPage() {
  const { db, ready, isEmployer, company, jobs, choose } = useEmployer();
  const actor = useActor();
  const toast = useToast();
  const [draft, setDraft] = React.useState<ReturnType<typeof blank> | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  if (!ready || !db) return <PageSkeleton />;
  if (!company) return <EmptyState title="No employer account is linked" description="This sign-in is not linked to a company record. Contact the Finsckool placement team." />;

  const visibleApps = (jobId: string) => db.applications.filter((a) => a.jobId === jobId && canShareWithEmployer(db.students.find((s) => s.id === a.studentId), a));
  const submit = () => {
    if (!draft) return;
    const e: Record<string, string> = {};
    if (draft.title.trim().length < 3) e.title = 'Enter the job title.';
    if (draft.description.trim().length < 20) e.description = 'Describe the role in at least 20 characters.';
    if (!draft.location.trim()) e.location = 'Enter the location.';
    if (!(draft.salaryMin >= 0) || !(draft.salaryMax >= draft.salaryMin) || draft.salaryMax <= 0) e.salary = 'Enter the salary range for the role.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.deadline) || Date.parse(draft.deadline) < Date.now() - 864e5) e.deadline = 'Choose a future date.';
    setErrors(e); if (Object.keys(e).length) return;
    // New openings from an employer start on hold: the placement team reviews them before candidates are shared.
    saveJob({ companyId: company.id, title: draft.title.trim(), description: draft.description.trim(), skills: draft.skills.split(',').map((x) => x.trim()).filter(Boolean), location: draft.location.trim(), minExperience: draft.minExperience, salaryMin: draft.salaryMin, salaryMax: draft.salaryMax, deadline: new Date(`${draft.deadline}T18:29:59.000Z`).toISOString(), status: 'ON_HOLD' }, actor);
    toast({ tone: 'success', title: 'Opening submitted for review', description: 'The placement team will confirm the details and open it for candidates.' });
    setDraft(null);
  };

  return (
    <div>
      <PageHeader eyebrow={company.name} title="Our Openings" description="Roles you are hiring for through Finsckool and how each pipeline is progressing."
        actions={<Button variant="primary" onClick={() => { setErrors({}); setDraft(blank()); }}><Plus className="h-4 w-4" />Submit an opening</Button>} />
      <StaffCompanyPicker isEmployer={isEmployer} companyId={company.id} companies={db.companies} onChange={choose} />
      {jobs.length === 0 ? (
        <Card><EmptyState icon={Briefcase} title="No openings yet" description="Submit your first opening and the placement team will review it." action={<Button variant="dark" onClick={() => { setErrors({}); setDraft(blank()); }}>Submit an opening</Button>} /></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {jobs.map((j) => { const apps = visibleApps(j.id); return (
            <Card key={j.id} className="flex flex-col p-5" data-testid="employer-job">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><h2 className="text-base font-semibold text-ink-900">{j.title}</h2><p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-ink-500"><span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{j.location}</span><span>{j.minExperience ? `${j.minExperience}+ years` : 'Freshers welcome'}</span><span className="tabular">₹{j.salaryMin} to ₹{j.salaryMax} LPA</span></p></div>
                <StatusBadge status={j.status} label={j.status === 'ON_HOLD' ? 'On hold or in review' : undefined} />
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-ink-700">{j.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{j.skills.map((s) => <Badge key={s}>{s}</Badge>)}</div>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {FUNNEL.map((st) => <div key={st} className="rounded-lg bg-surface px-2 py-2 text-center"><p className="tabular font-display text-lg font-bold text-ink-900">{apps.filter((a) => a.stage === st).length}</p><p className="text-[10.5px] leading-tight text-ink-500">{STAGE_LABEL[st]}</p></div>)}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[13px] text-ink-500">
                <span>Applications close {fmtDate(j.deadline)}</span>
                <Link href="/employer" className="font-medium text-ink-900 underline decoration-line underline-offset-2 hover:decoration-ink">View candidates</Link>
              </div>
            </Card>); })}
        </div>
      )}
      <Alert tone="info" className="mt-5">To change or close an opening, contact the Finsckool placement team. Counts include only candidates who have consented to share their profile with you.</Alert>
      <SampleDataNote className="mt-3" />

      <Dialog open={!!draft} onClose={() => setDraft(null)} title="Submit an opening" description="The placement team reviews each opening before sharing candidates." size="lg"
        footer={<><Button variant="outline" onClick={() => setDraft(null)}>Cancel</Button><Button variant="dark" onClick={submit}>Submit for review</Button></>}>
        {draft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job title" required error={errors.title} htmlFor="ej-title" className="sm:col-span-2"><Input id="ej-title" value={draft.title} invalid={!!errors.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
            <Field label="Job description" required error={errors.description} htmlFor="ej-desc" className="sm:col-span-2"><Textarea id="ej-desc" rows={3} value={draft.description} invalid={!!errors.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
            <Field label="Required skills" hint="Comma separated" htmlFor="ej-skills" className="sm:col-span-2"><Input id="ej-skills" value={draft.skills} onChange={(e) => setDraft({ ...draft, skills: e.target.value })} /></Field>
            <Field label="Location" required error={errors.location} htmlFor="ej-loc"><Input id="ej-loc" value={draft.location} invalid={!!errors.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} /></Field>
            <Field label="Minimum experience (years)" htmlFor="ej-exp"><Input id="ej-exp" type="number" min={0} max={30} value={draft.minExperience} onChange={(e) => setDraft({ ...draft, minExperience: Math.max(0, Number(e.target.value) || 0) })} /></Field>
            <Field label="Salary from (LPA)" error={errors.salary} htmlFor="ej-smin"><Input id="ej-smin" type="number" min={0} step="0.5" value={draft.salaryMin} invalid={!!errors.salary} onChange={(e) => setDraft({ ...draft, salaryMin: Number(e.target.value) || 0 })} /></Field>
            <Field label="Salary to (LPA)" htmlFor="ej-smax"><Input id="ej-smax" type="number" min={0} step="0.5" value={draft.salaryMax} invalid={!!errors.salary} onChange={(e) => setDraft({ ...draft, salaryMax: Number(e.target.value) || 0 })} /></Field>
            <Field label="Application deadline" required error={errors.deadline} htmlFor="ej-deadline"><Input id="ej-deadline" type="date" value={draft.deadline} invalid={!!errors.deadline} onChange={(e) => setDraft({ ...draft, deadline: e.target.value })} /></Field>
          </div>
        )}
      </Dialog>
    </div>
  );
}
