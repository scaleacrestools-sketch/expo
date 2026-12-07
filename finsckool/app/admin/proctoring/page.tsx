'use client';
import * as React from 'react';
import Link from 'next/link';
import type { Attempt, ProctoringEvent, Severity } from '@/types';
import { Alert, Button, Card, DemoBadge, Drawer, EmptyState, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Section, Select, StatusBadge, Tabs, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { AI_EVENT_TYPES, CandidateCell, SEVERITIES, SEVERITY_LABEL, SEVERITY_RANK, SOURCE_LABEL, SeverityBadge, eventLabel, useNow, worstSeverity } from '@/components/ops/shared';
import { EventTimeline, Rows } from '@/components/admin/ops/event-timeline';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { requestManualReview, setEventSeverity, setProctoringThresholds } from '@/services/mock/actions-ops';
import { fmtDateTime, fmtDuration, relTime, titleCase } from '@/lib/utils';

const TABS = ['active', 'events', 'devices', 'rules'] as const;
const TITLE: Record<typeof TABS[number], [string, string]> = {
  active: ['Active examinations', 'Attempts in progress right now, with their security signals.'],
  events: ['Security events', 'Every logged event. An event is an observation for a reviewer, not a finding of misconduct.'],
  devices: ['Device checks', 'Results of the checks each candidate completed before starting.'],
  rules: ['Detection rules', 'How serious each event type is, and when an attempt is routed to a reviewer.'],
};
const CHECK_LABEL: Record<string, string> = { browser: 'Browser', os: 'Operating system', network: 'Internet', webcam: 'Webcam', microphone: 'Microphone', fullscreen: 'Full screen', secureBrowser: 'Secure browser', identity: 'Identity', rules: 'Rules accepted', consent: 'Proctoring consent' };

export default function ProctoringPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const now = useNow(1000);
  const [openAttempt, setOpenAttempt] = React.useState<string | null>(null);
  const [deviceFor, setDeviceFor] = React.useState<Attempt | null>(null);

  const model = React.useMemo(() => {
    if (!db) return null;
    const students = new Map(db.students.map((s) => [s.id, s]));
    const byAttempt = new Map<string, ProctoringEvent[]>();
    for (const e of db.events) { const l = byAttempt.get(e.attemptId) ?? []; l.push(e); byAttempt.set(e.attemptId, l); }
    const reviewByAttempt = new Map(db.reviews.filter((r) => r.attemptId).map((r) => [r.attemptId, r]));
    const types = [...new Set(db.events.map((e) => e.type))].sort((a, b) => eventLabel(a).localeCompare(eventLabel(b)));
    return { students, byAttempt, reviewByAttempt, types, active: db.attempts.filter((a) => a.status === 'IN_PROGRESS'), pending: db.reviews.filter((r) => r.status === 'PENDING').length, serious: db.events.filter((e) => SEVERITY_RANK[e.severity] >= 3).length };
  }, [db]);

  if (!db || !model) return <PageSkeleton />;
  const p = db.settings.proctoring;
  const flagsOf = (a: Attempt) => (model.byAttempt.get(a.id) ?? []).filter((e) => SEVERITY_RANK[e.severity] >= 2).length;
  const sessionState = (a: Attempt): [string, string] => {
    if (Date.parse(a.deadline) <= now) return ['WARN', 'Time elapsed'];
    const worst = worstSeverity(model.byAttempt.get(a.id) ?? []);
    if (worst && SEVERITY_RANK[worst] >= 3) return ['HIGH', 'Needs attention'];
    if (flagsOf(a) >= p.warnAfter) return ['WARN', 'Warned'];
    return ['ACTIVE', 'In progress'];
  };

  const activeCols: Column<Attempt>[] = [
    { key: 'candidate', header: 'Candidate', locked: true, cell: (a) => <CandidateCell student={model.students.get(a.studentId)} id={a.studentId} />, sort: (a) => model.students.get(a.studentId)?.name ?? '', csv: (a) => `${model.students.get(a.studentId)?.name ?? ''} (${a.studentId})` },
    { key: 'status', header: 'Session status', cell: (a) => { const [s, l] = sessionState(a); return <StatusBadge status={s} label={l} />; }, sort: (a) => sessionState(a)[1], csv: (a) => sessionState(a)[1] },
    { key: 'started', header: 'Started', cell: (a) => <span className="tabular whitespace-nowrap">{fmtDateTime(a.startedAt)}</span>, sort: (a) => Date.parse(a.startedAt), csv: (a) => a.startedAt },
    { key: 'left', header: 'Time remaining', align: 'right', cell: (a) => { const left = Math.round((Date.parse(a.deadline) - now) / 1000); return left > 0 ? <span className="tabular font-medium text-ink-900">{fmtDuration(left)}</span> : <span className="text-ink-400">Awaiting submission</span>; }, sort: (a) => Date.parse(a.deadline), csv: (a) => a.deadline },
    { key: 'answered', header: 'Answered', align: 'right', cell: (a) => a.questions.length ? <span className="tabular">{Object.values(a.answers).filter((x) => x.length).length} / {a.questions.length}</span> : <span className="text-ink-400">Not tracked</span> },
    { key: 'events', header: 'Events', align: 'right', cell: (a) => <span className="tabular">{(model.byAttempt.get(a.id) ?? []).length}</span>, sort: (a) => (model.byAttempt.get(a.id) ?? []).length },
    { key: 'flags', header: 'Flags', align: 'right', cell: (a) => { const n = flagsOf(a); return <span className={n ? 'tabular font-medium text-ink-900' : 'tabular text-ink-400'}>{n}</span>; }, sort: flagsOf },
    { key: 'worst', header: 'Highest severity', cell: (a) => { const w = worstSeverity(model.byAttempt.get(a.id) ?? []); return w ? <SeverityBadge severity={w} /> : <span className="text-ink-400">None</span>; }, sort: (a) => { const w = worstSeverity(model.byAttempt.get(a.id) ?? []); return w ? SEVERITY_RANK[w] : -1; } },
    { key: 'saved', header: 'Last saved', cell: (a) => <span className="whitespace-nowrap text-ink-500">{a.lastSavedAt ? relTime(a.lastSavedAt, now) : 'Not yet'}</span>, sort: (a) => (a.lastSavedAt ? Date.parse(a.lastSavedAt) : 0) },
  ];

  const sendForReview = (attemptId: string) => {
    const out = requestManualReview(attemptId, actor);
    toast(out.ok ? { tone: 'success', title: 'Sent for manual review', description: 'The report is held until a reviewer decides.' } : { tone: 'error', title: 'Could not open a review', description: out.reason });
  };
  const eventCols: Column<ProctoringEvent>[] = [
    { key: 'at', header: 'Time', locked: true, cell: (e) => <span className="tabular whitespace-nowrap">{fmtDateTime(e.at)}</span>, sort: (e) => Date.parse(e.at), csv: (e) => e.at },
    { key: 'candidate', header: 'Candidate', cell: (e) => <CandidateCell student={model.students.get(e.studentId)} id={e.studentId} />, sort: (e) => model.students.get(e.studentId)?.name ?? '', csv: (e) => `${model.students.get(e.studentId)?.name ?? ''} (${e.studentId})` },
    { key: 'type', header: 'Event', cell: (e) => <span className="font-medium text-ink-900">{eventLabel(e.type)}</span>, sort: (e) => eventLabel(e.type), csv: (e) => eventLabel(e.type) },
    { key: 'severity', header: 'Severity', cell: (e) => <SeverityBadge severity={e.severity} />, sort: (e) => SEVERITY_RANK[e.severity], csv: (e) => e.severity },
    { key: 'source', header: 'Detected by', cell: (e) => <span className="whitespace-nowrap text-ink-700">{SOURCE_LABEL[e.source]}</span>, sort: (e) => e.source, csv: (e) => SOURCE_LABEL[e.source] },
    { key: 'detail', header: 'Detail', defaultHidden: true, cell: (e) => <span className="block max-w-[280px] text-ink-500">{e.detail ?? ''}</span>, csv: (e) => e.detail ?? '' },
    { key: 'review', header: 'Review', cell: (e) => {
      const r = model.reviewByAttempt.get(e.attemptId); const a = db.attempts.find((x) => x.id === e.attemptId);
      if (r) return <Link href={`/admin/security-reviews?review=${r.id}`} className="link whitespace-nowrap" onClick={(ev) => ev.stopPropagation()}>{r.status === 'PENDING' ? 'In review queue' : titleCase(r.status)}</Link>;
      if (a?.status === 'SUBMITTED' && e.severity !== 'INFO') return <Button size="sm" variant="outline" onClick={(ev) => { ev.stopPropagation(); sendForReview(e.attemptId); }}>Request review</Button>;
      return <span className="text-ink-400">{a?.status === 'IN_PROGRESS' ? 'Attempt in progress' : 'Not needed'}</span>;
    }, csv: (e) => model.reviewByAttempt.get(e.attemptId)?.status ?? '' },
  ];

  const attemptsWithCheck = db.attempts.filter((a) => a.deviceCheck);
  const tally = (a: Attempt) => { const v = Object.values(a.deviceCheck ?? {}); return { pass: v.filter((x) => x === 'pass').length, warn: v.filter((x) => x === 'warn').length, fail: v.filter((x) => x === 'fail').length, total: v.length }; };
  const deviceCols: Column<Attempt>[] = [
    { key: 'candidate', header: 'Candidate', locked: true, cell: (a) => <CandidateCell student={model.students.get(a.studentId)} id={a.studentId} />, sort: (a) => model.students.get(a.studentId)?.name ?? '' },
    { key: 'at', header: 'Verified at', cell: (a) => <span className="tabular whitespace-nowrap">{fmtDateTime(a.startedAt)}</span>, sort: (a) => Date.parse(a.startedAt), csv: (a) => a.startedAt },
    { key: 'pass', header: 'Passed', align: 'right', cell: (a) => { const t = tally(a); return <span className="tabular">{t.pass} / {t.total}</span>; }, sort: (a) => tally(a).pass },
    { key: 'warn', header: 'Warnings', align: 'right', cell: (a) => <span className="tabular">{tally(a).warn}</span>, sort: (a) => tally(a).warn },
    { key: 'fail', header: 'Failed', align: 'right', cell: (a) => <span className="tabular">{tally(a).fail}</span>, sort: (a) => tally(a).fail },
    { key: 'result', header: 'Result', cell: (a) => { const t = tally(a); return <StatusBadge status={t.fail ? 'FAIL' : t.warn ? 'WARN' : 'PASS'} label={t.fail ? 'Failed checks' : t.warn ? 'Passed with warnings' : 'All checks passed'} />; }, sort: (a) => { const t = tally(a); return t.fail ? 2 : t.warn ? 1 : 0; } },
    { key: 'attempt', header: 'Attempt', cell: (a) => <StatusBadge status={a.status} /> },
  ];

  const opened = db.attempts.find((a) => a.id === openAttempt);
  const openedEvents = opened ? [...(model.byAttempt.get(opened.id) ?? [])].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)) : [];
  const openedStudent = opened ? model.students.get(opened.studentId) : undefined;

  return (
    <div>
      <PageHeader title={TITLE[tab][0]} description={TITLE[tab][1]}
        actions={<><DemoBadge label="Demo · not a live feed" /><Link href="/admin/security-reviews" className={buttonClass('outline', 'sm')}>Review queue{model.pending ? ` (${model.pending})` : ''}</Link></>} />

      <MetricStrip className="mb-4" items={[
        { label: 'In progress', value: model.active.length },
        { label: 'Awaiting human review', value: model.pending, hint: 'Reports on hold' },
        { label: 'Events logged', value: db.events.length },
        { label: 'High or critical events', value: model.serious, hint: 'Always routed to a reviewer' },
      ]} />

      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as typeof TABS[number])} tabs={[
        { value: 'active', label: 'Active examinations', count: model.active.length }, { value: 'events', label: 'Security events', count: db.events.length },
        { value: 'devices', label: 'Device checks', count: attemptsWithCheck.length }, { value: 'rules', label: 'Detection rules' },
      ]} />

      {tab === 'active' && (
        <Card data-testid="active-exams">
          <DataTable rows={model.active} columns={activeCols} rowKey={(a) => a.id} exportName="active-examinations" onRowClick={(a) => setOpenAttempt(a.id)} initialSort={{ key: 'started', dir: 'desc' }} storageKey="fsk_tbl_active_exams"
            search={(a) => `${model.students.get(a.studentId)?.name ?? ''} ${a.studentId}`} searchPlaceholder="Search candidate or ID"
            filters={[{ key: 'status', label: 'Session status', options: ['In progress', 'Warned', 'Needs attention', 'Time elapsed'].map((l) => ({ value: l, label: l })), get: (a) => sessionState(a)[1] }]}
            emptyTitle="No examinations in progress" emptyDescription="Candidates who start their assessment appear here until they submit." />
        </Card>
      )}

      {tab === 'events' && (
        <Card data-testid="security-events">
          <DataTable rows={db.events} columns={eventCols} rowKey={(e) => e.id} exportName="security-events" initialSort={{ key: 'at', dir: 'desc' }} storageKey="fsk_tbl_security_events"
            onRowClick={(e) => setOpenAttempt(e.attemptId)} dateOf={(e) => e.at} dateLabel="Logged"
            search={(e) => `${model.students.get(e.studentId)?.name ?? ''} ${e.studentId} ${eventLabel(e.type)} ${e.detail ?? ''}`} searchPlaceholder="Search candidate, ID or event"
            filters={[
              { key: 'type', label: 'Event', options: model.types.map((t) => ({ value: t, label: eventLabel(t) })), get: (e) => e.type },
              { key: 'severity', label: 'Severity', options: SEVERITIES.map((s) => ({ value: s, label: SEVERITY_LABEL[s] })), get: (e) => e.severity },
              { key: 'source', label: 'Detected by', options: Object.entries(SOURCE_LABEL).map(([value, label]) => ({ value, label })), get: (e) => e.source },
            ]}
            emptyTitle="No security events" emptyDescription="Nothing matches the current search or filters." />
        </Card>
      )}

      {tab === 'devices' && (
        <Card>
          <DataTable rows={attemptsWithCheck} columns={deviceCols} rowKey={(a) => a.id} exportName="device-verification" onRowClick={setDeviceFor} initialSort={{ key: 'at', dir: 'desc' }}
            search={(a) => `${model.students.get(a.studentId)?.name ?? ''} ${a.studentId}`} searchPlaceholder="Search candidate or ID"
            filters={[{ key: 'result', label: 'Result', options: [{ value: 'pass', label: 'All checks passed' }, { value: 'warn', label: 'Passed with warnings' }, { value: 'fail', label: 'Failed checks' }], get: (a) => { const t = tally(a); return t.fail ? 'fail' : t.warn ? 'warn' : 'pass'; } }]}
            emptyTitle="No device checks recorded" emptyDescription="Results appear once candidates start their assessment." />
        </Card>
      )}

      {tab === 'rules' && (
        <div className="grid items-start gap-4 lg:grid-cols-[1fr_340px]">
          <Section title="Severity by event type" description="Changes apply to events logged from now on." flush>
            <table className="w-full">
              <thead><tr><th className="th">Event type</th><th className="th">Detected by</th><th className="th w-48">Severity</th></tr></thead>
              <tbody className="divide-y divide-line">
                {Object.entries(p.severity).map(([type, sev]) => (
                  <tr key={type}>
                    <td className="td font-medium text-ink-900">{eventLabel(type)}</td>
                    <td className="td text-ink-500">{AI_EVENT_TYPES.has(type) ? 'Camera or audio model (not connected)' : type === 'SUSPICIOUS_TIMING' ? 'Server rule' : 'Browser'}</td>
                    <td className="td"><Select aria-label={`Severity for ${eventLabel(type)}`} className="field-sm w-40" value={sev} onChange={(e) => { setEventSeverity(type, e.target.value as Severity, actor); toast({ tone: 'success', title: 'Severity updated', description: `${eventLabel(type)} is now ${SEVERITY_LABEL[e.target.value as Severity].toLowerCase()}.` }); }}>{SEVERITIES.map((s) => <option key={s} value={s}>{SEVERITY_LABEL[s]}</option>)}</Select></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
          <div className="space-y-4">
            <Section title="Response thresholds" description="Counted per attempt, medium severity and above.">
              <div className="space-y-3 text-[13px]">
                <label className="flex items-center justify-between gap-3 text-ink-700">Show the candidate a warning after
                  <Select aria-label="Warn after" className="field-sm w-20" value={p.warnAfter} onChange={(e) => setProctoringThresholds({ warnAfter: Number(e.target.value) }, actor)}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}</Select></label>
                <label className="flex items-center justify-between gap-3 text-ink-700">Send for human review after
                  <Select aria-label="Flag after" className="field-sm w-20" value={p.flagAfter} onChange={(e) => setProctoringThresholds({ flagAfter: Number(e.target.value) }, actor)}>{[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</Select></label>
              </div>
              <div className="mt-3 border-t border-line pt-1">
                <Rows items={[['Evidence retention', `${p.retentionDays} days`], ['Webcam required', p.requireWebcam ? 'Yes' : 'No'], ['Microphone required', p.requireMic ? 'Yes' : 'No'], ['Full screen required', p.requireFullscreen ? 'Yes' : 'No']]} />
              </div>
            </Section>
            <Alert tone="warning" title="What browser monitoring can and cannot do">
              It detects tab switches, focus loss, leaving full screen, copy and paste, reloads, a second session and loss of the camera or microphone stream. It cannot reliably block or detect screenshots, screen recording, virtual machines or screen sharing. That needs a native secure browser such as Safe Exam Browser, which is not connected. Camera and audio analysis is not running; rows marked AI signal (sample) are illustrative.
            </Alert>
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <SampleDataNote />
        <p className="text-[12px] text-ink-400">Signals never change a score or fail a candidate. Only a reviewer decides.</p>
      </div>

      <Drawer open={!!opened} onClose={() => setOpenAttempt(null)} width="lg" title={openedStudent?.name ?? opened?.studentId ?? 'Attempt'} description={opened ? `${opened.studentId} · attempt started ${fmtDateTime(opened.startedAt)}` : undefined}
        footer={opened && <>
          <Link href={`/admin/candidates/${opened.studentId}`} className={buttonClass('outline', 'md')}>Candidate profile</Link>
          {model.reviewByAttempt.get(opened.id) ? <Link href={`/admin/security-reviews?review=${model.reviewByAttempt.get(opened.id)!.id}`} className={buttonClass('dark', 'md')}>Open review</Link>
            : <Button variant="dark" disabled={opened.status !== 'SUBMITTED'} title={opened.status !== 'SUBMITTED' ? 'Available once the attempt is submitted' : undefined} onClick={() => sendForReview(opened.id)}>Send for review</Button>}
        </>}>
        {opened && (
          <div className="space-y-4">
            <Rows items={[
              ['Attempt status', <StatusBadge key="s" status={opened.status} />],
              ['Deadline', fmtDateTime(opened.deadline)],
              ['Answered', opened.questions.length ? `${Object.values(opened.answers).filter((x) => x.length).length} of ${opened.questions.length}` : 'Not tracked (sample attempt)'],
              ['Events', `${openedEvents.length} logged, ${openedEvents.filter((e) => SEVERITY_RANK[e.severity] >= 2).length} medium or above`],
              ['Live camera view', <span key="c" className="font-normal text-ink-500">Not available in demo</span>],
            ]} />
            <div className="panel overflow-hidden">
              <div className="panel-head"><h3 className="panel-title">Event timeline</h3></div>
              <EventTimeline events={openedEvents} attempt={opened} emptyTitle="No events logged" emptyDescription="Nothing has been detected on this attempt." />
            </div>
          </div>
        )}
      </Drawer>

      <Drawer open={!!deviceFor} onClose={() => setDeviceFor(null)} title="Device check" description={deviceFor ? `${model.students.get(deviceFor.studentId)?.name ?? deviceFor.studentId} · ${fmtDateTime(deviceFor.startedAt)}` : undefined}>
        {deviceFor && <Rows items={Object.entries(deviceFor.deviceCheck ?? {}).map(([k, v]) => [CHECK_LABEL[k] ?? titleCase(k), <StatusBadge key={k} status={v.toUpperCase()} label={{ pass: 'Passed', warn: 'Warning', fail: 'Failed', skipped: 'Skipped' }[v]} />])} />}
        {deviceFor && !deviceFor.deviceCheck && <EmptyState title="No device check recorded" />}
      </Drawer>
    </div>
  );
}
