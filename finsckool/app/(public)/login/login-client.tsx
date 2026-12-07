'use client';
import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Briefcase, Building2, GraduationCap, Headphones, KeyRound, Mail, ShieldCheck, UserCog } from 'lucide-react';
import { Alert, Button, Card, DemoBadge, Field, Input, Select } from '@/components/ui';
import { api, useSession } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { DEMO_MODE } from '@/config/app';
import { canAccess, ROLE_LABEL } from '@/config/permissions';
import type { Role } from '@/types';

const DEMO_ROLES: { role: Role; icon: React.ComponentType<{ className?: string }>; blurb: string }[] = [
  { role: 'SUPER_ADMIN', icon: ShieldCheck, blurb: 'Everything, including settings, roles and audit logs' },
  { role: 'ADMIN', icon: UserCog, blurb: 'Students, assessments, question bank, security, finance' },
  { role: 'STUDENT', icon: GraduationCap, blurb: 'Dashboard, secure assessment, report and counselling' },
  { role: 'COUNSELLOR', icon: Headphones, blurb: 'CRM pipeline, bookings, follow-ups and enrollments' },
  { role: 'PLACEMENT_MANAGER', icon: Briefcase, blurb: 'Employers, job openings and placement tracking' },
  { role: 'EMPLOYER', icon: Building2, blurb: 'Consented candidate profiles for your openings' },
];
const OTHER_ROLES: Role[] = ['CONTENT_MANAGER', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER', 'TRAINER'];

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

  return (
    <div className="bg-surface py-12">
      <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.25fr]">
        <Card className="h-fit p-6 sm:p-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-brand"><KeyRound className="h-5 w-5" /></span>
          <h1 className="mt-4 text-2xl font-bold">Student login</h1>
          <p className="mt-1 text-sm text-ink-500">Enter the email you registered with. We will send a one-time code; no password is needed.</p>
          {error && <Alert tone="error" className="mt-4">{error}</Alert>}
          {!otpSent ? (
            <form onSubmit={requestOtp} className="mt-6 space-y-4" noValidate>
              <Field label="Email address" htmlFor="login-email" required><Input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
              <Button type="submit" variant="dark" className="w-full" loading={busy === 'otp'} disabled={!email}><Mail className="h-4 w-4" />Send login code</Button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="mt-6 space-y-4" noValidate>
              {otpSent.demoOtp && <Alert tone="warning" title="Demo mode: code delivery is simulated">No email was sent. Your one-time code is <span className="tabular font-bold">{otpSent.demoOtp}</span>.</Alert>}
              <Field label="6-digit code" htmlFor="login-otp" required><Input id="login-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} className="tabular tracking-[0.3em]" /></Field>
              <Button type="submit" variant="dark" className="w-full" loading={busy === 'verify'} disabled={otp.length !== 6}>Verify and continue</Button>
              <button type="button" className="text-[13px] font-medium text-ink-500 underline-offset-2 hover:underline" onClick={() => { setOtpSent(null); setOtp(''); }}>Use a different email</button>
            </form>
          )}
          <p className="mt-6 border-t border-line pt-4 text-[13px] text-ink-500">New here? <a href="/register" className="font-semibold text-ink underline-offset-2 hover:underline">Register for the assessment</a></p>
        </Card>

        {DEMO_MODE && (
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Explore the preview by role</h2><DemoBadge label="Preview-only login" /></div>
            <p className="mt-1 text-sm text-ink-500">One click signs you in as a demo account. This selector is disabled automatically when demo mode is turned off.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {DEMO_ROLES.map(({ role, icon: Icon, blurb }) => (
                <button key={role} onClick={() => go(role)} disabled={!!busy} data-testid={`demo-${role}`}
                  className="group flex items-start gap-3 rounded-xl border border-line bg-white p-4 text-left transition hover:border-ink hover:shadow-card disabled:opacity-60">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-ink group-hover:bg-brand"><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0"><span className="block text-sm font-semibold text-ink-900">{busy === role ? 'Signing in…' : ROLE_LABEL[role]}</span><span className="mt-0.5 block text-[12.5px] leading-snug text-ink-500">{blurb}</span></span>
                </button>
              ))}
            </div>
            <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
              <Field label="Student account to open" hint="Sample candidates cover every stage of the journey." htmlFor="demo-candidate">
                <Select id="demo-candidate" value={candidate} onChange={(e) => setCandidate(e.target.value)}>
                  {(db?.students ?? []).map((s) => <option key={s.id} value={s.id}>{s.name} · {s.assessmentStatus === 'COMPLETED' ? (s.securityStatus === 'UNDER_REVIEW' ? 'Under review' : `Completed ${s.scorePct}%`) : s.paymentStatus !== 'SUCCESS' ? `Payment ${s.paymentStatus.toLowerCase()}` : s.assessmentStatus.toLowerCase().replace('_', ' ')}{s.sample ? '' : ' (you)'}</option>)}
                </Select>
              </Field>
              <Field label="Other staff roles" htmlFor="demo-other" hint="Role-based navigation and route protection apply.">
                <Select id="demo-other" value="" onChange={(e) => e.target.value && go(e.target.value as Role)}>
                  <option value="">Sign in as…</option>{OTHER_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                </Select>
              </Field>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
