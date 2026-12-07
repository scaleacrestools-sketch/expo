'use client';
import * as React from 'react';
import { CalendarClock, CheckCircle2, Lock, ShieldCheck, Users } from 'lucide-react';
import { Alert, Badge, Button, Card, Dialog, EmptyState, Field, KeyValue, PageHeader, PageSkeleton, SampleDataNote, StatCard, StatusBadge, Textarea, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { upsertApplication } from '@/services/mock/actions';
import { APPLICATION_STAGES, STAGE_LABEL, canShareWithEmployer, employerView, type EmployerCandidateView } from '@/features/placements/stages';
import { fmtDate, titleCase } from '@/lib/utils';
import type { Application } from '@/types';
import { StaffCompanyPicker, useEmployer } from './use-employer';

type Row = { app: Application; c: EmployerCandidateView; jobTitle: string };
type Action = { row: Row; stage: Application['stage']; title: string; hint: string };

export default function EmployerCandidatesPage() {
  const { db, ready, isEmployer, company, jobs, choose } = useEmployer();
  const actor = useActor();
  const toast = useToast();
  const [view, setView] = React.useState<Row | null>(null);
  const [action, setAction] = React.useState<Action | null>(null);
  const [feedback, setFeedback] = React.useState('');
  if (!ready || !db) return <PageSkeleton />;
  if (!company) return <EmptyState title="No employer account is linked" description="This sign-in is not linked to a company record. Contact the Finsckool placement team." />;

  const jobIds = new Set(jobs.map((j) => j.id));
  const mine = db.applications.filter((a) => jobIds.has(a.jobId));
  // Consent is checked on both the candidate profile and the individual application before anything is shown.
  const rows: Row[] = mine.flatMap((app) => { const s = db.students.find((x) => x.id === app.studentId); return canShareWithEmployer(s, app) ? [{ app, c: employerView(s!), jobTitle: jobs.find((j) => j.id === app.jobId)?.title ?? '' }] : []; });
  const withheld = mine.length - rows.length;
  const n = (...st: Application['stage'][]) => rows.filter((r) => st.includes(r.app.stage)).length;

  const start = (row: Row, stage: Application['stage']) => {
    const copy: Record<string, [string, string]> = {
      SHORTLISTED: ['Shortlist candidate', 'The Finsckool placement team is notified that you want to take this candidate forward.'],
      TECHNICAL: ['Request an interview', 'The placement team will coordinate a time with the candidate. The candidate receives an interview notification.'],
      REJECTED: ['Mark as not selected', 'The candidate is removed from your active pipeline. Constructive feedback helps them prepare better.'],
    };
    setFeedback(row.app.feedback ?? ''); setAction({ row, stage, title: copy[stage][0], hint: copy[stage][1] });
  };
  const confirm = () => {
    if (!action) return;
    if (action.stage === 'REJECTED' && feedback.trim().length < 10) { toast({ tone: 'error', title: 'Add a short reason', description: 'At least 10 characters, so the candidate can be given useful feedback.' }); return; }
    upsertApplication({ id: action.row.app.id, jobId: action.row.app.jobId, studentId: action.row.app.studentId, stage: action.stage, feedback: feedback.trim() || action.row.app.feedback, finalCtc: action.row.app.finalCtc, consentToShare: action.row.app.consentToShare }, actor);
    toast({ tone: 'success', title: action.title, description: `${action.row.c.name} · ${STAGE_LABEL[action.stage]}` });
    setAction(null); setView(null);
  };
  const actionsFor = (r: Row) => (
    <div className="flex flex-wrap justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
      {r.app.stage === 'APPLIED' && <Button variant="outline" size="sm" onClick={() => start(r, 'SHORTLISTED')} data-testid="shortlist">Shortlist</Button>}
      {(r.app.stage === 'APPLIED' || r.app.stage === 'SHORTLISTED') && <Button variant="dark" size="sm" onClick={() => start(r, 'TECHNICAL')}>Request interview</Button>}
      {!['JOINED', 'REJECTED', 'OFFER'].includes(r.app.stage) && <Button variant="ghost" size="sm" onClick={() => start(r, 'REJECTED')}>Not selected</Button>}
    </div>
  );

  const columns: Column<Row>[] = [
    { key: 'name', header: 'Candidate', sort: (r) => r.c.name, cell: (r) => <div><p className="font-medium text-ink-900">{r.c.name}</p><p className="text-xs text-ink-400">{titleCase(r.c.candidateType)} · {r.c.city}</p></div> },
    { key: 'job', header: 'Opening', sort: (r) => r.jobTitle, cell: (r) => r.jobTitle },
    { key: 'domains', header: 'Career domain', csv: (r) => r.c.domains.join('; '), cell: (r) => <p className="max-w-[160px] truncate text-[13px]" title={r.c.domains.join(', ')}>{r.c.domains.slice(0, 2).join(', ') || '-'}</p> },
    { key: 'exp', header: 'Experience', align: 'right', sort: (r) => r.c.experienceYears ?? 0, cell: (r) => (r.c.experienceYears ? `${r.c.experienceYears} yr` : 'Fresher') },
    { key: 'band', header: 'Assessment band', sort: (r) => r.c.scoreBand, cell: (r) => <Badge tone={r.c.scoreBand.startsWith('80') ? 'green' : 'neutral'}>{r.c.scoreBand}</Badge> },
    { key: 'stage', header: 'Stage', sort: (r) => APPLICATION_STAGES.indexOf(r.app.stage), csv: (r) => STAGE_LABEL[r.app.stage], cell: (r) => <StatusBadge status={r.app.stage} label={STAGE_LABEL[r.app.stage]} /> },
    { key: 'actions', header: '', cell: actionsFor },
  ];

  return (
    <div>
      <PageHeader eyebrow={company.name} title="Candidates" description="Candidates the Finsckool placement team has shared for your openings, with their consent." />
      <StaffCompanyPicker isEmployer={isEmployer} companyId={company.id} companies={db.companies} onChange={choose} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Shared with you" value={rows.length} icon={Users} />
        <StatCard label="Awaiting your review" value={n('APPLIED')} icon={Users} tone="brand" />
        <StatCard label="Interviews" value={n('TECHNICAL', 'HR')} icon={CalendarClock} tone="blue" />
        <StatCard label="Offers and joiners" value={n('OFFER', 'JOINED')} icon={CheckCircle2} tone="green" />
      </div>
      <Alert tone="info" className="mb-5" title="What you can see"><span className="inline-flex items-start gap-1.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />Only candidates who gave explicit consent to share their profile appear here. You see their name, city, qualification, career domain, experience and assessment score band. Phone numbers, email addresses, current compensation, exact scores and proctoring records are not shared; interviews are arranged through the placement team.</span></Alert>
      <Card>
        <DataTable rows={rows} columns={columns} rowKey={(r) => r.app.id} search={(r) => `${r.c.name} ${r.jobTitle} ${r.c.domains.join(' ')} ${r.c.city}`} searchPlaceholder="Search candidates"
          filters={[{ key: 'job', label: 'Opening', options: jobs.map((j) => ({ value: j.id, label: j.title })), get: (r) => r.app.jobId }, { key: 'stage', label: 'Stage', options: APPLICATION_STAGES.map((s) => ({ value: s, label: STAGE_LABEL[s] })), get: (r) => r.app.stage }]}
          onRowClick={setView} initialSort={{ key: 'stage', dir: 'asc' }} emptyTitle="No candidates have been shared yet" emptyDescription="The placement team shares consented candidates as they become ready for your openings." />
      </Card>
      {withheld > 0 && <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-400"><Lock className="h-3.5 w-3.5" />{withheld} candidate(s) are being considered for your openings but are not shown because consent to share is pending.</p>}
      <SampleDataNote className="mt-3" />

      <Dialog open={!!view} onClose={() => setView(null)} title={view?.c.name ?? ''} description={view ? `${view.jobTitle} · ${STAGE_LABEL[view.app.stage]}` : undefined} size="lg" footer={<>{view && actionsFor(view)}<Button variant="outline" onClick={() => setView(null)}>Close</Button></>}>
        {view && (
          <div className="space-y-5">
            <KeyValue cols={3} items={[['Candidate type', titleCase(view.c.candidateType)], ['City', view.c.city], ['Qualification', view.c.qualification], ['Experience', view.c.experienceYears ? `${view.c.experienceYears} years` : 'Fresher'], ['Assessment band', view.c.scoreBand], ['Shared on', fmtDate(view.app.updatedAt)]]} />
            <div><p className="text-xs text-ink-400">Career domains</p><div className="mt-1.5 flex flex-wrap gap-1.5">{view.c.domains.length ? view.c.domains.map((d) => <Badge key={d} tone="indigo">{d}</Badge>) : <span className="text-sm text-ink-500">Not specified</span>}</div></div>
            {view.app.feedback && <div><p className="text-xs text-ink-400">Feedback recorded</p><p className="mt-1 rounded-lg bg-surface p-3 text-[13.5px] leading-relaxed text-ink-700">{view.app.feedback}</p></div>}
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-ink-400"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />Contact details are not shown. Use the candidate information only to evaluate them for this opening. The assessment band is a provisional screening signal from one test, not a certification.</p>
          </div>
        )}
      </Dialog>

      <Dialog open={!!action} onClose={() => setAction(null)} title={action?.title ?? ''} description={action ? `${action.row.c.name} · ${action.row.jobTitle}` : undefined}
        footer={<><Button variant="outline" onClick={() => setAction(null)}>Cancel</Button><Button variant={action?.stage === 'REJECTED' ? 'danger' : 'dark'} onClick={confirm} data-testid="confirm-action">Confirm</Button></>}>
        {action && (
          <div className="space-y-4">
            <p className="text-[13.5px] leading-relaxed text-ink-700">{action.hint}</p>
            <Field label={action.stage === 'REJECTED' ? 'Reason and feedback' : 'Note for the placement team (optional)'} required={action.stage === 'REJECTED'} htmlFor="emp-fb"><Textarea id="emp-fb" rows={3} value={feedback} maxLength={600} onChange={(e) => setFeedback(e.target.value)} /></Field>
          </div>
        )}
      </Dialog>
    </div>
  );
}
