'use client';
import * as React from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import type { AccessLog } from '@/types';
import type { EnvStatus } from './env';
import { Alert, Button, Input, MetricStrip, PageHeader, PageSkeleton, Switch, Tabs, Textarea, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Dot, SettingRow, SettingsGroup, SimpleTable, useGuarded } from './shared';
import { modeOf } from './integrations-view';
import { api, useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { savePrivacySettings, saveSecuritySettings } from '@/services/mock/actions-org';
import { fmtDateTime, titleCase } from '@/lib/utils';

const TABS = ['overview', 'retention', 'access', 'config', 'health'] as const;
const TITLE: Record<(typeof TABS)[number], [string, string]> = {
  overview: ['Security overview', 'Controls in force, what is simulated in this build, and what a browser-based platform cannot enforce.'],
  retention: ['Data retention', 'How long sensitive records are kept before deletion.'],
  access: ['Access logs', 'Sign-ins, sign-outs, failed attempts, revoked sessions and refused actions.'],
  config: ['Security configuration', 'Sign-in and session rules for staff.'],
  health: ['System health', 'Server reachability and configuration state.'],
};
const EVENT_TONE: Record<AccessLog['event'], 'green' | 'grey' | 'red' | 'amber'> = { LOGIN: 'green', LOGOUT: 'grey', FAILED_LOGIN: 'red', SESSION_REVOKED: 'amber', PERMISSION_DENIED: 'red' };
const num = (s: string, min: number, max: number) => { const n = Math.round(Number(s)); return Number.isFinite(n) && n >= min && n <= max ? n : null; };

export function SecurityView({ env }: { env: EnvStatus }) {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const { run, busy } = useGuarded();
  const [tab, setTab] = useTab(TABS);
  const [ret, setRet] = React.useState<{ evidence: string; report: string; proctoring: string } | null>(null);
  const [sec, setSec] = React.useState<{ mfa: boolean; hours: string; fails: string; ips: string } | null>(null);
  const [ping, setPing] = React.useState<{ state: 'idle' | 'checking' | 'ok' | 'down'; ms?: number; at?: string }>({ state: 'idle' });
  const check = React.useCallback(async () => {
    setPing({ state: 'checking' }); const t = performance.now();
    const r = await api('/api/health');
    setPing({ state: r.ok ? 'ok' : 'down', ms: Math.round(performance.now() - t), at: new Date().toISOString() });
  }, []);
  React.useEffect(() => { if (tab === 'health') check(); }, [tab, check]);
  if (!db) return <PageSkeleton />;

  const s = db.settings; const week = Date.now() - 7 * 864e5;
  const active = db.staff.filter((u) => u.active && u.role !== 'EMPLOYER' && u.role !== 'STUDENT');
  const recent = db.accessLogs.filter((a) => new Date(a.at).getTime() >= week);
  const r = ret ?? { evidence: String(s.privacy.evidenceRetentionDays), report: String(s.privacy.reportRetentionDays), proctoring: String(s.proctoring.retentionDays) };
  const c = sec ?? { mfa: s.security.mfaRequiredForStaff, hours: String(s.security.sessionHours), fails: String(s.security.maxFailedLogins), ips: s.security.ipAllowlist };
  const retDirty = r.evidence !== String(s.privacy.evidenceRetentionDays) || r.report !== String(s.privacy.reportRetentionDays) || r.proctoring !== String(s.proctoring.retentionDays);
  const secDirty = c.mfa !== s.security.mfaRequiredForStaff || c.hours !== String(s.security.sessionHours) || c.fails !== String(s.security.maxFailedLogins) || c.ips.trim() !== s.security.ipAllowlist;

  const saveRet = () => run('settings', 'configure', () => {
    const ev = num(r.evidence, 1, 3650), rp = num(r.report, 30, 3650), pr = num(r.proctoring, 1, 3650);
    if (ev == null || rp == null || pr == null) { toast({ tone: 'error', title: 'Check the values', description: 'Evidence and event retention: 1 to 3650 days. Reports: 30 to 3650 days.' }); return false; }
    savePrivacySettings({ evidenceRetentionDays: ev, reportRetentionDays: rp }, pr, actor); setRet(null);
    toast({ tone: 'success', title: 'Retention periods saved' });
  });
  const saveSec = () => run('settings', 'configure', () => {
    const h = num(c.hours, 1, 72), f = num(c.fails, 3, 20);
    if (h == null || f == null) { toast({ tone: 'error', title: 'Check the values', description: 'Session length: 1 to 72 hours. Failed sign-ins: 3 to 20.' }); return false; }
    const ips = c.ips.split(/[\s,]+/).filter(Boolean);
    if (ips.some((ip) => !/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(ip))) { toast({ tone: 'error', title: 'Invalid IP address', description: 'Use IPv4 addresses or CIDR ranges separated by commas.' }); return false; }
    saveSecuritySettings({ mfaRequiredForStaff: c.mfa, sessionHours: h, maxFailedLogins: f, ipAllowlist: ips.join(', ') }, actor); setSec(null);
    toast({ tone: 'success', title: 'Security configuration saved' });
  });

  const seb = env.integrations.find((i) => i.key === 'seb');
  const controls: [string, React.ReactNode, string][] = [
    ['Portal access by role', <Dot key="1" tone="green">Enforced on the server</Dot>, 'Middleware checks the signed session on every request. Admins receive 403 on Business Control routes.'],
    ['Privileged changes', <Dot key="2" tone="green">Checked on the server</Dot>, 'Each change on this portal calls the permission endpoint, which reads the role from the signed session.'],
    ['Answer keys and scoring', <Dot key="3" tone="green">Server only</Dot>, 'Correct answers and explanations are never sent to the candidate during an attempt. Scoring runs on the server.'],
    ['Payment verification', env.demoMode ? <Dot key="4" tone="amber">Simulated gateway</Dot> : <Dot key="4" tone="green">Server verified</Dot>, 'Access is granted only after the server verifies the payment signature. In demo mode the gateway itself is simulated.'],
    ['Session signing secret', env.sessionSecret ? <Dot key="5" tone="green">Set</Dot> : <Dot key="5" tone={env.demoMode ? 'amber' : 'red'}>{env.demoMode ? 'Demo secret in use' : 'Not set'}</Dot>, 'SESSION_SECRET signs session cookies and assessment tokens. A unique value is required outside demo mode.'],
    ['Demo sign-in', env.demoMode ? <Dot key="6" tone="amber">Enabled</Dot> : <Dot key="6" tone="green">Disabled</Dot>, 'The role selector on the sign-in page exists only in demo mode and is switched off in production mode.'],
    ['MFA for staff', s.security.mfaRequiredForStaff ? <Dot key="7" tone="green">Required</Dot> : <Dot key="7" tone="amber">Optional</Dot>, `${active.filter((u) => u.mfa).length} of ${active.length} active users enrolled. Enforcement belongs to the production sign-in service.`],
    ['Request rate limits', <Dot key="8" tone="green">Active</Dot>, 'Per-route limits on sign-in, payment and attempt endpoints. Held in memory per server instance; production should use a shared store.'],
    ['Examination monitoring', <Dot key="9" tone="amber">Browser events only</Dot>, 'Tab switches, fullscreen exits, copy and paste, and camera or microphone loss are recorded as events for human review.'],
    ['Safe Exam Browser', seb?.configured ? <Dot key="10" tone="green">Config Keys set</Dot> : <Dot key="10">Not configured</Dot>, 'Needs the native client on candidate devices. Not active in this build.'],
    ['AI-assisted proctoring', <Dot key="11">Not running</Dot>, 'Architecture only. No webcam or audio analysis runs. Any future signal is a prompt for human review, never proof.'],
  ];
  const data: [string, string, React.ReactNode, string][] = [
    ['Proctoring events', 'Examination security event log', `${s.proctoring.retentionDays} days`, `${db.events.length} records`],
    ['Security evidence', 'Review notes, appeals and attached evidence', `${s.privacy.evidenceRetentionDays} days`, `${db.reviews.length} reviews`],
    ['Results and career reports', 'Scores, category and report content', `${s.privacy.reportRetentionDays} days`, `${db.attempts.filter((a) => a.status === 'SUBMITTED').length} submitted attempts`],
    ['Payment records', 'Kept for tax and accounting obligations', 'Per statutory requirement', `${db.payments.length} records`],
    ['Audit and access logs', 'Staff actions and sign-in events', 'Not deleted automatically', `${db.audit.length + db.accessLogs.length} entries`],
    ['Uploaded source documents', 'Question source material', env.demoMode ? 'Not retained in demo' : 'Until deleted by staff', `${db.documents.length} records`],
  ];
  const accessCols: Column<AccessLog>[] = [
    { key: 'at', header: 'When', cell: (a) => <span className="whitespace-nowrap">{fmtDateTime(a.at)}</span>, sort: (a) => a.at, csv: (a) => a.at },
    { key: 'actor', header: 'User', cell: (a) => <span className="text-ink-900">{a.actor}</span>, sort: (a) => a.actor, csv: (a) => a.actor },
    { key: 'role', header: 'Role', cell: (a) => a.role, sort: (a) => a.role, csv: (a) => a.role },
    { key: 'event', header: 'Event', cell: (a) => <Dot tone={EVENT_TONE[a.event]}>{titleCase(a.event)}</Dot>, sort: (a) => a.event, csv: (a) => a.event },
    { key: 'detail', header: 'Detail', cell: (a) => <span className="text-ink-700">{a.detail}</span>, csv: (a) => a.detail },
  ];
  const bytes = typeof window !== 'undefined' ? (window.localStorage.getItem('fsk_demo_db')?.length ?? 0) : 0;
  const [title, desc] = TITLE[tab];

  return (
    <div>
      <PageHeader title={title} description={desc} actions={tab === 'health' ? <Button variant="outline" loading={ping.state === 'checking'} onClick={check} data-testid="health-check"><RefreshCw className="h-4 w-4" />Check now</Button> : undefined} />
      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'overview', label: 'Overview' }, { value: 'retention', label: 'Data retention' }, { value: 'access', label: 'Access logs', count: db.accessLogs.length }, { value: 'config', label: 'Configuration' }, { value: 'health', label: 'System health' }]} />

      {tab === 'overview' && (
        <div className="space-y-4">
          <MetricStrip items={[
            { label: 'Staff with MFA', value: `${active.filter((u) => u.mfa).length} / ${active.length}` },
            { label: 'Open staff sessions', value: db.staff.reduce((n, u) => n + (u.sessions?.length ?? 0), 0) },
            { label: 'Failed sign-ins, 7 days', value: recent.filter((a) => a.event === 'FAILED_LOGIN').length },
            { label: 'Refused actions, 7 days', value: recent.filter((a) => a.event === 'PERMISSION_DENIED').length },
            { label: 'Reviews pending', value: db.reviews.filter((x) => x.status === 'PENDING').length, hint: <Link href="/admin/security-reviews" className="link">Open reviews</Link> },
            { label: 'Audit entries, 24 hours', value: db.audit.filter((a) => Date.now() - new Date(a.at).getTime() < 864e5).length },
          ]} />
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">Controls</h2></div>
            <SimpleTable head={['Control', 'State', 'What it means']} rows={controls.map(([a, b, d]) => [<span key="a" className="whitespace-nowrap font-medium text-ink-900">{a}</span>, b, <span key="d" className="text-ink-700">{d}</span>])} />
          </section>
          <Alert tone="info" title="Limits of browser-based examination security">A web page cannot reliably block operating-system screenshots, screen recording, developer tools, a second device or external screen sharing. Recorded events indicate that something happened and need a human reviewer. No candidate is failed automatically on a flag.</Alert>
        </div>
      )}

      {tab === 'retention' && (
        <div className="space-y-4">
          <SettingsGroup title="Retention periods" description="Records older than the period are deleted by a scheduled job in production. Nothing is deleted automatically in this preview."
            footer={<><Button variant="outline" disabled={!retDirty} onClick={() => setRet(null)}>Discard</Button><Button variant="primary" disabled={!retDirty} loading={busy} onClick={saveRet} data-testid="save-retention">Save changes</Button></>}>
            <SettingRow label="Proctoring events" hint="Security event log for each attempt." htmlFor="rt-pr" align="center"><DaysInput id="rt-pr" value={r.proctoring} onChange={(v) => setRet({ ...r, proctoring: v })} /></SettingRow>
            <SettingRow label="Security evidence" hint="Review notes, appeals and any attached evidence." htmlFor="rt-ev" align="center"><DaysInput id="rt-ev" value={r.evidence} onChange={(v) => setRet({ ...r, evidence: v })} /></SettingRow>
            <SettingRow label="Results and career reports" hint="Minimum 30 days so candidates can download their report." htmlFor="rt-rp" align="center"><DaysInput id="rt-rp" value={r.report} onChange={(v) => setRet({ ...r, report: v })} /></SettingRow>
          </SettingsGroup>
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">Data categories</h2></div>
            <SimpleTable head={['Category', 'Contents', 'Kept for', { label: 'Held now', align: 'right' }]} rows={data.map(([a, b, d, e]) => [<span key="a" className="font-medium text-ink-900">{a}</span>, b, d, e])} />
          </section>
          <p className="text-[12px] text-ink-400">Assessment answers, webcam evidence, candidate profiles and skill-gap reports are never sent to advertising platforms.</p>
        </div>
      )}

      {tab === 'access' && <>
        <DataTable rows={db.accessLogs} columns={accessCols} rowKey={(a) => a.id} search={(a) => `${a.actor} ${a.role} ${a.detail}`} searchPlaceholder="Search user or detail" exportName="access-logs" storageKey="sa-access" dateOf={(a) => a.at} dateLabel="Date" initialSort={{ key: 'at', dir: 'desc' }}
          filters={[{ key: 'event', label: 'Event', options: (Object.keys(EVENT_TONE) as AccessLog['event'][]).map((e) => ({ value: e, label: titleCase(e) })), get: (a) => a.event }, { key: 'role', label: 'Role', options: [...new Set(db.accessLogs.map((a) => a.role))].map((x) => ({ value: x, label: x })), get: (a) => a.role }]} />
        <p className="mt-3 text-[12px] text-ink-400">Sample entries plus events recorded in this browser. In production these come from the authentication service and cannot be edited.</p>
      </>}

      {tab === 'config' && (
        <div className="space-y-4">
          <SettingsGroup title="Staff sign-in" description="Stored with the organisation settings and written to the audit log. Enforcement is done by the production sign-in service; the demo role selector does not apply these rules."
            footer={<><Button variant="outline" disabled={!secDirty} onClick={() => setSec(null)}>Discard</Button><Button variant="primary" disabled={!secDirty} loading={busy} onClick={saveSec} data-testid="save-security">Save changes</Button></>}>
            <SettingRow label="Require MFA for staff" hint="Staff without an authenticator must enrol at their next sign-in." align="center"><Switch checked={c.mfa} onChange={(v) => setSec({ ...c, mfa: v })} label="Require MFA for staff" /></SettingRow>
            <SettingRow label="Session length" hint="Staff are signed out after this many hours." htmlFor="sc-hours" align="center"><div className="flex items-center gap-2"><Input id="sc-hours" type="number" min={1} max={72} value={c.hours} onChange={(e) => setSec({ ...c, hours: e.target.value })} className="w-28" /><span className="text-[13px] text-ink-500">hours</span></div></SettingRow>
            <SettingRow label="Failed sign-ins before lockout" hint="The account is locked for 15 minutes." htmlFor="sc-fails" align="center"><div className="flex items-center gap-2"><Input id="sc-fails" type="number" min={3} max={20} value={c.fails} onChange={(e) => setSec({ ...c, fails: e.target.value })} className="w-28" /><span className="text-[13px] text-ink-500">attempts</span></div></SettingRow>
            <SettingRow label="IP allowlist for staff portals" hint="Leave empty to allow any address. IPv4 addresses or CIDR ranges, separated by commas." htmlFor="sc-ips"><Textarea id="sc-ips" rows={2} value={c.ips} onChange={(e) => setSec({ ...c, ips: e.target.value })} placeholder="203.0.113.10, 198.51.100.0/24" className="font-mono text-[13px]" /></SettingRow>
          </SettingsGroup>
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">Examination security rules</h2><Link href="/admin/assessment-builder" className="link text-[12.5px]">Edit in the assessment builder</Link></div>
            <SimpleTable head={['Rule', 'Value']} rows={[
              ['Webcam required', s.proctoring.requireWebcam ? 'Yes' : 'No'], ['Microphone required', s.proctoring.requireMic ? 'Yes' : 'No'], ['Fullscreen required', s.proctoring.requireFullscreen ? 'Yes' : 'No'],
              ['Warning shown after', `${s.proctoring.warnAfter} events`], ['Attempt flagged for human review after', `${s.proctoring.flagAfter} events`], ['Inactivity event after', `${s.proctoring.inactivitySeconds} seconds`],
            ]} />
          </section>
        </div>
      )}

      {tab === 'health' && (
        <div className="space-y-4">
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">Platform</h2>{ping.at && <span className="text-[12px] text-ink-500">Checked {fmtDateTime(ping.at)}</span>}</div>
            <SimpleTable head={['Component', 'State', 'Detail']} rows={[
              ['Application server', ping.state === 'ok' ? <Dot key="s" tone="green">Reachable</Dot> : ping.state === 'down' ? <Dot key="s" tone="red">Not reachable</Dot> : <Dot key="s">Checking</Dot>, ping.ms != null ? `GET /api/health answered in ${ping.ms} ms` : ''],
              ['Mode', env.demoMode ? <Dot key="m" tone="amber">Demo</Dot> : <Dot key="m" tone="green">Production</Dot>, env.demoMode ? 'Demo sign-in, simulated payments and simulated notifications are on.' : 'Demo sign-in and simulated checkout are off.'],
              ['Session signing secret', env.sessionSecret ? <Dot key="k" tone="green">Set</Dot> : <Dot key="k" tone={env.demoMode ? 'amber' : 'red'}>Not set</Dot>, 'SESSION_SECRET'],
              ['Database', env.database ? <Dot key="d" tone="green">Connection string set</Dot> : <Dot key="d">Not configured</Dot>, env.demoMode ? 'DATABASE_URL. Demo records are held in this browser, not in a database.' : 'DATABASE_URL'],
              ['Job queue', env.redis ? <Dot key="q" tone="green">Connection string set</Dot> : <Dot key="q">Not configured</Dot>, 'REDIS_URL. Delayed notifications run in the browser in demo mode.'],
              ['Public application URL', env.appUrl ? <Dot key="u" tone="green">Set</Dot> : <Dot key="u" tone="amber">Not set</Dot>, 'NEXT_PUBLIC_APP_URL, used in links inside messages.'],
            ]} />
          </section>
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">Integrations</h2><Link href="/super-admin/integrations" className="link text-[12.5px]">All integrations</Link></div>
            <SimpleTable head={['Integration', 'In this build', 'Required variables']} rows={env.integrations.map((i) => { const m = modeOf(i, env.demoMode); const req = i.vars.filter((v) => !v.optional); return [i.label, <Dot key="m" tone={m.tone}>{m.label}</Dot>, `${req.filter((v) => v.set).length} of ${req.length} set`]; })} />
          </section>
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">Demo data in this browser</h2><span className="text-[12px] text-ink-500">{(bytes / 1024).toFixed(0)} KB in local storage</span></div>
            <SimpleTable head={['Records', { label: 'Count', align: 'right' }]} rows={([['Candidates', db.students.length], ['Payments', db.payments.length], ['Attempts', db.attempts.length], ['Questions', db.questions.length], ['Security events', db.events.length], ['Notifications', db.notifications.length], ['Audit entries', db.audit.length]] as [string, number][]).map(([a, b]) => [a, b])} />
          </section>
          <p className="text-[12px] text-ink-400">A set variable means the value is present on the server. It does not confirm the service behind it is reachable. Demo persistence is local to this browser and is not a database.</p>
        </div>
      )}
    </div>
  );
}

function DaysInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return <div className="flex items-center gap-2"><Input id={id} type="number" min={1} max={3650} value={value} onChange={(e) => onChange(e.target.value)} className="w-28" /><span className="text-[13px] text-ink-500">days</span></div>;
}
