'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Alert, Button, DemoBadge, Field, Input, Select } from '@/components/ui';
import { FunnelFrame } from '@/components/funnel/funnel-frame';
import { api, useSession } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { DEMO_MODE } from '@/config/app';
import { canAccess, ROLE_LABEL } from '@/config/permissions';
import type { Role } from '@/types';

const DEMO_GROUPS: { title: string; roles: { role: Role; blurb: string }[] }[] = [
  { title: 'Portals', roles: [
    { role: 'STUDENT', blurb: 'Assessment, results, career report, counselling' },
    { role: 'ADMIN', blurb: 'Operations: candidates, assessments, security, CRM' },
    { role: 'SUPER_ADMIN', blurb: 'Business control: revenue, roles, integrations, governance' },
  ] },
  { title: 'Restricted staff roles', roles: [
    { role: 'COUNSELLOR', blurb: 'Counselling, CRM pipeline and follow-ups' },
    { role: 'ASSESSMENT_MANAGER', blurb: 'Assessments, question bank and attempts' },
    { role: 'CONTENT_MANAGER', blurb: 'Question bank, AI generator and documents' },
    { role: 'SECURITY_REVIEWER', blurb: 'Active examinations and proctoring reviews' },
    { role: 'PLACEMENT_MANAGER', blurb: 'Placement candidates and employers' },
    { role: 'TRAINER', blurb: 'Training candidates' },
    { role: 'EMPLOYER', blurb: 'Employer view of consented candidate profiles' },
  ] },
];

export function LoginClient() {
  const router = useRouter();
  const next = useSearchParams().get('next');
  const db = useDemo();
  const { refresh } = useSession();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState('');
  const [candidate, setCandidate] = React.useState('FSK-DEMO-0001');
  const [email, setEmail] = React.useState('');
  const [otpSent, setOtpSent] = React.useState<{ demoOtp?: string } | null>(null);
  const [otp, setOtp] = React.useState('');

  const go = async (role: Role) => {
    setBusy(role); setError('');
    const s = db?.students.find((x) => x.id === candidate);
    const r = await api<{ redirect: string }>('/api/auth/demo-login', { role, student: role === 'STUDENT' && s ? { id: s.id, name: s.name, email: s.email } : undefined });
    if (!r.ok) { setError(r.message); setBusy(null); return; }
    await refresh();
    router.push(next && canAccess(role, next) ? next : r.data.redirect);
  };

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    const s = db?.students.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!s) { setError('No registration was found for this email address. Please register first.'); return; }
    setBusy('otp');
    const r = await api<{ demoOtp?: string }>('/api/auth/otp/request', { email: s.email });
    setBusy(null);
    if (!r.ok) { setError(r.message); return; }
    setOtpSent(r.data);
  };
  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    const s = db?.students.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!s) return;
    setBusy('verify');
    const r = await api<{ redirect: string }>('/api/auth/otp/verify', { email: s.email, otp: otp.trim(), candidateId: s.id, name: s.name });
    setBusy(null);
    if (!r.ok) { setError(r.message); return; }
    await refresh(); router.push(next && next.startsWith('/student') ? next : r.data.redirect);
  };

  const stage = (s: NonNullable<typeof db>['students'][number]) => s.assessmentStatus === 'COMPLETED' ? (s.securityStatus === 'UNDER_REVIEW' ? 'Under review' : `Completed, ${s.scorePct}%`) : s.paymentStatus !== 'SUCCESS' ? `Payment ${s.paymentStatus.toLowerCase()}` : s.assessmentStatus.toLowerCase().replace('_', ' ');

  return (
    <FunnelFrame width={DEMO_MODE ? 'max-w-[1040px]' : 'max-w-[440px]'}>
      <div className={DEMO_MODE ? 'grid items-start gap-5 lg:grid-cols-[400px_1fr]' : ''}>
        <section className="panel p-5 sm:p-6">
          <h1 className="text-[24px] font-semibold text-ink-900">Sign in</h1>
          <p className="mt-1 text-[14px] text-ink-500">Enter your registered email. We send a one-time code; there is no password.</p>
          {error && <Alert tone="error" className="mt-4">{error}</Alert>}
          {!otpSent ? (
            <form onSubmit={requestOtp} className="mt-5 space-y-4" noValidate>
              <Field label="Email address" htmlFor="login-email" required><Input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
              <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy === 'otp'} disabled={!email}>Send login code</Button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="mt-5 space-y-4" noValidate>
              {otpSent.demoOtp && <Alert tone="warning" title="Demo mode: code delivery is simulated">No email was sent. Your one-time code is <span className="tabular font-semibold">{otpSent.demoOtp}</span>.</Alert>}
              <Field label="6-digit code" htmlFor="login-otp" required hint={`Sent to ${email.trim()}`}><Input id="login-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} className="tabular tracking-[0.3em]" /></Field>
              <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy === 'verify'} disabled={otp.length !== 6}>Verify and continue</Button>
              <button type="button" className="text-[13px] text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline" onClick={() => { setOtpSent(null); setOtp(''); }}>Use a different email</button>
            </form>
          )}
          <p className="mt-5 border-t border-line pt-4 text-[13px] text-ink-500">Not registered yet? <Link href="/register" className="link font-medium">Start registration</Link></p>
          <p className="mt-2 text-[12.5px] text-ink-500">Staff accounts sign in with the same email code. Access is limited by the role assigned to the account.</p>
        </section>

        {DEMO_MODE && (
          <section className="panel" aria-label="Demo access">
            <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3"><div className="min-w-0"><h2 className="panel-title">Demo access</h2><p className="mt-0.5 text-[12.5px] text-ink-500">Opens a sample account for the selected role. This selector does not exist when demo mode is off.</p></div><DemoBadge label="Demo only" className="shrink-0" /></div>
            {DEMO_GROUPS.map((g) => (
              <div key={g.title}>
                <p className="border-b border-line bg-surface px-4 py-1.5 text-[12px] font-medium text-ink-500">{g.title}</p>
                <ul className="divide-y divide-line border-b border-line">
                  {g.roles.map(({ role, blurb }) => (
                    <li key={role}>
                      <button type="button" onClick={() => go(role)} disabled={!!busy} data-testid={`demo-${role}`} className="group flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface disabled:opacity-60">
                        <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-3"><span className="block shrink-0 text-[13.5px] font-medium text-ink-900 sm:w-[150px]">{busy === role ? 'Signing in…' : ROLE_LABEL[role]}</span><span className="block text-[12.5px] text-ink-500">{blurb}</span></span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-ink-300 group-hover:text-ink-900" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="p-4">
              <Field label="Student account opened by the Student role" hint="Sample candidates cover every stage of the journey." htmlFor="demo-candidate">
                <Select id="demo-candidate" value={candidate} onChange={(e) => setCandidate(e.target.value)}>
                  {(db?.students ?? []).map((s) => <option key={s.id} value={s.id}>{s.name} · {stage(s)}{s.sample ? '' : ' (registered in this browser)'}</option>)}
                </Select>
              </Field>
            </div>
          </section>
        )}
      </div>
    </FunnelFrame>
  );
}
