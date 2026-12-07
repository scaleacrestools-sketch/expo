'use client';
import * as React from 'react';
import Link from 'next/link';
import { Briefcase, CalendarClock, CheckCircle2, Handshake, Lock, Pencil, Plus, Send, ShieldCheck, Users } from 'lucide-react';
import { Alert, Badge, Button, Card, Dialog, Field, Input, PageHeader, PageSkeleton, SampleDataNote, Select, StatCard, StatusBadge, Tabs, Textarea, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { addNote, upsertApplication } from '@/services/mock/actions';
import { saveJob, setJobStatus } from '@/services/mock/actions-org';
import { APPLICATION_STAGES, STAGE_LABEL } from '@/features/placements/stages';
import { fmtDate, lpa, titleCase } from '@/lib/utils';
import type { Application, Job, Student } from '@/types';

const TABS = ['openings', 'pipeline', 'candidates'] as const;
const STAGES = APPLICATION_STAGES;
const POOL_TAGS = ['PLACEMENT_READY', 'SCREENING_ELIGIBLE', 'TECHNICAL_INTERVIEW_PENDING', 'INTERVIEW_SCHEDULED', 'OFFER_RECEIVED', 'PLACED'];
type JobDraft = Omit<Job, 'id' | 'skills' | 'deadline'> & { id?: string; skills: string; deadline: string };

export default function PlacementsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [jobDraft, setJobDraft] = React.useState<JobDraft | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [jobFilter, setJobFilter] = React.useState('');
  const [appEdit, setAppEdit] = React.useState<(Application & { ctc: string }) | null>(null);
  const [share, setShare] = React.useState<{ student: Student; jobId: string } | null>(null);
  if (!db) return <PageSkeleton />;

  const company = (id?: string) => db.companies.find((c) => c.id === id);
  const job = (id: string) => db.jobs.find((j) => j.id === id);
  const student = (id: string) => db.students.find((s) => s.id === id);
  const appsOf = (jobId: string) => db.applications.filter((a) => a.jobId === jobId);
  const count = (...stages: Application['stage'][]) => db.applications.filter((a) => stages.includes(a.stage)).length;

  const newJob = (): JobDraft => ({ companyId: db.companies[0]?.id ?? '', title: '', description: '', skills: '', minExperience: 0, location: '', salaryMin: 0, salaryMax: 0, deadline: new Date(Date.now() + 21 * 864e5).toISOString().slice(0, 10), status: 'OPEN' });
  const submitJob = () => {
    if (!jobDraft) return;
    const e: Record<string, string> = {};
    if (!jobDraft.companyId) e.companyId = 'Choose a company.';
    if (jobDraft.title.trim().length < 3) e.title = 'Enter the job title.';
    if (jobDraft.description.trim().length < 10) e.description = 'Add a short job description.';
    if (!jobDraft.location.trim()) e.location = 'Enter the location.';
    if (!(jobDraft.salaryMin >= 0) || !(jobDraft.salaryMax >= jobDraft.salaryMin)) e.salary = 'Maximum must be at least the minimum.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(jobDraft.deadline)) e.deadline = 'Choose a deadline.';
    setErrors(e); if (Object.keys(e).length) return;
    saveJob({ ...jobDraft, title: jobDraft.title.trim(), description: jobDraft.description.trim(), location: jobDraft.location.trim(), skills: jobDraft.skills.split(',').map((s) => s.trim()).filter(Boolean), deadline: new Date(`${jobDraft.deadline}T18:29:59.000Z`).toISOString() }, actor);
    toast({ tone: 'success', title: jobDraft.id ? 'Opening updated' : 'Opening created', description: jobDraft.title });
    setJobDraft(null);
  };

  const saveApp = () => {
    if (!appEdit) return;
    const ctc = appEdit.ctc.trim() === '' ? undefined : Number(appEdit.ctc);
    if (ctc != null && (!Number.isFinite(ctc) || ctc <= 0 || ctc > 500)) { toast({ tone: 'error', title: 'Enter the final CTC in LPA' }); return; }
    const withCtc = appEdit.stage === 'OFFER' || appEdit.stage === 'JOINED';
    upsertApplication({ id: appEdit.id, jobId: appEdit.jobId, studentId: appEdit.studentId, stage: appEdit.stage, feedback: appEdit.feedback?.trim() || undefined, finalCtc: withCtc ? ctc : undefined, consentToShare: appEdit.consentToShare }, actor);
    toast({ tone: 'success', title: 'Application updated', description: `${student(appEdit.studentId)?.name}: ${STAGE_LABEL[appEdit.stage]}` });
    setAppEdit(null);
  };

  const doShare = () => {
    if (!share) return;
    if (!share.student.consents.employerSharing) return; // consent is a hard requirement, not a UI nicety
    if (!share.jobId) { toast({ tone: 'error', title: 'Choose an opening' }); return; }
    if (db.applications.some((a) => a.jobId === share.jobId && a.studentId === share.student.id)) { toast({ tone: 'warning', title: 'Already in this pipeline', description: 'This candidate has already been shared for the selected opening.' }); return; }
    upsertApplication({ jobId: share.jobId, studentId: share.student.id, stage: 'APPLIED', consentToShare: true }, actor);
    toast({ tone: 'success', title: 'Profile shared', description: `${share.student.name} added to ${job(share.jobId)?.title}.` });
    setShare(null);
  };

  const jobCols: Column<Job>[] = [
    { key: 'title', header: 'Job title', sort: (j) => j.title, cell: (j) => <div className="max-w-[240px]"><p className="font-medium text-ink-900">{j.title}</p><p className="truncate text-xs text-ink-400" title={j.skills.join(', ')}>{j.skills.join(', ')}</p></div> },
    { key: 'company', header: 'Company', sort: (j) => company(j.companyId)?.name ?? '', cell: (j) => <div><p>{company(j.companyId)?.name ?? '-'}</p><p className="text-xs text-ink-400">{j.location}</p></div> },
    { key: 'exp', header: 'Experience', align: 'right', sort: (j) => j.minExperience, cell: (j) => (j.minExperience ? `${j.minExperience}+ yr` : 'Fresher') },
    { key: 'salary', header: 'Salary range', sort: (j) => j.salaryMin, csv: (j) => `${j.salaryMin}-${j.salaryMax} LPA`, cell: (j) => <span className="tabular">₹{j.salaryMin} to ₹{j.salaryMax} LPA</span> },
    { key: 'deadline', header: 'Deadline', sort: (j) => j.deadline, csv: (j) => j.deadline, cell: (j) => <span className={Date.parse(j.deadline) < Date.now() ? 'text-danger' : ''}>{fmtDate(j.deadline)}</span> },
    { key: 'apps', header: 'Candidates', align: 'right', sort: (j) => appsOf(j.id).length, cell: (j) => <button className="font-medium underline decoration-line underline-offset-2 hover:decoration-ink" onClick={() => { setJobFilter(j.id); setTab('pipeline'); }}>{appsOf(j.id).length}</button> },
    { key: 'status', header: 'Vacancy status', sort: (j) => j.status, csv: (j) => j.status, cell: (j) => (
      <select aria-label={`Vacancy status for ${j.title}`} value={j.status} onChange={(e) => { setJobStatus(j.id, e.target.value as Job['status'], actor); toast({ tone: 'success', title: 'Vacancy status updated' }); }} className="field h-8 w-auto py-0 pr-7 text-[13px]">
        <option value="OPEN">Open</option><option value="ON_HOLD">On hold</option><option value="CLOSED">Closed</option>
      </select>) },
    { key: 'edit', header: '', cell: (j) => <Button variant="ghost" size="sm" aria-label={`Edit ${j.title}`} onClick={() => { setErrors({}); setJobDraft({ ...j, skills: j.skills.join(', '), deadline: j.deadline.slice(0, 10) }); }}><Pencil className="h-3.5 w-3.5" />Edit</Button> },
  ];

  const pipelineRows = db.applications.filter((a) => !jobFilter || a.jobId === jobFilter);
  const appCols: Column<Application>[] = [
    { key: 'candidate', header: 'Candidate', sort: (a) => student(a.studentId)?.name ?? '', cell: (a) => { const s = student(a.studentId); return <div><Link href={`/admin/candidates/${a.studentId}`} className="font-medium text-ink-900 hover:underline">{s?.name ?? a.studentId}</Link><p className="tabular text-xs text-ink-400">{a.studentId}</p></div>; } },
    { key: 'job', header: 'Opening', sort: (a) => job(a.jobId)?.title ?? '', cell: (a) => <div><p className="text-ink-900">{job(a.jobId)?.title ?? '-'}</p><p className="text-xs text-ink-400">{company(job(a.jobId)?.companyId)?.name}</p></div> },
    { key: 'score', header: 'Assessment', align: 'right', sort: (a) => student(a.studentId)?.scorePct ?? -1, cell: (a) => (student(a.studentId)?.scorePct != null ? `${student(a.studentId)!.scorePct}%` : '-') },
    { key: 'stage', header: 'Interview stage', sort: (a) => STAGES.indexOf(a.stage), csv: (a) => STAGE_LABEL[a.stage], cell: (a) => <StatusBadge status={a.stage} label={STAGE_LABEL[a.stage]} /> },
    { key: 'feedback', header: 'Employer feedback', csv: (a) => a.feedback, cell: (a) => <p className="max-w-[260px] truncate text-[13px] text-ink-500" title={a.feedback}>{a.feedback ?? '-'}</p> },
    { key: 'ctc', header: 'Final CTC', align: 'right', sort: (a) => a.finalCtc ?? 0, cell: (a) => lpa(a.finalCtc) },
    { key: 'updated', header: 'Updated', sort: (a) => a.updatedAt, csv: (a) => a.updatedAt, cell: (a) => fmtDate(a.updatedAt) },
    { key: 'edit', header: '', cell: (a) => <Button variant="outline" size="sm" onClick={() => setAppEdit({ ...a, ctc: a.finalCtc != null ? String(a.finalCtc) : '' })}>Update</Button> },
  ];

  const pool = db.students.filter((s) => s.tags.some((t) => POOL_TAGS.includes(t)));
  const practical = (id: string) => { const p = db.projects.filter((x) => x.studentId === id && x.status === 'REVIEWED' && x.score != null); return p.length ? Math.round(p.reduce((n, x) => n + (x.score ?? 0), 0) / p.length) : undefined; };
  const placementTag = (s: Student) => ['PLACED', 'OFFER_RECEIVED', 'INTERVIEW_SCHEDULED', 'PLACEMENT_READY', 'TECHNICAL_INTERVIEW_PENDING', 'SCREENING_ELIGIBLE'].find((t) => s.tags.includes(t));
  const poolCols: Column<Student>[] = [
    { key: 'candidate', header: 'Candidate', sort: (s) => s.name, cell: (s) => <div><Link href={`/admin/candidates/${s.id}`} className="font-medium text-ink-900 hover:underline">{s.name}</Link><p className="text-xs text-ink-400">{titleCase(s.candidateType)}{s.experienceYears ? ` · ${s.experienceYears} yr` : ''}</p></div> },
    { key: 'domain', header: 'Career domain', csv: (s) => s.domains.join('; '), cell: (s) => <p className="max-w-[170px] truncate text-[13px]">{s.domains.slice(0, 2).join(', ') || '-'}</p> },
    { key: 'score', header: 'Score', align: 'right', sort: (s) => s.scorePct ?? -1, cell: (s) => (s.scorePct != null ? `${s.scorePct}%` : '-') },
    { key: 'practical', header: 'Practical', align: 'right', sort: (s) => practical(s.id) ?? -1, cell: (s) => (practical(s.id) != null ? `${practical(s.id)}%` : <span className="text-ink-400">Not reviewed</span>) },
    { key: 'status', header: 'Placement status', sort: (s) => placementTag(s) ?? '', cell: (s) => { const t = placementTag(s); return t ? <Badge tone={t === 'PLACED' ? 'green' : t === 'OFFER_RECEIVED' ? 'purple' : 'blue'}>{titleCase(t)}</Badge> : '-'; } },
    { key: 'apps', header: 'Applications', align: 'right', sort: (s) => db.applications.filter((a) => a.studentId === s.id).length, cell: (s) => db.applications.filter((a) => a.studentId === s.id).length },
    { key: 'consent', header: 'Sharing consent', sort: (s) => (s.consents.employerSharing ? 1 : 0), csv: (s) => (s.consents.employerSharing ? 'Given' : 'Not given'), cell: (s) => (s.consents.employerSharing ? <Badge tone="green" dot>Consent given</Badge> : <Badge tone="slate" dot>Not given</Badge>) },
    { key: 'action', header: '', cell: (s) => (s.consents.employerSharing
      ? <Button variant="outline" size="sm" onClick={() => setShare({ student: s, jobId: db.jobs.find((j) => j.status === 'OPEN')?.id ?? '' })}><Send className="h-3.5 w-3.5" />Share</Button>
      : <Button variant="ghost" size="sm" onClick={() => { addNote(s.id, 'NOTE', 'Placement team asked the candidate for consent to share their profile with employers.', actor); toast({ tone: 'info', title: 'Consent request noted', description: 'The profile stays private until the candidate gives consent.' }); }}><Lock className="h-3.5 w-3.5" />Request consent</Button>) },
  ];

  return (
    <div>
      <PageHeader title="Placement Management" description="Job openings, interview pipelines and the pool of candidates being prepared for placement screening."
        actions={<><Link href="/admin/companies" className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink shadow-sm hover:bg-surface">Companies</Link><Button variant="primary" onClick={() => { setErrors({}); setJobDraft(newJob()); }} disabled={!db.companies.length}><Plus className="h-4 w-4" />New opening</Button></>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Open roles" value={db.jobs.filter((j) => j.status === 'OPEN').length} icon={Briefcase} tone="brand" />
        <StatCard label="Candidates in pipeline" value={count('APPLIED', 'SHORTLISTED', 'TECHNICAL', 'HR', 'OFFER')} icon={Users} />
        <StatCard label="Interviews in progress" value={count('TECHNICAL', 'HR')} icon={CalendarClock} tone="blue" />
        <StatCard label="Offers" value={count('OFFER')} icon={Handshake} tone="purple" />
        <StatCard label="Joined" value={count('JOINED')} icon={CheckCircle2} tone="green" hint="Sample outcomes" />
      </div>
      <Alert tone="info" className="mb-5" title="Placement assistance, not a guarantee">Finsckool supports preparation and introductions where openings exist. Nothing on this screen represents a guaranteed interview, offer or salary, and the salary ranges shown are those stated by the employer for the role.</Alert>

      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'openings', label: 'Job openings', count: db.jobs.length }, { value: 'pipeline', label: 'Interview pipeline', count: db.applications.length }, { value: 'candidates', label: 'Candidate pool', count: pool.length }]} />

      {tab === 'openings' && (
        <Card><DataTable rows={db.jobs} columns={jobCols} rowKey={(j) => j.id} search={(j) => `${j.title} ${company(j.companyId)?.name ?? ''} ${j.location} ${j.skills.join(' ')}`} searchPlaceholder="Search openings"
          filters={[{ key: 'status', label: 'Status', options: [{ value: 'OPEN', label: 'Open' }, { value: 'ON_HOLD', label: 'On hold' }, { value: 'CLOSED', label: 'Closed' }], get: (j) => j.status }, { key: 'company', label: 'Company', options: db.companies.map((c) => ({ value: c.id, label: c.name })), get: (j) => j.companyId }]}
          exportName="finsckool-job-openings" emptyTitle="No openings yet" /></Card>
      )}

      {tab === 'pipeline' && (
        <>
          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {STAGES.map((st) => { const n = pipelineRows.filter((a) => a.stage === st).length; return (
              <div key={st} className="rounded-lg border border-line bg-white px-3 py-2.5"><p className="text-[11px] font-medium uppercase tracking-wide text-ink-400">{STAGE_LABEL[st]}</p><p className="tabular mt-0.5 font-display text-xl font-bold text-ink-900">{n}</p></div>); })}
          </div>
          <Card><DataTable rows={pipelineRows} columns={appCols} rowKey={(a) => a.id} search={(a) => `${student(a.studentId)?.name ?? ''} ${a.studentId} ${job(a.jobId)?.title ?? ''}`} searchPlaceholder="Search candidates or openings"
            filters={[{ key: 'stage', label: 'Stage', options: STAGES.map((s) => ({ value: s, label: STAGE_LABEL[s] })), get: (a) => a.stage }]}
            toolbar={<select aria-label="Filter by opening" value={jobFilter} onChange={(e) => setJobFilter(e.target.value)} className="field h-9 w-auto max-w-[220px] py-0 pr-7 text-[13px]"><option value="">All openings</option>{db.jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select>}
            exportName="finsckool-placement-pipeline" initialSort={{ key: 'updated', dir: 'desc' }} emptyTitle="No candidates in this pipeline" emptyDescription="Share a consented candidate from the candidate pool." /></Card>
        </>
      )}

      {tab === 'candidates' && (
        <>
          <Alert tone="warning" className="mb-4" title="Consent comes first"><span className="inline-flex items-start gap-1.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />A profile can be shared with an employer only after the candidate has given explicit consent. Candidates without consent stay visible to the placement team only.</span></Alert>
          <Card><DataTable rows={pool} columns={poolCols} rowKey={(s) => s.id} search={(s) => `${s.name} ${s.id} ${s.domains.join(' ')}`} searchPlaceholder="Search candidates"
            filters={[{ key: 'consent', label: 'Consent', options: [{ value: 'yes', label: 'Given' }, { value: 'no', label: 'Not given' }], get: (s) => (s.consents.employerSharing ? 'yes' : 'no') }, { key: 'status', label: 'Status', options: POOL_TAGS.map((t) => ({ value: t, label: titleCase(t) })), get: (s) => s.tags }]}
            exportName="finsckool-placement-pool" initialSort={{ key: 'score', dir: 'desc' }} emptyTitle="No candidates in the placement pool yet" /></Card>
          <p className="mt-3 text-xs text-ink-400">Resume and portfolio files are not stored in this preview. They require the private object storage integration.</p>
        </>
      )}
      <SampleDataNote className="mt-3" />

      <Dialog open={!!jobDraft} onClose={() => setJobDraft(null)} title={jobDraft?.id ? 'Edit opening' : 'New opening'} size="lg"
        footer={<><Button variant="outline" onClick={() => setJobDraft(null)}>Cancel</Button><Button variant="dark" onClick={submitJob}>Save opening</Button></>}>
        {jobDraft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job title" required error={errors.title} htmlFor="job-title"><Input id="job-title" value={jobDraft.title} invalid={!!errors.title} onChange={(e) => setJobDraft({ ...jobDraft, title: e.target.value })} /></Field>
            <Field label="Company" required error={errors.companyId} htmlFor="job-co"><Select id="job-co" value={jobDraft.companyId} onChange={(e) => setJobDraft({ ...jobDraft, companyId: e.target.value })}>{db.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
            <Field label="Job description" required error={errors.description} htmlFor="job-desc" className="sm:col-span-2"><Textarea id="job-desc" rows={3} value={jobDraft.description} invalid={!!errors.description} onChange={(e) => setJobDraft({ ...jobDraft, description: e.target.value })} /></Field>
            <Field label="Required skills" hint="Comma separated" htmlFor="job-skills" className="sm:col-span-2"><Input id="job-skills" value={jobDraft.skills} onChange={(e) => setJobDraft({ ...jobDraft, skills: e.target.value })} placeholder="Financial Modeling, Valuation" /></Field>
            <Field label="Location" required error={errors.location} htmlFor="job-loc"><Input id="job-loc" value={jobDraft.location} invalid={!!errors.location} onChange={(e) => setJobDraft({ ...jobDraft, location: e.target.value })} /></Field>
            <Field label="Minimum experience (years)" htmlFor="job-exp"><Input id="job-exp" type="number" min={0} max={30} value={jobDraft.minExperience} onChange={(e) => setJobDraft({ ...jobDraft, minExperience: Math.max(0, Number(e.target.value) || 0) })} /></Field>
            <Field label="Salary from (LPA)" error={errors.salary} htmlFor="job-smin"><Input id="job-smin" type="number" min={0} step="0.5" value={jobDraft.salaryMin} invalid={!!errors.salary} onChange={(e) => setJobDraft({ ...jobDraft, salaryMin: Number(e.target.value) || 0 })} /></Field>
            <Field label="Salary to (LPA)" htmlFor="job-smax"><Input id="job-smax" type="number" min={0} step="0.5" value={jobDraft.salaryMax} invalid={!!errors.salary} onChange={(e) => setJobDraft({ ...jobDraft, salaryMax: Number(e.target.value) || 0 })} /></Field>
            <Field label="Application deadline" required error={errors.deadline} htmlFor="job-deadline"><Input id="job-deadline" type="date" value={jobDraft.deadline} invalid={!!errors.deadline} onChange={(e) => setJobDraft({ ...jobDraft, deadline: e.target.value })} /></Field>
            <Field label="Vacancy status" htmlFor="job-status"><Select id="job-status" value={jobDraft.status} onChange={(e) => setJobDraft({ ...jobDraft, status: e.target.value as Job['status'] })}><option value="OPEN">Open</option><option value="ON_HOLD">On hold</option><option value="CLOSED">Closed</option></Select></Field>
          </div>
        )}
      </Dialog>

      <Dialog open={!!appEdit} onClose={() => setAppEdit(null)} title="Update application" description={appEdit ? `${student(appEdit.studentId)?.name} · ${job(appEdit.jobId)?.title}` : undefined}
        footer={<><Button variant="outline" onClick={() => setAppEdit(null)}>Cancel</Button><Button variant="dark" onClick={saveApp}>Save</Button></>}>
        {appEdit && (
          <div className="space-y-4">
            <Field label="Interview stage" htmlFor="app-stage" hint="Moving to an interview stage sends the candidate an interview notification (simulated)."><Select id="app-stage" value={appEdit.stage} onChange={(e) => setAppEdit({ ...appEdit, stage: e.target.value as Application['stage'] })}>{STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}</Select></Field>
            <Field label="Employer feedback" htmlFor="app-fb"><Textarea id="app-fb" rows={3} value={appEdit.feedback ?? ''} onChange={(e) => setAppEdit({ ...appEdit, feedback: e.target.value })} /></Field>
            {(appEdit.stage === 'OFFER' || appEdit.stage === 'JOINED') && <Field label="Final CTC (LPA)" htmlFor="app-ctc" hint="Record the figure in the offer letter. Leave blank if not yet confirmed."><Input id="app-ctc" type="number" min={0} step="0.1" value={appEdit.ctc} onChange={(e) => setAppEdit({ ...appEdit, ctc: e.target.value })} /></Field>}
          </div>
        )}
      </Dialog>

      <Dialog open={!!share} onClose={() => setShare(null)} title="Share profile with employer" description={share ? `${share.student.name} · ${share.student.id}` : undefined}
        footer={<><Button variant="outline" onClick={() => setShare(null)}>Cancel</Button><Button variant="dark" onClick={doShare} disabled={!share?.jobId}>Share profile</Button></>}>
        {share && (
          <div className="space-y-4">
            <Alert tone="success">The candidate gave consent to share their profile with employers on {fmtDate(share.student.consents.at)}.</Alert>
            <Field label="Opening" htmlFor="share-job"><Select id="share-job" value={share.jobId} onChange={(e) => setShare({ ...share, jobId: e.target.value })}><option value="">Choose an opening</option>{db.jobs.filter((j) => j.status === 'OPEN').map((j) => <option key={j.id} value={j.id}>{j.title} · {company(j.companyId)?.name}</option>)}</Select></Field>
            <p className="text-[13px] leading-relaxed text-ink-500">The employer sees the candidate name, city, qualification, career domain, experience and assessment score band. Phone number, email, compensation details and proctoring records are not shared.</p>
          </div>
        )}
      </Dialog>
    </div>
  );
}
