'use client';
import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import type { Note, Student } from '@/types';
import { Alert, Button, DefList, Dialog, EmptyState, Field, KeyValue, PageSkeleton, SampleDataNote, Section, Select, StatusBadge, Tabs, Textarea, buttonClass, useToast } from '@/components/ui';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { addNote, moveStage, updateStudent } from '@/services/mock/actions';
import { ScorePill, SOURCE_LABEL, counsellorName, reportReleased } from '@/components/dashboard/admin-core-shared';
import { Initials, TYPE_SHORT, TagList, listTags } from '@/components/admin/candidates/shared';
import { fmtDateTime, lpa, relTime, titleCase } from '@/lib/utils';
import { AssessmentTab, CommunicationTab, CounsellingTab, PaymentsTab, PersonalTab, PlacementTab, ReportTab, ResponsesTab, SecurityTab, TagsTab, TimelineTab, TrainingTab } from './tabs';

const TABS = ['overview', 'personal', 'payment', 'assessment', 'results', 'security', 'communication', 'counselling', 'training', 'placement', 'timeline'] as const;
type TabKey = (typeof TABS)[number];
const TAB_LABEL: Record<TabKey, string> = {
  overview: 'Overview', personal: 'Personal Information', payment: 'Payment', assessment: 'Assessment', results: 'Results', security: 'Security',
  communication: 'Communication', counselling: 'Counselling', training: 'Training', placement: 'Placement', timeline: 'Activity Timeline',
};
const NOTE_KINDS: Note['kind'][] = ['NOTE', 'CALL', 'WHATSAPP', 'EMAIL'];

export default function CandidateProfilePage() {
  const { id } = useParams<{ id: string }>();
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [noteOpen, setNoteOpen] = React.useState(false);
  const [tagsOpen, setTagsOpen] = React.useState(false);
  const [note, setNote] = React.useState<{ kind: Note['kind']; text: string }>({ kind: 'NOTE', text: '' });

  if (!db) return <PageSkeleton />;
  const candidateId = decodeURIComponent(id ?? '');
  const s = db.students.find((x) => x.id === candidateId);
  if (!s) {
    return <div className="panel"><EmptyState title="Candidate not found" description={`No candidate with the ID ${candidateId} exists in this workspace.`} action={<Link href="/admin/candidates" className={buttonClass('outline', 'sm')}>Back to candidates</Link>} /></div>;
  }

  const attempts = db.attempts.filter((a) => a.studentId === s.id);
  const payments = db.payments.filter((p) => p.studentId === s.id);
  const events = db.events.filter((e) => e.studentId === s.id);
  const notifications = db.notifications.filter((n) => n.studentId === s.id);
  const bookings = db.bookings.filter((b) => b.studentId === s.id);
  const applications = db.applications.filter((a) => a.studentId === s.id);
  const enrollment = db.enrollments.find((e) => e.studentId === s.id && e.status !== 'WITHDRAWN');
  const counts: Partial<Record<TabKey, number>> = { payment: payments.length, assessment: attempts.length, security: events.filter((e) => e.severity !== 'INFO').length, counselling: bookings.length, communication: notifications.length, placement: applications.length };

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
  const held = !reportReleased(s) && s.assessmentStatus === 'COMPLETED';

  return (
    <div data-testid="candidate-profile">
      <Link href="/admin/candidates" className="mb-3 inline-flex items-center gap-1 text-[13px] text-ink-500 hover:text-ink-900"><ChevronLeft className="h-3.5 w-3.5" />All candidates</Link>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          <Initials name={s.name} className="h-11 w-11 text-[14px]" />
          <div className="min-w-0">
            <h1 className="truncate text-[22px] font-semibold leading-7 text-ink-900">{s.name}</h1>
            <p className="text-[13px] text-ink-500"><span className="tabular">{s.id}</span> · {TYPE_SHORT[s.candidateType]} · {s.city}, {s.state} · Registered {fmtDateTime(s.createdAt)}{s.sample && ' · Sample candidate'}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setNoteOpen(true)} data-testid="add-note">Add note</Button>
          <Button variant="outline" size="sm" onClick={() => setTab('counselling')}>Book counselling</Button>
          <Button variant="dark" size="sm" onClick={() => setTab('assessment')}>Manage access</Button>
        </div>
      </div>

      <dl className="panel mt-4 grid grid-cols-2 overflow-hidden sm:grid-cols-3 xl:grid-cols-6">
        {([
          ['Payment', <StatusBadge key="p" status={s.paymentStatus} />], ['Assessment', <StatusBadge key="a" status={s.assessmentStatus} />], ['Score', <ScorePill key="s" pct={s.scorePct} />],
          ['Security', <StatusBadge key="x" status={s.securityStatus} />], ['CRM stage', <span key="c" className="text-ink-900">{s.crmStage}</span>], ['Counsellor', <span key="n" className="text-ink-900">{counsellorName(db, s.counsellorId) ?? 'Unassigned'}</span>],
        ] as [string, React.ReactNode][]).map(([k, v]) => (
          <div key={k} className="-mb-px -mr-px border-b border-r border-line px-4 py-2.5"><dt className="label">{k}</dt><dd className="mt-1 text-[13.5px]">{v}</dd></div>
        ))}
      </dl>

      <Tabs className="mt-4" value={tab} onChange={(v) => setTab(v as TabKey)} tabs={TABS.map((t) => ({ value: t, label: TAB_LABEL[t], count: counts[t] }))} />

      <div className="mt-5">
        {tab === 'overview' && (
          <div className="grid gap-5 xl:grid-cols-3">
            <div className="min-w-0 space-y-5 xl:col-span-2">
              {held && <Alert tone="warning" title="Report not released">The result is held until a reviewer completes the security review. A flag is a signal for review, not proof of misconduct.</Alert>}
              <Section title="Candidate journey" description="Each step is derived from verified payment, assessment and review records.">
                <Journey s={s} booked={bookings.some((b) => b.status === 'BOOKED' || b.status === 'COMPLETED')} enrolled={!!enrollment} placed={applications.some((a) => a.stage === 'JOINED')} />
              </Section>
              <Section title="Profile summary" actions={<Button variant="ghost" size="sm" onClick={() => setTab('personal')}>View all</Button>}>
                <KeyValue cols={3} items={[
                  ['Email', s.email], ['WhatsApp number', <span key="ph" className="tabular">+91 {s.phone}</span>], ['Last activity', relTime(s.lastActivityAt)],
                  ['Qualification', s.qualification], [s.company ? 'Company' : 'College', s.company ?? s.college ?? '—'], ['Designation', s.designation ?? '—'],
                  ['Work experience', s.experienceYears != null ? `${s.experienceYears} years` : '—'], ['Current CTC', lpa(s.currentCtc)], ['Expected CTC', lpa(s.expectedCtc)],
                  ['Career domains', s.domains.join(', ') || '—'], ['Lead source', SOURCE_LABEL[s.leadSource]], ['Career goal', s.careerGoals ?? '—'],
                ]} />
              </Section>
              <Section flush title="Notes" description="Staff only, newest first." actions={<Button variant="outline" size="sm" onClick={() => setNoteOpen(true)}>Add note</Button>}>
                {s.notes.length === 0 ? <p className="px-4 py-6 text-center text-[13px] text-ink-500">No notes have been added for this candidate.</p> : (
                  <ul className="divide-y divide-line">{s.notes.map((n) => <li key={n.id} className="px-4 py-3"><p className="text-[12px] text-ink-500"><span className="font-medium text-ink-700">{titleCase(n.kind)}</span> · {n.by} · {fmtDateTime(n.at)}</p><p className="mt-1 whitespace-pre-wrap text-[13.5px] text-ink-900">{n.text}</p></li>)}</ul>
                )}
              </Section>
            </div>
            <div className="grid min-w-0 content-start gap-5 md:grid-cols-2 xl:grid-cols-1">
              <Section title="CRM" description="Stage moves are checked against verified records.">
                <div className="space-y-4">
                  <Field label="CRM stage" htmlFor="crm-stage"><Select id="crm-stage" value={s.crmStage} onChange={(e) => changeStage(e.target.value)}>{!db.crmStages.includes(s.crmStage) && <option value={s.crmStage}>{s.crmStage}</option>}{db.crmStages.map((st) => <option key={st} value={st}>{st}</option>)}</Select></Field>
                  <Field label="Assigned counsellor" htmlFor="crm-counsellor"><Select id="crm-counsellor" value={s.counsellorId ?? ''} onChange={(e) => { updateStudent(s.id, { counsellorId: e.target.value || undefined }, actor, 'COUNSELLOR_ASSIGNED'); toast({ tone: 'success', title: 'Counsellor updated' }); }}><option value="">Unassigned</option>{db.counsellors.filter((c) => c.active || c.id === s.counsellorId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
                  <Field label="Priority" htmlFor="crm-priority"><Select id="crm-priority" value={s.priority} onChange={(e) => { updateStudent(s.id, { priority: e.target.value as Student['priority'] }, actor, 'PRIORITY_CHANGED'); toast({ tone: 'success', title: 'Priority updated' }); }}>{['LOW', 'MEDIUM', 'HIGH'].map((p) => <option key={p} value={p}>{titleCase(p)}</option>)}</Select></Field>
                </div>
              </Section>
              <Section title="Tags" actions={<Button variant="ghost" size="sm" onClick={() => setTagsOpen(true)} data-testid="manage-tags">Manage</Button>}>
                <TagList db={db} tags={listTags(s)} max={30} wrap />
              </Section>
              {s.access && (
                <Section title="Assessment access" actions={<Button variant="ghost" size="sm" onClick={() => setTab('assessment')}>Manage</Button>}>
                  <DefList items={[['Opened', fmtDateTime(s.access.start)], ['Valid until', fmtDateTime(s.access.expiry)], [Date.parse(s.access.expiry) > Date.now() ? 'Time left' : 'Expired', relTime(s.access.expiry)], ['Extensions', s.access.extensions.length ? `${s.access.extensions.length} recorded` : 'None']]} />
                </Section>
              )}
            </div>
          </div>
        )}
        {tab === 'personal' && <PersonalTab db={db} s={s} />}
        {tab === 'payment' && <PaymentsTab db={db} s={s} />}
        {tab === 'assessment' && <AssessmentTab db={db} s={s} />}
        {tab === 'results' && <div className="space-y-5"><ReportTab db={db} s={s} />{attempts.length > 0 && <ResponsesTab db={db} s={s} />}</div>}
        {tab === 'security' && <SecurityTab db={db} s={s} />}
        {tab === 'communication' && <CommunicationTab db={db} s={s} />}
        {tab === 'counselling' && <CounsellingTab db={db} s={s} />}
        {tab === 'training' && <TrainingTab db={db} s={s} />}
        {tab === 'placement' && <PlacementTab db={db} s={s} />}
        {tab === 'timeline' && <TimelineTab db={db} s={s} />}
      </div>
      {s.sample && <SampleDataNote className="mt-4" />}

      <Dialog open={tagsOpen} onClose={() => setTagsOpen(false)} title="Candidate tags" description={`${s.name} · ${s.id}`} size="xl" footer={<Button variant="dark" onClick={() => setTagsOpen(false)}>Done</Button>}>
        <TagsTab db={db} s={s} />
      </Dialog>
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
  const dot = { done: 'border-ink-900 bg-ink-900 text-white', current: 'border-brand bg-brand text-ink-900', todo: 'border-line bg-white text-ink-400', issue: 'border-danger bg-white text-danger' };
  return (
    <ol className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-7">
      {steps.map((st, i) => (
        <li key={st.label} className="min-w-0">
          <span className="flex items-center gap-2"><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[11px] font-semibold ${dot[st.state]}`}>{i + 1}</span><span className="hidden h-px flex-1 bg-line lg:block" /></span>
          <p className="mt-1.5 text-[13px] font-medium text-ink-900">{st.label}</p>
          <p className="text-[11.5px] leading-snug text-ink-500">{st.hint}</p>
        </li>
      ))}
    </ol>
  );
}
