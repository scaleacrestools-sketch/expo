'use client';
import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CalendarPlus, Clock, Mail, MapPin, Phone, StickyNote } from 'lucide-react';
import type { Note, Student } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, Dialog, EmptyState, Field, KeyValue, PageSkeleton, SampleDataNote, Select, StatusBadge, Tabs, Textarea, buttonClass, useToast } from '@/components/ui';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { addNote, moveStage, updateStudent } from '@/services/mock/actions';
import { ScorePill, SOURCE_LABEL, TYPE_LABEL, TagChips, counsellorName, reportReleased } from '@/components/dashboard/admin-core-shared';
import { fmtDateTime, lpa, relTime, titleCase } from '@/lib/utils';
import { AssessmentTab, CommunicationTab, CounsellingTab, PaymentsTab, PersonalTab, PlacementTab, ReportTab, ResponsesTab, SecurityTab, TagsTab, TimelineTab, TrainingTab } from './tabs';

const TABS = ['overview', 'personal', 'payments', 'assessment', 'responses', 'report', 'security', 'counselling', 'communication', 'tags', 'training', 'placement', 'timeline'] as const;
const TAB_LABEL: Record<(typeof TABS)[number], string> = {
  overview: 'Overview', personal: 'Personal information', payments: 'Payments', assessment: 'Assessment history', responses: 'Question responses', report: 'Career readiness report',
  security: 'Security events', counselling: 'Counselling history', communication: 'Communication history', tags: 'Tags', training: 'Training enrollment', placement: 'Placement history', timeline: 'Activity timeline',
};
const NOTE_KINDS: Note['kind'][] = ['NOTE', 'CALL', 'WHATSAPP', 'EMAIL'];

export default function StudentProfilePage() {
  const { id } = useParams<{ id: string }>();
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [noteOpen, setNoteOpen] = React.useState(false);
  const [note, setNote] = React.useState<{ kind: Note['kind']; text: string }>({ kind: 'NOTE', text: '' });

  if (!db) return <PageSkeleton />;
  const candidateId = decodeURIComponent(id ?? '');
  const s = db.students.find((x) => x.id === candidateId);
  if (!s) {
    return <Card><EmptyState title="Candidate not found" description={`No candidate with the ID ${candidateId} exists in this workspace.`} action={<Link href="/admin/candidates" className={buttonClass('outline', 'sm')}>Back to students</Link>} /></Card>;
  }

  const attempts = db.attempts.filter((a) => a.studentId === s.id);
  const payments = db.payments.filter((p) => p.studentId === s.id);
  const events = db.events.filter((e) => e.studentId === s.id);
  const notifications = db.notifications.filter((n) => n.studentId === s.id);
  const bookings = db.bookings.filter((b) => b.studentId === s.id);
  const applications = db.applications.filter((a) => a.studentId === s.id);
  const enrollment = db.enrollments.find((e) => e.studentId === s.id && e.status !== 'WITHDRAWN');
  const counts: Partial<Record<(typeof TABS)[number], number>> = { payments: payments.length, assessment: attempts.length, security: events.filter((e) => e.severity !== 'INFO').length, counselling: bookings.length, communication: notifications.length, tags: s.tags.length, placement: applications.length };

  const changeStage = (stage: string) => {
    const r = moveStage(s.id, stage, actor);
    if (r.ok) toast({ tone: 'success', title: 'CRM stage updated', description: `${s.name} moved to ${stage}.` });
    else toast({ tone: 'error', title: 'Stage change blocked', description: r.reason });
  };
  const saveNote = () => {
    if (note.text.trim().length < 3) return;
    addNote(s.id, note.kind, note.text.trim(), actor);
    toast({ tone: 'success', title: 'Note added' }); setNote({ kind: 'NOTE', text: '' }); setNoteOpen(false);
  };

  return (
    <div>
      <Link href="/admin/candidates" className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 hover:text-ink"><ArrowLeft className="h-3.5 w-3.5" />All students</Link>
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-base font-bold text-brand">{s.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><h1 className="text-[22px] font-bold leading-tight text-ink-900">{s.name}</h1>{s.sample && <Badge tone="slate">Sample candidate</Badge>}<Badge tone={s.priority === 'HIGH' ? 'red' : s.priority === 'MEDIUM' ? 'amber' : 'slate'}>{titleCase(s.priority)} priority</Badge></div>
              <p className="tabular mt-0.5 text-[13px] text-ink-500">{s.id} · {TYPE_LABEL[s.candidateType]} · registered {fmtDateTime(s.createdAt)}</p>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-700">
                <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-ink-400" />{s.email}</span>
                <span className="tabular inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-ink-400" />+91 {s.phone}</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-ink-400" />{s.city}, {s.state}</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-ink-400" />Active {relTime(s.lastActivityAt)}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setNoteOpen(true)}><StickyNote className="h-3.5 w-3.5" />Add note</Button>
            <Button variant="outline" size="sm" onClick={() => setTab('counselling')}><CalendarPlus className="h-3.5 w-3.5" />Counselling</Button>
            <Button variant="dark" size="sm" onClick={() => setTab('assessment')}>Manage access</Button>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-3 lg:grid-cols-6">
          {([['Payment', <StatusBadge key="p" status={s.paymentStatus} />], ['Assessment', <StatusBadge key="a" status={s.assessmentStatus} />], ['Score', <ScorePill key="s" pct={s.scorePct} />], ['Security', <StatusBadge key="x" status={s.securityStatus} />], ['CRM stage', <span key="c" className="text-[13px] font-medium text-ink-900">{s.crmStage}</span>], ['Counsellor', <span key="n" className="text-[13px] font-medium text-ink-900">{counsellorName(db, s.counsellorId) ?? 'Unassigned'}</span>]] as [string, React.ReactNode][]).map(([k, v]) => (
            <div key={k}><p className="mb-1 text-[11.5px] text-ink-400">{k}</p>{v}</div>
          ))}
        </div>
      </Card>

      <Tabs className="mt-5" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={TABS.map((t) => ({ value: t, label: TAB_LABEL[t], count: counts[t] }))} />

      <div className="mt-5">
        {tab === 'overview' && (
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <Card>
                <CardHeader title="Candidate journey" description="Each step is derived from verified payment, assessment and review records." />
                <CardBody><Journey s={s} booked={bookings.some((b) => b.status === 'BOOKED' || b.status === 'COMPLETED')} enrolled={!!enrollment} placed={applications.some((a) => a.stage === 'JOINED')} /></CardBody>
              </Card>
              <Card>
                <CardHeader title="Profile summary" action={<Button variant="ghost" size="sm" onClick={() => setTab('personal')}>View all</Button>} />
                <CardBody><KeyValue cols={3} items={[
                  ['Qualification', s.qualification], [s.candidateType === 'WORKING_PROFESSIONAL' ? 'Company' : 'College', s.company ?? s.college ?? '—'], ['Designation', s.designation ?? '—'],
                  ['Work experience', s.experienceYears != null ? `${s.experienceYears} years` : '—'], ['Current CTC', lpa(s.currentCtc)], ['Expected CTC', lpa(s.expectedCtc)],
                  ['Domains of interest', s.domains.join(', ') || '—'], ['Lead source', SOURCE_LABEL[s.leadSource]], ['Career goal', s.careerGoals ?? '—'],
                ]} /></CardBody>
              </Card>
              <Card>
                <CardHeader title="Notes" description="Counsellor and admin notes, newest first" action={<Button variant="outline" size="sm" onClick={() => setNoteOpen(true)}>Add note</Button>} />
                <CardBody>
                  {s.notes.length === 0 ? <p className="text-[13px] text-ink-500">No notes have been added for this candidate.</p> : (
                    <ul className="space-y-3">{s.notes.map((n) => <li key={n.id} className="rounded-lg border border-line px-3.5 py-2.5"><p className="flex flex-wrap items-center gap-2 text-[12px] text-ink-400"><Badge tone="slate">{titleCase(n.kind)}</Badge>{n.by} · {fmtDateTime(n.at)}</p><p className="mt-1.5 whitespace-pre-wrap text-[13px] text-ink-700">{n.text}</p></li>)}</ul>
                  )}
                </CardBody>
              </Card>
            </div>
            <div className="space-y-5">
              <Card>
                <CardHeader title="CRM" description="Stage moves are checked against verified state." />
                <CardBody className="space-y-4">
                  <Field label="CRM stage" htmlFor="crm-stage"><Select id="crm-stage" value={s.crmStage} onChange={(e) => changeStage(e.target.value)}>{db.crmStages.map((st) => <option key={st} value={st}>{st}</option>)}</Select></Field>
                  <Field label="Assigned counsellor" htmlFor="crm-counsellor"><Select id="crm-counsellor" value={s.counsellorId ?? ''} onChange={(e) => { updateStudent(s.id, { counsellorId: e.target.value || undefined }, actor, 'COUNSELLOR_ASSIGNED'); toast({ tone: 'success', title: 'Counsellor updated' }); }}><option value="">Unassigned</option>{db.counsellors.filter((c) => c.active || c.id === s.counsellorId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
                  <Field label="Priority" htmlFor="crm-priority"><Select id="crm-priority" value={s.priority} onChange={(e) => { updateStudent(s.id, { priority: e.target.value as Student['priority'] }, actor, 'PRIORITY_CHANGED'); toast({ tone: 'success', title: 'Priority updated' }); }}>{['LOW', 'MEDIUM', 'HIGH'].map((p) => <option key={p} value={p}>{titleCase(p)}</option>)}</Select></Field>
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Tags" action={<Button variant="ghost" size="sm" onClick={() => setTab('tags')}>Manage</Button>} />
                <CardBody><TagChips db={db} tags={s.tags} max={40} /></CardBody>
              </Card>
              {s.access && (
                <Card>
                  <CardHeader title="Assessment access" action={<Button variant="ghost" size="sm" onClick={() => setTab('assessment')}>Manage</Button>} />
                  <CardBody><KeyValue cols={1} items={[['Opened', fmtDateTime(s.access.start)], ['Valid until', <span key="e">{fmtDateTime(s.access.expiry)} <span className="font-normal text-ink-400">({relTime(s.access.expiry)})</span></span>], ['Extensions', s.access.extensions.length ? `${s.access.extensions.length} recorded` : 'None']]} /></CardBody>
                </Card>
              )}
              {!reportReleased(s) && s.assessmentStatus === 'COMPLETED' && <Alert tone="warning" title="Report not released">The result is held until a reviewer completes the security review. A flag is a signal for review, not proof of misconduct.</Alert>}
            </div>
          </div>
        )}
        {tab === 'personal' && <PersonalTab db={db} s={s} />}
        {tab === 'payments' && <PaymentsTab db={db} s={s} />}
        {tab === 'assessment' && <AssessmentTab db={db} s={s} />}
        {tab === 'responses' && <ResponsesTab db={db} s={s} />}
        {tab === 'report' && <ReportTab db={db} s={s} />}
        {tab === 'security' && <SecurityTab db={db} s={s} />}
        {tab === 'counselling' && <CounsellingTab db={db} s={s} />}
        {tab === 'communication' && <CommunicationTab db={db} s={s} />}
        {tab === 'tags' && <TagsTab db={db} s={s} />}
        {tab === 'training' && <TrainingTab db={db} s={s} />}
        {tab === 'placement' && <PlacementTab db={db} s={s} />}
        {tab === 'timeline' && <TimelineTab db={db} s={s} />}
      </div>
      {s.sample && <SampleDataNote className="mt-4" />}

      <Dialog open={noteOpen} onClose={() => setNoteOpen(false)} title="Add note" description={`Visible to staff only. Recorded against ${s.name}.`} size="sm"
        footer={<><Button variant="outline" onClick={() => setNoteOpen(false)}>Cancel</Button><Button variant="dark" disabled={note.text.trim().length < 3} onClick={saveNote}>Save note</Button></>}>
        <div className="space-y-4">
          <Field label="Type" htmlFor="note-kind"><Select id="note-kind" value={note.kind} onChange={(e) => setNote((n) => ({ ...n, kind: e.target.value as Note['kind'] }))}>{NOTE_KINDS.map((k) => <option key={k} value={k}>{titleCase(k)}</option>)}</Select></Field>
          <Field label="Note" htmlFor="note-text" required><Textarea id="note-text" rows={4} maxLength={1000} value={note.text} onChange={(e) => setNote((n) => ({ ...n, text: e.target.value }))} placeholder="What was discussed or decided?" /></Field>
        </div>
      </Dialog>
    </div>
  );
}

function Journey({ s, booked, enrolled, placed }: { s: Student; booked: boolean; enrolled: boolean; placed: boolean }) {
  const paid = s.paymentStatus === 'SUCCESS';
  const started = s.assessmentStatus === 'IN_PROGRESS' || s.assessmentStatus === 'COMPLETED';
  const done = s.assessmentStatus === 'COMPLETED';
  const steps: { label: string; state: 'done' | 'current' | 'todo' | 'issue'; hint: string }[] = [
    { label: 'Registered', state: 'done', hint: 'Profile and consents captured' },
    { label: 'Payment', state: paid ? 'done' : s.paymentStatus === 'FAILED' || s.paymentStatus === 'REFUNDED' ? 'issue' : 'current', hint: paid ? 'Verified by the server' : s.paymentStatus === 'REFUNDED' ? 'Refunded' : s.paymentStatus === 'FAILED' ? 'Last attempt failed' : 'Awaiting payment' },
    { label: 'Assessment', state: done ? 'done' : s.assessmentStatus === 'EXPIRED' ? 'issue' : paid ? 'current' : 'todo', hint: done ? 'Submitted and scored' : s.assessmentStatus === 'EXPIRED' ? 'Access expired unused' : started ? 'In progress' : paid ? 'Access open' : 'Locked until payment' },
    { label: 'Report', state: reportReleased(s) ? 'done' : s.securityStatus === 'INVALIDATED' ? 'issue' : done ? 'current' : 'todo', hint: reportReleased(s) ? 'Released to candidate' : s.securityStatus === 'UNDER_REVIEW' ? 'Held for security review' : s.securityStatus === 'INVALIDATED' ? 'Attempt invalidated' : 'After the assessment' },
    { label: 'Counselling', state: booked ? 'done' : reportReleased(s) ? 'current' : 'todo', hint: booked ? 'Session booked or attended' : 'Not booked' },
    { label: 'Training', state: enrolled ? 'done' : 'todo', hint: enrolled ? 'Enrolled' : 'Optional' },
    { label: 'Placement', state: placed ? 'done' : 'todo', hint: placed ? 'Joined' : 'No outcome recorded' },
  ];
  const dot = { done: 'bg-success text-white', current: 'bg-brand text-ink-900', todo: 'bg-surface text-ink-400 ring-1 ring-line', issue: 'bg-danger text-white' };
  return (
    <ol className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-7">
      {steps.map((st, i) => (
        <li key={st.label} className="min-w-0">
          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${dot[st.state]}`}>{i + 1}</span>
          <p className="mt-1.5 text-[13px] font-semibold text-ink-900">{st.label}</p>
          <p className="text-[11.5px] leading-snug text-ink-500">{st.hint}</p>
        </li>
      ))}
    </ol>
  );
}
