'use client';
import * as React from 'react';
import Link from 'next/link';
import { Activity, AlertTriangle, Camera, CheckCircle2, ClipboardCheck, Eye, MonitorCheck, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Attempt, ProctoringEvent, Severity } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, DemoBadge, Dialog, EmptyState, PageHeader, PageSkeleton, SampleDataNote, Select, StatCard, StatusBadge, Tabs, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { AI_EVENT_TYPES, CandidateCell, SEVERITIES, SEVERITY_LABEL, SEVERITY_RANK, SOURCE_LABEL, SeverityBadge, eventLabel, useNow, worstSeverity } from '@/components/ops/shared';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { requestManualReview, setEventSeverity, setProctoringThresholds } from '@/services/mock/actions-ops';
import { fmtDateTime, fmtDuration, relTime, titleCase } from '@/lib/utils';

const TABS = ['overview', 'active', 'violations', 'devices'] as const;
const SEV_COLOR: Record<Severity, string> = { INFO: '#CBD5E1', LOW: '#94A3B8', MEDIUM: '#F59E0B', HIGH: '#DC2626', CRITICAL: '#7F1D1D' };
const CHECK_LABEL: Record<string, string> = { browser: 'Browser', os: 'Operating system', network: 'Internet', webcam: 'Webcam', microphone: 'Microphone', fullscreen: 'Full screen', secureBrowser: 'Secure browser', identity: 'Identity', rules: 'Rules accepted', consent: 'Proctoring consent' };

export default function ProctoringPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const now = useNow(1000);
  const [deviceFor, setDeviceFor] = React.useState<Attempt | null>(null);

  const model = React.useMemo(() => {
    if (!db) return null;
    const students = new Map(db.students.map((s) => [s.id, s]));
    const byAttempt = new Map<string, ProctoringEvent[]>();
    for (const e of db.events) { const l = byAttempt.get(e.attemptId) ?? []; l.push(e); byAttempt.set(e.attemptId, l); }
    const reviewByAttempt = new Map(db.reviews.filter((r) => r.attemptId).map((r) => [r.attemptId, r]));
    const typeCounts = new Map<string, number>();
    const sevCounts: Record<Severity, number> = { INFO: 0, LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    for (const e of db.events) { typeCounts.set(e.type, (typeCounts.get(e.type) ?? 0) + 1); sevCounts[e.severity]++; }
    const submitted = db.attempts.filter((a) => a.status !== 'IN_PROGRESS');
    const reviewed = submitted.filter((a) => reviewByAttempt.has(a.id)).length;
    return {
      students, byAttempt, reviewByAttempt, sevCounts,
      byType: [...typeCounts.entries()].map(([type, count]) => ({ type, label: eventLabel(type), count })).sort((a, b) => b.count - a.count),
      bySeverity: SEVERITIES.map((s) => ({ severity: s, label: SEVERITY_LABEL[s], count: sevCounts[s] })),
      active: db.attempts.filter((a) => a.status === 'IN_PROGRESS'),
      submitted, reviewed,
      pending: db.reviews.filter((r) => r.status === 'PENDING').length,
      split: [{ name: 'No review needed', value: submitted.length - reviewed, fill: '#2D2D2E' }, { name: 'Sent for human review', value: reviewed, fill: '#FBBD0D' }],
    };
  }, [db]);

  if (!db || !model) return <PageSkeleton />;
  const p = db.settings.proctoring;

  const eventCols: Column<ProctoringEvent>[] = [
    { key: 'at', header: 'Time', cell: (e) => <span className="tabular whitespace-nowrap text-[13px]">{fmtDateTime(e.at)}</span>, sort: (e) => Date.parse(e.at), csv: (e) => e.at },
    { key: 'candidate', header: 'Candidate', cell: (e) => <CandidateCell student={model.students.get(e.studentId)} id={e.studentId} />, sort: (e) => model.students.get(e.studentId)?.name ?? '', csv: (e) => `${model.students.get(e.studentId)?.name ?? ''} (${e.studentId})` },
    { key: 'type', header: 'Event', cell: (e) => <span className="font-medium text-ink-900">{eventLabel(e.type)}</span>, sort: (e) => eventLabel(e.type) },
    { key: 'severity', header: 'Severity', cell: (e) => <SeverityBadge severity={e.severity} />, sort: (e) => SEVERITY_RANK[e.severity], csv: (e) => e.severity },
    { key: 'detail', header: 'Detail', cell: (e) => <span className="block max-w-[240px] text-[13px] text-ink-500">{e.detail ?? ''}</span>, csv: (e) => e.detail ?? '' },
    { key: 'source', header: 'Source', cell: (e) => <Badge tone={e.source === 'AI_SAMPLE' ? 'purple' : e.source === 'SYSTEM' ? 'indigo' : 'slate'}>{SOURCE_LABEL[e.source]}</Badge>, sort: (e) => e.source },
    { key: 'review', header: 'Review', cell: (e) => {
      const r = model.reviewByAttempt.get(e.attemptId); const a = db.attempts.find((x) => x.id === e.attemptId);
      if (r) return <Link href={`/admin/security-reviews?review=${r.id}`} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-900 underline-offset-2 hover:underline"><StatusBadge status={r.status} /></Link>;
      if (a?.status === 'SUBMITTED' && e.severity !== 'INFO') return <Button size="sm" variant="outline" onClick={() => { const out = requestManualReview(e.attemptId, actor); toast(out.ok ? { tone: 'success', title: 'Sent for manual review', description: 'The report is held until a reviewer decides.' } : { tone: 'error', title: 'Could not open a review', description: out.reason }); }}>Request review</Button>;
      return <span className="text-[12.5px] text-ink-400">{a?.status === 'IN_PROGRESS' ? 'Attempt in progress' : 'Not needed'}</span>;
    }, csv: (e) => model.reviewByAttempt.get(e.attemptId)?.status ?? '' },
  ];

  const attemptsWithCheck = db.attempts.filter((a) => a.deviceCheck);
  const tally = (a: Attempt) => { const v = Object.values(a.deviceCheck ?? {}); return { pass: v.filter((x) => x === 'pass').length, warn: v.filter((x) => x === 'warn').length, fail: v.filter((x) => x === 'fail').length, skipped: v.filter((x) => x === 'skipped').length, total: v.length }; };
  const deviceCols: Column<Attempt>[] = [
    { key: 'candidate', header: 'Candidate', cell: (a) => <CandidateCell student={model.students.get(a.studentId)} id={a.studentId} />, sort: (a) => model.students.get(a.studentId)?.name ?? '' },
    { key: 'at', header: 'Verified at', cell: (a) => <span className="tabular whitespace-nowrap text-[13px]">{fmtDateTime(a.startedAt)}</span>, sort: (a) => Date.parse(a.startedAt), csv: (a) => a.startedAt },
    { key: 'pass', header: 'Passed', align: 'right', cell: (a) => { const t = tally(a); return <span className="tabular">{t.pass} of {t.total}</span>; }, sort: (a) => tally(a).pass },
    { key: 'warn', header: 'Warnings', align: 'right', cell: (a) => <span className="tabular">{tally(a).warn}</span>, sort: (a) => tally(a).warn },
    { key: 'fail', header: 'Failed', align: 'right', cell: (a) => <span className="tabular">{tally(a).fail}</span>, sort: (a) => tally(a).fail },
    { key: 'result', header: 'Result', cell: (a) => { const t = tally(a); return <StatusBadge status={t.fail ? 'FAIL' : t.warn ? 'WARN' : 'PASS'} label={t.fail ? 'Failed checks' : t.warn ? 'Passed with warnings' : 'All checks passed'} />; }, sort: (a) => { const t = tally(a); return t.fail ? 2 : t.warn ? 1 : 0; } },
    { key: 'attempt', header: 'Attempt', cell: (a) => <StatusBadge status={a.status} /> },
  ];

  return (
    <div>
      <PageHeader eyebrow="Security" title="Proctoring and security" description="Security events are signals for a human reviewer. They never change a score or fail a candidate by themselves."
        actions={<><DemoBadge label="Demo mode · preview monitoring" /><Link href="/admin/security-reviews" className={buttonClass('dark', 'sm')}><ClipboardCheck className="h-4 w-4" />Review queue{model.pending ? ` (${model.pending})` : ''}</Link></>} />

      <Alert tone="warning" title="What this preview can and cannot enforce" className="mb-5">
        Browser JavaScript can detect tab switches, loss of window focus, leaving full screen, copy and paste attempts, page reloads, a second open session and loss of the webcam or microphone stream. It cannot reliably block or detect operating-system screenshots, screen recording, virtual machines or external screen-sharing tools. That level of control needs a native secure browser such as Safe Exam Browser, which is not connected here. Camera and audio analysis is not running in this preview; rows marked “AI signal (sample)” are illustrative sample data.
      </Alert>

      <Tabs className="mb-5" value={tab} onChange={(v) => setTab(v as typeof TABS[number])} tabs={[
        { value: 'overview', label: 'Overview' }, { value: 'active', label: 'Active assessments', count: model.active.length },
        { value: 'violations', label: 'Violation reports', count: db.events.length }, { value: 'devices', label: 'Device verification', count: attemptsWithCheck.length },
      ]} />

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatCard label="Attempts monitored" value={db.attempts.length} icon={Eye} hint={`${model.active.length} in progress`} />
            <StatCard label="Submitted, no review needed" value={model.submitted.length - model.reviewed} icon={ShieldCheck} tone="green" />
            <StatCard label="Awaiting human review" value={model.pending} icon={ClipboardCheck} tone="brand" hint="Reports held until decided" />
            <StatCard label="Security events logged" value={db.events.length} icon={Activity} tone="blue" />
            <StatCard label="High or critical events" value={model.sevCounts.HIGH + model.sevCounts.CRITICAL} icon={ShieldAlert} tone="red" hint="Always routed to a reviewer" />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader title="Events by type" description="All logged events across attempts" />
              <CardBody>
                {model.byType.length ? (
                  <div style={{ height: Math.max(220, model.byType.length * 30) }} role="img" aria-label="Bar chart of security events by type">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={model.byType} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
                        <CartesianGrid horizontal={false} stroke="#E5E7EB" />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="label" width={170} tick={{ fontSize: 12, fill: '#2D2D2E' }} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{ fill: '#F7F8FA' }} contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12 }} />
                        <Bar dataKey="count" name="Events" radius={[0, 4, 4, 0]} barSize={14} isAnimationActive={false}>
                          {model.byType.map((d) => <Cell key={d.type} fill={AI_EVENT_TYPES.has(d.type) ? '#9CA3AF' : '#2D2D2E'} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : <EmptyState title="No security events yet" description="Events appear here as candidates take the assessment." />}
                <p className="mt-2 text-[12px] text-ink-400">Dark bars are browser or server detections. Grey bars are camera or audio signals that exist only as sample data in this preview.</p>
              </CardBody>
            </Card>
            <div className="space-y-5">
              <Card>
                <CardHeader title="Events by severity" />
                <CardBody>
                  <div className="h-[170px]" role="img" aria-label="Bar chart of security events by severity">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={model.bySeverity} margin={{ left: -20, right: 4, top: 4, bottom: 0 }}>
                        <CartesianGrid vertical={false} stroke="#E5E7EB" />
                        <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: '#6B7280' }} axisLine={false} tickLine={false} interval={0} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{ fill: '#F7F8FA' }} contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12 }} />
                        <Bar dataKey="count" name="Events" radius={[4, 4, 0, 0]} barSize={26} isAnimationActive={false}>{model.bySeverity.map((d) => <Cell key={d.severity} fill={SEV_COLOR[d.severity]} />)}</Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Submitted attempts" description="Routed to a reviewer versus released directly" />
                <CardBody className="flex items-center gap-4">
                  <div className="h-[120px] w-[120px] shrink-0" role="img" aria-label="Share of submitted attempts sent for human review">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart><Pie data={model.split} dataKey="value" nameKey="name" innerRadius={36} outerRadius={56} strokeWidth={2} stroke="#fff" isAnimationActive={false} /><Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12 }} /></PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="space-y-2 text-[13px]">
                    {model.split.map((s) => <li key={s.name} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.fill }} aria-hidden /><span className="text-ink-700">{s.name}</span><span className="tabular font-semibold text-ink-900">{s.value}</span></li>)}
                  </ul>
                </CardBody>
              </Card>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader title="Severity and response rules" description="Set how serious each event type is. Changes apply to events logged from now on." />
              <div className="scroll-thin max-h-[420px] overflow-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-surface"><tr><th className="th pl-5">Event type</th><th className="th">Detected by</th><th className="th pr-5">Severity</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {Object.entries(p.severity).map(([type, sev]) => (
                      <tr key={type}>
                        <td className="td pl-5 font-medium text-ink-900">{eventLabel(type)}</td>
                        <td className="td">{AI_EVENT_TYPES.has(type) ? <Badge tone="purple">Camera or audio model (not connected)</Badge> : type === 'SUSPICIOUS_TIMING' ? <Badge tone="indigo">Server rule</Badge> : <Badge tone="slate">Browser</Badge>}</td>
                        <td className="td pr-5"><Select aria-label={`Severity for ${eventLabel(type)}`} className="h-8 w-40 py-0 text-[13px]" value={sev} onChange={(e) => { setEventSeverity(type, e.target.value as Severity, actor); toast({ tone: 'success', title: 'Severity updated', description: `${eventLabel(type)} is now ${SEVERITY_LABEL[e.target.value as Severity].toLowerCase()}.` }); }}>{SEVERITIES.map((s) => <option key={s} value={s}>{SEVERITY_LABEL[s]}</option>)}</Select></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card>
              <CardHeader title="Response thresholds" description="Counted per attempt, medium severity and above" />
              <CardBody className="space-y-4">
                <div>
                  <label htmlFor="warnAfter" className="text-[13px] font-medium text-ink-900">Show a warning after</label>
                  <div className="mt-1.5 flex items-center gap-2"><Select id="warnAfter" className="h-9 w-24" value={p.warnAfter} onChange={(e) => setProctoringThresholds({ warnAfter: Number(e.target.value) }, actor)}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}</Select><span className="text-[13px] text-ink-500">event(s)</span></div>
                </div>
                <div>
                  <label htmlFor="flagAfter" className="text-[13px] font-medium text-ink-900">Send for human review after</label>
                  <div className="mt-1.5 flex items-center gap-2"><Select id="flagAfter" className="h-9 w-24" value={p.flagAfter} onChange={(e) => setProctoringThresholds({ flagAfter: Number(e.target.value) }, actor)}>{[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</Select><span className="text-[13px] text-ink-500">events</span></div>
                </div>
                <ul className="space-y-2 border-t border-line pt-4 text-[13px] leading-relaxed text-ink-700">
                  <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />First minor event: the candidate sees a warning and the event is logged.</li>
                  <li className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />Repeated events, or any high severity event: the attempt goes to a reviewer and the report is held.</li>
                  <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" />Only a reviewer can approve, allow a reassessment or invalidate, with written notes. Candidates can appeal.</li>
                </ul>
                <p className="text-[12px] text-ink-400">Evidence retention: {p.retentionDays} days. Webcam required: {p.requireWebcam ? 'yes' : 'no'}. Microphone required: {p.requireMic ? 'yes' : 'no'}. Full screen required: {p.requireFullscreen ? 'yes' : 'no'}.</p>
              </CardBody>
            </Card>
          </div>
          <SampleDataNote />
        </div>
      )}

      {tab === 'active' && (
        <Card>
          <CardHeader title="Active assessments" description="Attempts currently in progress. In production this list updates over a live connection; in this preview it reads the demo data store." action={<DemoBadge label="Not a live feed" />} />
          {model.active.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead className="bg-surface"><tr><th className="th pl-5">Candidate</th><th className="th">Started</th><th className="th">Time remaining</th><th className="th">Answered</th><th className="th">Events</th><th className="th">Highest severity</th><th className="th pr-5">Last saved</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {model.active.map((a) => {
                    const ev = model.byAttempt.get(a.id) ?? []; const left = Math.round((Date.parse(a.deadline) - now) / 1000); const worst = worstSeverity(ev);
                    const answered = Object.values(a.answers).filter((x) => x.length).length;
                    return (
                      <tr key={a.id}>
                        <td className="td pl-5"><CandidateCell student={model.students.get(a.studentId)} id={a.studentId} /></td>
                        <td className="td tabular whitespace-nowrap text-[13px]">{fmtDateTime(a.startedAt)}</td>
                        <td className="td">{left > 0 ? <span className="tabular font-semibold text-ink-900">{fmtDuration(left)}</span> : <Badge tone="amber" dot>Time elapsed, awaiting submission</Badge>}</td>
                        <td className="td tabular">{a.questions.length ? `${answered} of ${a.questions.length}` : <span className="text-ink-400">Not tracked (sample)</span>}</td>
                        <td className="td tabular">{ev.length}</td>
                        <td className="td">{worst ? <SeverityBadge severity={worst} /> : <span className="text-[13px] text-ink-400">None</span>}</td>
                        <td className="td pr-5 text-[13px] text-ink-500">{relTime(a.lastSavedAt, now)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon={Activity} title="No assessments in progress" description="Candidates who start their assessment appear here until they submit." />}
          <div className="border-t border-line px-5 py-3"><SampleDataNote /></div>
        </Card>
      )}

      {tab === 'violations' && (
        <Card>
          <CardHeader title="Violation reports" description="Every logged security event. An event is an observation, not a finding of misconduct." />
          <DataTable rows={[...db.events].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))} columns={eventCols} rowKey={(e) => e.id} pageSize={10} exportName="security-events" initialSort={{ key: 'at', dir: 'desc' }}
            search={(e) => `${model.students.get(e.studentId)?.name ?? ''} ${e.studentId} ${eventLabel(e.type)} ${e.detail ?? ''}`} searchPlaceholder="Search candidate, ID or event"
            filters={[
              { key: 'type', label: 'Event', options: model.byType.map((t) => ({ value: t.type, label: t.label })), get: (e) => e.type },
              { key: 'severity', label: 'Severity', options: SEVERITIES.map((s) => ({ value: s, label: SEVERITY_LABEL[s] })), get: (e) => e.severity },
              { key: 'source', label: 'Source', options: Object.entries(SOURCE_LABEL).map(([value, label]) => ({ value, label })), get: (e) => e.source },
            ]}
            emptyTitle="No security events" emptyDescription="Nothing matches the current search or filters." />
          <div className="border-t border-line px-5 py-3"><SampleDataNote /></div>
        </Card>
      )}

      {tab === 'devices' && (
        <Card>
          <CardHeader title="Device verification" description="Results of the pre-assessment checks each candidate completed before starting." />
          <DataTable rows={attemptsWithCheck} columns={deviceCols} rowKey={(a) => a.id} pageSize={10} exportName="device-verification" onRowClick={setDeviceFor} initialSort={{ key: 'at', dir: 'desc' }}
            search={(a) => `${model.students.get(a.studentId)?.name ?? ''} ${a.studentId}`} searchPlaceholder="Search candidate or ID"
            filters={[{ key: 'result', label: 'Result', options: [{ value: 'pass', label: 'All checks passed' }, { value: 'warn', label: 'Passed with warnings' }, { value: 'fail', label: 'Failed checks' }], get: (a) => { const t = tally(a); return t.fail ? 'fail' : t.warn ? 'warn' : 'pass'; } }]}
            emptyTitle="No device checks recorded" emptyDescription="Device verification results appear once candidates start their assessment." />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
            <SampleDataNote />
            <p className="flex items-center gap-1.5 text-xs text-ink-400"><MonitorCheck className="h-3.5 w-3.5" />Secure browser verification is not part of this preview.</p>
          </div>
        </Card>
      )}

      <Dialog open={!!deviceFor} onClose={() => setDeviceFor(null)} title="Device verification detail" description={deviceFor ? `${model.students.get(deviceFor.studentId)?.name ?? deviceFor.studentId} · ${fmtDateTime(deviceFor.startedAt)}` : undefined}
        footer={<Button variant="outline" onClick={() => setDeviceFor(null)}>Close</Button>}>
        {deviceFor && (
          <ul className="divide-y divide-line">
            {Object.entries(deviceFor.deviceCheck ?? {}).map(([k, v]) => (
              <li key={k} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex items-center gap-2 text-sm text-ink-900"><Camera className="h-4 w-4 text-ink-300" aria-hidden />{CHECK_LABEL[k] ?? titleCase(k)}</span>
                <StatusBadge status={v.toUpperCase()} label={{ pass: 'Passed', warn: 'Warning', fail: 'Failed', skipped: 'Skipped' }[v]} />
              </li>
            ))}
          </ul>
        )}
      </Dialog>
    </div>
  );
}
