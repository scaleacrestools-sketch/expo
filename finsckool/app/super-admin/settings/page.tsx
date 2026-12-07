'use client';
import * as React from 'react';
import Link from 'next/link';
import { Check, CreditCard, Database, KeyRound, Minus, Pencil, Plug, RotateCcw, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { Alert, Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, DemoBadge, Dialog, Field, Input, KeyValue, PageHeader, PageSkeleton, SampleDataNote, Select, StatusBadge, Switch, Tabs, buttonClass, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { DEMO_MODE, TIMEZONE } from '@/config/app';
import { ADMIN_NAV } from '@/config/nav';
import { ADMIN_ROUTE_ROLES, ROLE_LABEL } from '@/config/permissions';
import { useActor, useSession } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { resetDemoData, useDemo } from '@/services/mock/store';
import { savePaymentSettings, savePrivacySettings, saveStaff, setStaffActive } from '@/services/mock/actions-org';
import { fmtDateTime, inr, relTime } from '@/lib/utils';
import type { Role, StaffUser } from '@/types';

const TABS = ['users', 'roles', 'assessment', 'payment', 'integrations', 'system'] as const;
const STAFF_ROLES: Role[] = ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER', 'COUNSELLOR', 'TRAINER', 'PLACEMENT_MANAGER'];
const ASSIGNABLE: Role[] = [...STAFF_ROLES, 'EMPLOYER'];
const ROLE_SUMMARY: Record<Role, string> = {
  SUPER_ADMIN: 'Everything, including settings, user management and audit logs.',
  ADMIN: 'All operational areas. No access to system settings or audit logs.',
  CONTENT_MANAGER: 'Question bank, AI question generator, documents and website content.',
  ASSESSMENT_MANAGER: 'Assessment configuration, question bank, attempts and results.',
  SECURITY_REVIEWER: 'Proctoring evidence, attempts and security reviews.',
  COUNSELLOR: 'CRM pipeline, bookings, follow-ups, results and enrollments.',
  TRAINER: 'Training enrollments and learner progress.',
  PLACEMENT_MANAGER: 'Companies, job openings, placement pipeline and the employer portal.',
  EMPLOYER: 'Employer portal only: consented candidates for their own openings.',
  STUDENT: 'Student portal only: their own assessment, report and bookings.',
};
// Environment variable NAMES only. Values are configured on the hosting platform and are never shown or entered here.
const ENV_VARS: Record<string, string[]> = {
  razorpay: ['NEXT_PUBLIC_RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'],
  whatsapp: ['WHATSAPP_PROVIDER', 'WHATSAPP_PHONE_NUMBER_ID', 'WHATSAPP_ACCESS_TOKEN', 'AISENSY_API_KEY'],
  email: ['EMAIL_PROVIDER', 'EMAIL_API_KEY', 'EMAIL_FROM'],
  ai: ['AI_SERVICE_URL', 'AI_SERVICE_TOKEN', 'OPENAI_API_KEY'],
  scaletrack: ['SCALETRACK_API_URL', 'SCALETRACK_API_KEY'],
  learnyst: ['LEARNYST_API_KEY'],
  seb: ['SEB_CONFIG_KEYS'],
  meta: ['NEXT_PUBLIC_META_PIXEL_ID', 'META_CAPI_ACCESS_TOKEN'],
  ga4: ['NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'NEXT_PUBLIC_GOOGLE_ADS_ID'],
  linkedin: ['NEXT_PUBLIC_LINKEDIN_PARTNER_ID'],
  storage: ['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'],
};
const PLATFORM_VARS: [string, string, string[]][] = [
  ['Session and token signing', 'Required when demo mode is off. Signs session cookies and assessment tokens.', ['SESSION_SECRET']],
  ['PostgreSQL database', 'Replaces the browser demo store with a durable database.', ['DATABASE_URL']],
  ['Background queues', 'Reminder scheduling and notification retries run on workers outside Netlify Functions.', ['REDIS_URL']],
];
type StaffDraft = { id?: string; name: string; email: string; role: Role; mfa: boolean };

export default function SettingsPage() {
  const db = useDemo();
  const actor = useActor();
  const { session } = useSession();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [staffDraft, setStaffDraft] = React.useState<StaffDraft | null>(null);
  const [staffErr, setStaffErr] = React.useState<Record<string, string>>({});
  const [toggle, setToggle] = React.useState<StaffUser | null>(null);
  const [confirmReset, setConfirmReset] = React.useState(false);
  const [pay, setPay] = React.useState<{ fee: string; training: string; refund: string } | null>(null);
  const [priv, setPriv] = React.useState<{ evidence: string; report: string; proctoring: string; email: string } | null>(null);
  const settings = db?.settings;
  React.useEffect(() => {
    if (!settings) return;
    setPay((p) => p ?? { fee: String(settings.payment.assessmentFeePaise / 100), training: settings.payment.trainingFeePaise == null ? '' : String(settings.payment.trainingFeePaise / 100), refund: String(settings.payment.refundWindowHours) });
    setPriv((p) => p ?? { evidence: String(settings.privacy.evidenceRetentionDays), report: String(settings.privacy.reportRetentionDays), proctoring: String(settings.proctoring.retentionDays), email: settings.privacy.supportEmail });
  }, [settings]);
  if (!db || !pay || !priv) return <PageSkeleton />;
  const s = db.settings;

  // ---------------------------------------------------------------- users
  const submitStaff = () => {
    if (!staffDraft) return;
    const e: Record<string, string> = {};
    if (staffDraft.name.trim().length < 2) e.name = 'Enter the full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(staffDraft.email.trim())) e.email = 'Enter a valid email address.';
    setStaffErr(e); if (Object.keys(e).length) return;
    const r = saveStaff(staffDraft, actor);
    if (!r.ok) { setStaffErr({ email: r.reason ?? 'Could not save.' }); return; }
    toast({ tone: 'success', title: staffDraft.id ? 'User updated' : 'User added', description: `${staffDraft.name} · ${ROLE_LABEL[staffDraft.role]}` });
    setStaffDraft(null);
  };
  const staffCols: Column<StaffUser>[] = [
    { key: 'name', header: 'User', sort: (u) => u.name, cell: (u) => <div><p className="font-medium text-ink-900">{u.name}{u.id === session?.userId && <span className="ml-2 text-xs font-normal text-ink-400">(you)</span>}</p><p className="text-xs text-ink-400">{u.email}</p></div> },
    { key: 'role', header: 'Role', sort: (u) => ROLE_LABEL[u.role], cell: (u) => <Badge tone={u.role === 'SUPER_ADMIN' ? 'brand' : u.role === 'EMPLOYER' ? 'indigo' : 'neutral'}>{ROLE_LABEL[u.role]}</Badge> },
    { key: 'mfa', header: 'Two-factor', sort: (u) => (u.mfa ? 1 : 0), csv: (u) => (u.mfa ? 'Required' : 'Not required'), cell: (u) => (u.mfa ? <Badge tone="green" dot>Required</Badge> : <Badge tone="slate" dot>Not required</Badge>) },
    { key: 'last', header: 'Last sign-in', sort: (u) => u.lastLogin ?? '', csv: (u) => u.lastLogin, cell: (u) => (u.lastLogin ? relTime(u.lastLogin) : <span className="text-ink-400">Never</span>) },
    { key: 'status', header: 'Status', sort: (u) => (u.active ? 1 : 0), csv: (u) => (u.active ? 'Active' : 'Deactivated'), cell: (u) => <StatusBadge status={u.active ? 'ACTIVE' : 'INACTIVE'} label={u.active ? 'Active' : 'Deactivated'} /> },
    { key: 'actions', header: '', cell: (u) => (
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="sm" onClick={() => { setStaffErr({}); setStaffDraft({ id: u.id, name: u.name, email: u.email, role: u.role, mfa: u.mfa }); }}><Pencil className="h-3.5 w-3.5" />Edit</Button>
        <Button variant="ghost" size="sm" disabled={u.id === session?.userId} title={u.id === session?.userId ? 'You cannot deactivate your own account' : undefined} onClick={() => setToggle(u)}>{u.active ? 'Deactivate' : 'Reactivate'}</Button>
      </div>) },
  ];

  // ---------------------------------------------------------------- roles matrix
  const navLabel = (path: string) => ADMIN_NAV.flatMap((n) => n.items).find((i) => i.href === path)?.label ?? path;
  const matrix: { label: string; path: string; roles: Role[] }[] = [
    ...ADMIN_ROUTE_ROLES.map(([path, roles]) => ({ label: navLabel(path), path, roles })),
    { label: 'Employer portal', path: '/employer', roles: ['EMPLOYER', 'SUPER_ADMIN', 'ADMIN', 'PLACEMENT_MANAGER'] },
    { label: 'Student portal', path: '/student', roles: ['STUDENT'] },
  ];
  const matrixRoles: Role[] = [...STAFF_ROLES, 'EMPLOYER', 'STUDENT'];

  // ---------------------------------------------------------------- payment
  const fee = Number(pay.fee), refund = Number(pay.refund), training = pay.training.trim() === '' ? null : Number(pay.training);
  const payErr = { fee: !(Number.isFinite(fee) && fee >= 1 && fee <= 100000) ? 'Enter a fee between ₹1 and ₹1,00,000.' : '', training: training != null && !(Number.isFinite(training) && training > 0 && training <= 2000000) ? 'Enter a valid amount or leave blank.' : '', refund: !(Number.isInteger(refund) && refund >= 0 && refund <= 720) ? 'Enter whole hours from 0 to 720.' : '' };
  const payDirty = Math.round(fee * 100) !== s.payment.assessmentFeePaise || (training == null ? null : Math.round(training * 100)) !== s.payment.trainingFeePaise || refund !== s.payment.refundWindowHours;
  const savePay = () => {
    if (payErr.fee || payErr.training || payErr.refund) { toast({ tone: 'error', title: 'Check the payment settings' }); return; }
    savePaymentSettings({ assessmentFeePaise: Math.round(fee * 100), trainingFeePaise: training == null ? null : Math.round(training * 100), refundWindowHours: refund }, actor);
    toast({ tone: 'success', title: 'Payment settings saved', description: `Assessment fee is now ${inr(Math.round(fee * 100))}.` });
  };

  // ---------------------------------------------------------------- privacy / retention
  const ev = Number(priv.evidence), rp = Number(priv.report), pr = Number(priv.proctoring);
  const privOk = [ev, rp, pr].every((n) => Number.isInteger(n) && n >= 1 && n <= 3650) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(priv.email.trim());
  const privDirty = ev !== s.privacy.evidenceRetentionDays || rp !== s.privacy.reportRetentionDays || pr !== s.proctoring.retentionDays || priv.email.trim() !== s.privacy.supportEmail;
  const savePriv = () => {
    if (!privOk) { toast({ tone: 'error', title: 'Check the retention settings', description: 'Use whole days from 1 to 3650 and a valid support email.' }); return; }
    savePrivacySettings({ evidenceRetentionDays: ev, reportRetentionDays: rp, supportEmail: priv.email.trim() }, pr, actor);
    toast({ tone: 'success', title: 'Privacy settings saved' });
  };

  const a = s.assessment;
  const integrations = Object.entries(s.integrations);

  return (
    <div>
      <PageHeader title="Settings" description="User access, assessment and payment defaults, integrations and system controls. Super Admin only." />
      <Tabs className="mb-5" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[
        { value: 'users', label: 'User management', count: db.staff.length }, { value: 'roles', label: 'Roles and permissions' }, { value: 'assessment', label: 'Assessment' },
        { value: 'payment', label: 'Payment' }, { value: 'integrations', label: 'Integrations', count: integrations.length }, { value: 'system', label: 'System' }]} />

      {tab === 'users' && (
        <>
          <Card>
            <DataTable rows={db.staff} columns={staffCols} rowKey={(u) => u.id} search={(u) => `${u.name} ${u.email} ${ROLE_LABEL[u.role]}`} searchPlaceholder="Search users"
              filters={[{ key: 'role', label: 'Role', options: ASSIGNABLE.map((r) => ({ value: r, label: ROLE_LABEL[r] })), get: (u) => u.role }, { key: 'status', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Deactivated' }], get: (u) => (u.active ? 'active' : 'inactive') }]}
              toolbar={<Button variant="primary" size="sm" onClick={() => { setStaffErr({}); setStaffDraft({ name: '', email: '', role: 'COUNSELLOR', mfa: false }); }}><UserPlus className="h-3.5 w-3.5" />Add user</Button>}
              exportName="finsckool-staff-users" />
          </Card>
          <Alert tone="info" className="mt-4">In this preview, users added here are stored as sample records and no invitation email is sent. The one-click role selector on the login page signs in as the built-in demo accounts and is disabled automatically when demo mode is turned off.</Alert>
        </>
      )}

      {tab === 'roles' && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {matrixRoles.map((r) => <Card key={r} className="p-4"><p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><ShieldCheck className="h-4 w-4 text-ink-400" />{ROLE_LABEL[r]}<span className="ml-auto text-xs font-normal text-ink-400">{r === 'STUDENT' ? 'Candidates' : `${db.staff.filter((u) => u.role === r && u.active).length} active`}</span></p><p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">{ROLE_SUMMARY[r]}</p></Card>)}
          </div>
          <Card>
            <CardHeader title="Permission matrix" description="Which role can open which area. Enforced on the server for every request, and mirrored in the sidebar." />
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-max border-collapse text-sm">
                <thead className="bg-surface/70"><tr><th className="th sticky left-0 bg-surface">Area</th>{matrixRoles.map((r) => <th key={r} className="th text-center">{ROLE_LABEL[r]}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {matrix.map((m) => (
                    <tr key={m.path} className="hover:bg-surface/60">
                      <td className="td sticky left-0 bg-white"><p className="font-medium text-ink-900">{m.label}</p><p className="tabular text-xs text-ink-400">{m.path}</p></td>
                      {matrixRoles.map((r) => <td key={r} className="td text-center">{m.roles.includes(r) ? <Check className="mx-auto h-4 w-4 text-success" aria-label="Allowed" /> : <Minus className="mx-auto h-4 w-4 text-ink-300" aria-label="Not allowed" />}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <p className="text-xs text-ink-400">This matrix is read only. It is generated from the permission configuration in the codebase, so it always matches what the server enforces. Changing it requires a code change and review.</p>
        </div>
      )}

      {tab === 'assessment' && (
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <Card>
            <CardHeader title="Assessment defaults" description={a.name} action={<Link href="/admin/assessment-builder" className={buttonClass('dark', 'sm')}>Edit in Assessments</Link>} />
            <CardBody>
              <KeyValue cols={3} items={[
                ['Questions', a.totalQuestions], ['Total marks', a.totalMarks], ['Duration', `${a.durationMinutes} minutes`],
                ['Marks per question', a.marksPerQuestion], ['Negative marking', a.negativeMarking ? `${a.negativeMarking} per wrong answer` : 'None'], ['Attempts allowed', a.maxAttempts],
                ['Access window', `${a.accessHours} hours from verified payment`], ['Calculator', a.calculatorAllowed ? 'Allowed' : 'Not allowed'], ['Answers shown to candidate', a.discloseAnswers ? 'After submission' : 'Never'],
              ]} />
              <p className="mt-5 text-[13px] font-semibold text-ink-900">Question blueprints</p>
              <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
                {db.blueprints.map((b) => <li key={b.id} className="px-3 py-2.5 text-sm"><p className="font-medium text-ink-900">{b.name}</p><p className="mt-0.5 text-xs text-ink-500">{b.subjects.map((x) => `${x.subject} ${x.count}`).join(' · ')}</p><p className="mt-0.5 text-xs text-ink-400">Difficulty: beginner {b.difficulty.BEGINNER}%, intermediate {b.difficulty.INTERMEDIATE}%, advanced {b.difficulty.ADVANCED}%</p></li>)}
              </ul>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Screening categories" description="Provisional internal categories based on one assessment." />
            <CardBody className="space-y-3">
              {[...a.categories].sort((x, y) => y.min - x.min).map((c) => <div key={c.key} className="rounded-lg border border-line p-3"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-ink-900">{c.label}</p><Badge tone="neutral">{c.min}% and above</Badge></div><p className="mt-1 text-[13px] text-ink-500">{c.description}</p></div>)}
              <p className="text-xs leading-relaxed text-ink-400">Thresholds are configurable. Scores are calculated on the server from the candidate answers and are never adjusted to recommend training.</p>
            </CardBody>
          </Card>
        </div>
      )}

      {tab === 'payment' && (
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <Card>
            <CardHeader title="Fees" description="Amounts are stored in paise and charged in Indian Rupees." action={<DemoBadge label="Simulated payments" />} />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Field label="Assessment fee (₹)" required htmlFor="set-fee" error={payErr.fee || undefined} hint={payErr.fee ? undefined : `Stored as ${Number.isFinite(fee) ? Math.round(fee * 100) : 0} paise`}><Input id="set-fee" type="number" min={1} step="1" value={pay.fee} invalid={!!payErr.fee} onChange={(e) => setPay({ ...pay, fee: e.target.value })} data-testid="fee-input" /></Field>
              <Field label="Currency" htmlFor="set-cur" hint="Razorpay orders are created in INR."><Select id="set-cur" value={s.payment.currency} disabled><option value="INR">INR · Indian Rupee</option></Select></Field>
              <Field label="Refund window (hours)" htmlFor="set-refund" error={payErr.refund || undefined} hint="Time after payment in which an unstarted assessment can be refunded."><Input id="set-refund" type="number" min={0} step="1" value={pay.refund} invalid={!!payErr.refund} onChange={(e) => setPay({ ...pay, refund: e.target.value })} /></Field>
              <Field label="Training programme fee (₹)" htmlFor="set-training" error={payErr.training || undefined} hint="Optional. Leave blank until a fee has been approved. No fee is shown to candidates while this is blank."><Input id="set-training" type="number" min={0} step="1" placeholder="Not set" value={pay.training} invalid={!!payErr.training} onChange={(e) => setPay({ ...pay, training: e.target.value })} /></Field>
              <div className="flex items-center gap-3 sm:col-span-2"><Button variant="dark" onClick={savePay} disabled={!payDirty} data-testid="save-payment">Save payment settings</Button>{!payDirty && <span className="text-[13px] text-ink-400">No unsaved changes</span>}</div>
            </CardBody>
          </Card>
          <div className="space-y-5">
            <Card>
              <CardHeader title="Current values" />
              <CardBody><KeyValue cols={1} items={[['Assessment fee', inr(s.payment.assessmentFeePaise)], ['Training programme fee', s.payment.trainingFeePaise == null ? 'Not set (no fee approved)' : inr(s.payment.trainingFeePaise)], ['Refund window', `${s.payment.refundWindowHours} hours`], ['Payment gateway', <span key="g" className="inline-flex items-center gap-2">Razorpay<StatusBadge status={s.integrations.razorpay?.status} /></span>]]} /></CardBody>
            </Card>
            <Alert tone="info" title="How the fee is enforced">In the preview the server accepts the fee configured here because settings live in this browser. In production the order amount is read on the server from the database (or the ASSESSMENT_FEE_PAISE environment variable) and a captured payment is accepted only if its amount matches the order.</Alert>
          </div>
        </div>
      )}

      {tab === 'integrations' && (
        <div className="space-y-5">
          <Alert tone="warning" title="No external service is connected in this preview">Credentials are configured as environment variables on the hosting platform. They are never entered on this screen, stored in the browser or committed to the repository. Only variable names are listed below.</Alert>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {integrations.map(([key, it]) => (
              <Card key={key} className="flex flex-col p-4" data-testid={`integration-${key}`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><Plug className="h-4 w-4 shrink-0 text-ink-400" />{it.label}</p>
                  {it.status === 'CONNECTED' ? <StatusBadge status="CONNECTED" /> : it.status === 'MOCK' ? <Badge tone="amber" dot>Simulated</Badge> : <Badge tone="slate" dot>Not connected</Badge>}
                </div>
                <p className="mt-1 text-xs font-medium text-ink-700">{it.status === 'CONNECTED' ? 'Connected' : it.status === 'MOCK' ? 'Simulated in preview: requires credentials to go live' : 'Not connected: requires credentials'}</p>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-500">{it.note}</p>
                <div className="mt-3 border-t border-line pt-3"><p className="text-[11px] font-medium uppercase tracking-wide text-ink-400">Environment variables required</p><div className="mt-1.5 flex flex-wrap gap-1.5">{(ENV_VARS[key] ?? []).map((v) => <code key={v} className="rounded bg-surface px-1.5 py-0.5 text-[11.5px] text-ink-700">{v}</code>)}</div></div>
              </Card>
            ))}
          </div>
          <Card>
            <CardHeader title="Platform configuration" description="Required for a production deployment." />
            <CardBody className="divide-y divide-line p-0">
              {PLATFORM_VARS.map(([label, note, vars]) => <div key={label} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"><div className="min-w-0"><p className="flex items-center gap-2 text-sm font-medium text-ink-900"><KeyRound className="h-4 w-4 text-ink-400" />{label}</p><p className="mt-0.5 text-[13px] text-ink-500">{note}</p></div><div className="flex flex-wrap gap-1.5">{vars.map((v) => <code key={v} className="rounded bg-surface px-1.5 py-0.5 text-[11.5px] text-ink-700">{v}</code>)}</div></div>)}
            </CardBody>
          </Card>
          <p className="text-xs text-ink-400">See .env.example and docs/DEPLOYMENT.md for the full list and how to set each value.</p>
        </div>
      )}

      {tab === 'system' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader title="Environment" action={DEMO_MODE ? <DemoBadge label="Demo mode on" /> : <Badge tone="green" dot>Production mode</Badge>} />
            <CardBody className="space-y-4">
              <KeyValue items={[['Mode', DEMO_MODE ? 'Preview (demo mode)' : 'Production'], ['Display time zone', TIMEZONE], ['Sample data created', fmtDateTime(db.seededAt)], ['Data store', 'Browser storage (this device only)'], ['Sample candidates', db.students.filter((x) => x.sample).length], ['Candidates registered here', db.students.filter((x) => !x.sample).length]]} />
              <Alert tone="warning" title="What demo mode means">Demo logins, simulated payments, simulated WhatsApp and email, and sample data are active. Browser storage is not a secure database. Setting NEXT_PUBLIC_DEMO_MODE to false disables the demo login, simulated checkout and sample access routes; real payments, messages and storage then require the production adapters and credentials.</Alert>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Data retention and privacy" description="How long sensitive records are kept before deletion." />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Field label="Proctoring evidence (days)" htmlFor="ret-ev"><Input id="ret-ev" type="number" min={1} value={priv.evidence} onChange={(e) => setPriv({ ...priv, evidence: e.target.value })} /></Field>
              <Field label="Proctoring event logs (days)" htmlFor="ret-pr"><Input id="ret-pr" type="number" min={1} value={priv.proctoring} onChange={(e) => setPriv({ ...priv, proctoring: e.target.value })} /></Field>
              <Field label="Career reports (days)" htmlFor="ret-rp"><Input id="ret-rp" type="number" min={1} value={priv.report} onChange={(e) => setPriv({ ...priv, report: e.target.value })} /></Field>
              <Field label="Support email" htmlFor="ret-email"><Input id="ret-email" type="email" value={priv.email} onChange={(e) => setPriv({ ...priv, email: e.target.value })} /></Field>
              <div className="sm:col-span-2"><Button variant="dark" onClick={savePriv} disabled={!privDirty}>Save retention settings</Button></div>
              <p className="text-xs leading-relaxed text-ink-400 sm:col-span-2">Deletion on schedule is performed by a background job in production. The preview records the policy only. Assessment answers, proctoring evidence and individual skill-gap reports are never sent to advertising platforms.</p>
            </CardBody>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader title="Demo data" description="Counts of the records held in this browser." />
            <CardBody>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                {([['Candidates', db.students.length, Users], ['Payments', db.payments.length, CreditCard], ['Attempts', db.attempts.length, Database], ['Questions', db.questions.length, Database], ['Notifications', db.notifications.length, Database], ['Bookings', db.bookings.length, Database], ['Openings', db.jobs.length, Database], ['Audit entries', db.audit.length, Database]] as const).map(([l, n, Icon]) => <div key={l} className="rounded-lg border border-line p-3"><Icon className="h-4 w-4 text-ink-400" /><p className="tabular mt-2 font-display text-xl font-bold text-ink-900">{n}</p><p className="text-xs text-ink-500">{l}</p></div>)}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
                <Button variant="danger" onClick={() => setConfirmReset(true)} disabled={!DEMO_MODE}><RotateCcw className="h-4 w-4" />Reset demo data</Button>
                <p className="text-[13px] text-ink-500">Restores the original sample data in this browser. Registrations, attempts and edits made here are removed.</p>
              </div>
              <SampleDataNote className="mt-3" />
            </CardBody>
          </Card>
        </div>
      )}

      <Dialog open={!!staffDraft} onClose={() => setStaffDraft(null)} title={staffDraft?.id ? 'Edit user' : 'Add user'} description="Give each person the narrowest role that lets them do their work."
        footer={<><Button variant="outline" onClick={() => setStaffDraft(null)}>Cancel</Button><Button variant="dark" onClick={submitStaff}>{staffDraft?.id ? 'Save changes' : 'Add user'}</Button></>}>
        {staffDraft && (
          <div className="space-y-4">
            <Field label="Full name" required error={staffErr.name} htmlFor="st-name"><Input id="st-name" value={staffDraft.name} invalid={!!staffErr.name} onChange={(e) => setStaffDraft({ ...staffDraft, name: e.target.value })} /></Field>
            <Field label="Work email" required error={staffErr.email} htmlFor="st-email"><Input id="st-email" type="email" value={staffDraft.email} invalid={!!staffErr.email} onChange={(e) => setStaffDraft({ ...staffDraft, email: e.target.value })} /></Field>
            <Field label="Role" htmlFor="st-role" hint={ROLE_SUMMARY[staffDraft.role]}><Select id="st-role" value={staffDraft.role} onChange={(e) => setStaffDraft({ ...staffDraft, role: e.target.value as Role })}>{ASSIGNABLE.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</Select></Field>
            <Switch checked={staffDraft.mfa} onChange={(v) => setStaffDraft({ ...staffDraft, mfa: v })} label="Require two-factor authentication" />
            {staffDraft.role === 'SUPER_ADMIN' && <Alert tone="warning">Super Admins can change settings, manage users and read the audit log. Keep this group small.</Alert>}
          </div>
        )}
      </Dialog>

      <ConfirmDialog open={!!toggle} onClose={() => setToggle(null)} title={toggle?.active ? 'Deactivate this user?' : 'Reactivate this user?'} tone={toggle?.active ? 'danger' : 'dark'} confirmLabel={toggle?.active ? 'Deactivate' : 'Reactivate'}
        description={toggle ? (toggle.active ? `${toggle.name} will no longer be able to sign in. Their past actions stay in the audit log.` : `${toggle.name} will be able to sign in again with the ${ROLE_LABEL[toggle.role]} role.`) : undefined}
        onConfirm={() => { if (!toggle) return; const r = setStaffActive(toggle.id, !toggle.active, actor); toast(r.ok ? { tone: 'success', title: toggle.active ? 'User deactivated' : 'User reactivated', description: toggle.name } : { tone: 'error', title: 'Not changed', description: r.reason }); }} />
      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?" tone="danger" confirmLabel="Reset demo data" description="All changes made in this browser will be replaced with the original sample data. This cannot be undone."
        onConfirm={() => { resetDemoData(); setPay(null); setPriv(null); toast({ tone: 'success', title: 'Demo data reset', description: 'The original sample data has been restored.' }); }} />
    </div>
  );
}
