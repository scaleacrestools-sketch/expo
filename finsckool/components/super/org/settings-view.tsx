'use client';
import * as React from 'react';
import Link from 'next/link';
import type { EnvStatus } from './env';
import { Alert, Button, ConfirmDialog, DemoBadge, Input, PageHeader, PageSkeleton, Select, Switch, Tabs, useToast } from '@/components/ui';
import { Logo } from '@/components/layout/logo';
import { Dot, SettingRow, SettingsGroup, SimpleTable, useGuarded } from './shared';
import { modeOf } from './integrations-view';
import { APP_NAME, BRAND, PRODUCT_LABEL } from '@/config/app';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { resetDemoData, useDemo } from '@/services/mock/store';
import { saveBranding, saveOrg, savePaymentSettings, savePrivacySettings, setFeatureFlag } from '@/services/mock/actions-org';
import { inr } from '@/lib/utils';

const TABS = ['branding', 'organisation', 'application', 'flags', 'environment'] as const;
const TITLE: Record<(typeof TABS)[number], [string, string]> = {
  branding: ['Branding', 'Logo and contact details shown to candidates and staff.'],
  organisation: ['Organisation', 'Legal and contact details used on receipts, reports and messages.'],
  application: ['Application', 'Fees and refund terms. Assessment content is configured in the assessment builder.'],
  flags: ['Feature flags', 'Switch product features on or off for everyone.'],
  environment: ['Demo and production', 'What runs for real in this deployment and what is simulated.'],
};
const emailOk = (s: string) => /^\S+@\S+\.\S+$/.test(s.trim());

export function SettingsView({ env }: { env: EnvStatus }) {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const { run, busy } = useGuarded();
  const [tab, setTab] = useTab(TABS);
  const [brand, setBrand] = React.useState<{ logoUrl: string; supportPhone: string } | null>(null);
  const [org, setOrg] = React.useState<{ name: string; legalName: string; timezone: string; supportEmail: string } | null>(null);
  const [pay, setPay] = React.useState<{ fee: string; refund: string; training: string } | null>(null);
  const [reset, setReset] = React.useState(false);
  if (!db) return <PageSkeleton />;

  const s = db.settings;
  const b = brand ?? s.branding;
  const o = org ?? s.org;
  const p = pay ?? { fee: String(s.payment.assessmentFeePaise / 100), refund: String(s.payment.refundWindowHours), training: s.payment.trainingFeePaise == null ? '' : String(s.payment.trainingFeePaise / 100) };
  const brandDirty = b.logoUrl.trim() !== s.branding.logoUrl || b.supportPhone.trim() !== s.branding.supportPhone;
  const orgDirty = (Object.keys(s.org) as (keyof typeof s.org)[]).some((k) => o[k].trim() !== s.org[k]);
  const payDirty = p.fee !== String(s.payment.assessmentFeePaise / 100) || p.refund !== String(s.payment.refundWindowHours) || p.training !== (s.payment.trainingFeePaise == null ? '' : String(s.payment.trainingFeePaise / 100));

  const saveBrand = () => run('settings', 'configure', () => {
    const url = b.logoUrl.trim();
    if (url && !/^(\/[\w\-./]+|https:\/\/\S+)$/.test(url)) { toast({ tone: 'error', title: 'Check the logo address', description: 'Use a path in /public such as /logo.svg, or an https address.' }); return false; }
    if (b.supportPhone.trim() && !/^[+\d][\d\s-]{6,16}$/.test(b.supportPhone.trim())) { toast({ tone: 'error', title: 'Check the support phone number' }); return false; }
    saveBranding({ logoUrl: url, supportPhone: b.supportPhone.trim() }, actor); setBrand(null); toast({ tone: 'success', title: 'Branding saved' });
  });
  const saveOrganisation = () => run('settings', 'configure', () => {
    if (o.name.trim().length < 2 || !emailOk(o.supportEmail)) { toast({ tone: 'error', title: 'Check the values', description: 'Enter the organisation name and a valid support email.' }); return false; }
    saveOrg({ name: o.name.trim(), legalName: o.legalName.trim(), timezone: o.timezone, supportEmail: o.supportEmail.trim() }, actor);
    savePrivacySettings({ supportEmail: o.supportEmail.trim() }, undefined, actor);
    setOrg(null); toast({ tone: 'success', title: 'Organisation saved' });
  });
  const savePay = () => run('payments', 'configure', () => {
    const fee = Number(p.fee), refund = Math.round(Number(p.refund)), training = p.training.trim() === '' ? null : Number(p.training);
    if (!(fee >= 1 && fee <= 100000) || !(refund >= 0 && refund <= 720) || (training != null && !(training >= 1))) { toast({ tone: 'error', title: 'Check the values', description: 'Fee: ₹1 to ₹1,00,000. Refund window: 0 to 720 hours.' }); return false; }
    savePaymentSettings({ assessmentFeePaise: Math.round(fee * 100), refundWindowHours: refund, trainingFeePaise: training == null ? null : Math.round(training * 100) }, actor);
    setPay(null); toast({ tone: 'success', title: 'Fees saved', description: 'Applies to new registrations. Existing payments are unchanged.' });
  });
  const [title, desc] = TITLE[tab];
  const a = s.assessment;
  const simulated = env.integrations.filter((i) => env.demoMode && i.simulatedInDemo);

  return (
    <div>
      <PageHeader title={title} description={desc} actions={env.demoMode ? <DemoBadge label="Demo mode" /> : undefined} />
      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'branding', label: 'Branding' }, { value: 'organisation', label: 'Organisation' }, { value: 'application', label: 'Application' }, { value: 'flags', label: 'Feature flags' }, { value: 'environment', label: 'Demo and production' }]} />

      {tab === 'branding' && (
        <div className="space-y-4">
          <SettingsGroup title="Identity" description={`${BRAND.name}, ${BRAND.tagline}. The brand colours are fixed in the design system.`}
            footer={<><Button variant="outline" disabled={!brandDirty} onClick={() => setBrand(null)}>Discard</Button><Button variant="primary" disabled={!brandDirty} loading={busy} onClick={saveBrand} data-testid="save-branding">Save changes</Button></>}>
            <SettingRow label="Logo" hint="The official logo file was not available for this build, so a temporary wordmark is shown. Add the file to /public and enter its path here." htmlFor="br-logo">
              <Input id="br-logo" value={b.logoUrl} onChange={(e) => setBrand({ ...b, logoUrl: e.target.value })} placeholder="/finsckool-logo.svg" data-testid="logo-url" />
              <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-md border border-line">
                <div className="flex h-16 items-center justify-center bg-white"><Logo href="/super-admin/settings" logoUrl={b.logoUrl.trim() || undefined} tagline /></div>
                <div className="flex h-16 items-center justify-center bg-ink-800"><Logo href="/super-admin/settings" logoUrl={b.logoUrl.trim() || undefined} tagline invert /></div>
              </div>
              {!b.logoUrl.trim() && <p className="mt-1.5 text-[12px] text-ink-400">Temporary wordmark. Not the official logo.</p>}
            </SettingRow>
            <SettingRow label="Support phone" hint="Shown on registration and support pages. Leave empty to hide." htmlFor="br-phone" align="center"><Input id="br-phone" value={b.supportPhone} onChange={(e) => setBrand({ ...b, supportPhone: e.target.value })} placeholder="+91 ..." className="max-w-xs" /></SettingRow>
            <SettingRow label="Brand colours" hint="Yellow is reserved for primary actions, selection and progress.">
              <div className="flex flex-wrap gap-4">{[['#FBBD0D', 'Yellow'], ['#2D2D2E', 'Charcoal'], ['#FFFFFF', 'White'], ['#F7F8FA', 'Background']].map(([hex, name]) => <div key={hex} className="flex items-center gap-2"><span className="h-6 w-6 rounded border border-line" style={{ background: hex }} aria-hidden /><span className="text-[13px] text-ink-700">{name} <span className="font-mono text-[12px] text-ink-500">{hex}</span></span></div>)}</div>
            </SettingRow>
            <SettingRow label="Website" align="center"><a href={BRAND.site} target="_blank" rel="noreferrer" className="link text-[13.5px]">{BRAND.site}</a></SettingRow>
          </SettingsGroup>
        </div>
      )}

      {tab === 'organisation' && (
        <SettingsGroup title="Organisation details"
          footer={<><Button variant="outline" disabled={!orgDirty} onClick={() => setOrg(null)}>Discard</Button><Button variant="primary" disabled={!orgDirty} loading={busy} onClick={saveOrganisation} data-testid="save-org">Save changes</Button></>}>
          <SettingRow label="Organisation name" hint="Shown in the portals and in messages." htmlFor="og-name" align="center"><Input id="og-name" value={o.name} onChange={(e) => setOrg({ ...o, name: e.target.value })} data-testid="org-name" /></SettingRow>
          <SettingRow label="Legal entity name" hint="Printed on receipts. Confirm before issuing real receipts." htmlFor="og-legal" align="center"><Input id="og-legal" value={o.legalName} onChange={(e) => setOrg({ ...o, legalName: e.target.value })} /></SettingRow>
          <SettingRow label="Support email" hint="Shown to candidates and used as the reply address." htmlFor="og-email" align="center"><Input id="og-email" type="email" value={o.supportEmail} onChange={(e) => setOrg({ ...o, supportEmail: e.target.value })} /></SettingRow>
          <SettingRow label="Display time zone" hint="Times are stored in UTC and shown in this zone." htmlFor="og-tz" align="center"><Select id="og-tz" value={o.timezone} onChange={(e) => setOrg({ ...o, timezone: e.target.value })} className="max-w-xs"><option value="Asia/Kolkata">India Standard Time (Asia/Kolkata)</option></Select></SettingRow>
        </SettingsGroup>
      )}

      {tab === 'application' && (
        <div className="space-y-4">
          <SettingsGroup title="Fees and refunds" description="Amounts are stored in paise and charged in Indian Rupees. The server reads the fee; the browser never decides the amount."
            footer={<><Button variant="outline" disabled={!payDirty} onClick={() => setPay(null)}>Discard</Button><Button variant="primary" disabled={!payDirty} loading={busy} onClick={savePay} data-testid="save-fees">Save changes</Button></>}>
            <SettingRow label="Assessment fee" hint={`Currently ${inr(s.payment.assessmentFeePaise)} per candidate.`} htmlFor="ap-fee" align="center"><div className="flex items-center gap-2"><span className="text-[13.5px] text-ink-500">₹</span><Input id="ap-fee" type="number" min={1} step="1" value={p.fee} onChange={(e) => setPay({ ...p, fee: e.target.value })} className="w-32" data-testid="assessment-fee" /></div></SettingRow>
            <SettingRow label="Refund request window" hint="Hours after payment in which a candidate who has not started may ask for a refund." htmlFor="ap-refund" align="center"><div className="flex items-center gap-2"><Input id="ap-refund" type="number" min={0} max={720} value={p.refund} onChange={(e) => setPay({ ...p, refund: e.target.value })} className="w-32" /><span className="text-[13px] text-ink-500">hours</span></div></SettingRow>
            <SettingRow label="Training programme fee" hint="Leave empty until a fee is approved. Candidates then see no price for optional training." htmlFor="ap-training" align="center"><div className="flex items-center gap-2"><span className="text-[13.5px] text-ink-500">₹</span><Input id="ap-training" type="number" min={1} value={p.training} onChange={(e) => setPay({ ...p, training: e.target.value })} placeholder="Not approved" className="w-40" /></div></SettingRow>
          </SettingsGroup>
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">Application</h2><Link href="/admin/assessment-builder" className="link text-[12.5px]">Open the assessment builder</Link></div>
            <SimpleTable head={['Setting', 'Value']} rows={[
              ['Product name', `${APP_NAME} (${PRODUCT_LABEL})`], ['Default assessment', a.name], ['Format', `${a.totalQuestions} questions, ${a.durationMinutes} minutes, ${a.totalMarks} marks`],
              ['Access window', `${a.accessHours} hours after verified payment`], ['Attempts allowed', String(a.maxAttempts)], ['Result publishing', a.resultPublishing === 'IMMEDIATE' ? 'Immediately after submission' : 'After review'],
              ['Search engine indexing', 'Blocked for every route'], ['Public landing page', 'None. The root address opens candidate registration.'],
            ]} />
          </section>
        </div>
      )}

      {tab === 'flags' && (
        <SettingsGroup title="Feature flags" description="Changes apply immediately and are written to the audit log.">
          {Object.entries(s.featureFlags).map(([key, f]) => (
            <SettingRow key={key} label={f.label} hint={f.note || undefined} align="center">
              <div className="flex items-center gap-3"><Switch checked={f.on} label={f.label} disabled={busy} onChange={(v) => run('settings', 'configure', () => { setFeatureFlag(key, v, actor); toast({ tone: 'success', title: `${f.label}: ${v ? 'on' : 'off'}` }); })} /><span className="text-[13px] text-ink-700" data-testid={`flag-${key}`}>{f.on ? 'On' : 'Off'}</span>
                {(key === 'aiProctoring' || key === 'seb') && f.on && <span className="text-[12.5px] text-warning">Recorded only. This build cannot enforce it.</span>}</div>
            </SettingRow>
          ))}
        </SettingsGroup>
      )}

      {tab === 'environment' && (
        <div className="space-y-4">
          <SettingsGroup title="Deployment mode" description="Set by NEXT_PUBLIC_DEMO_MODE at build time. It cannot be changed from this portal.">
            <SettingRow label="Mode" align="center">{env.demoMode ? <Dot tone="amber">Demo mode</Dot> : <Dot tone="green">Production mode</Dot>}</SettingRow>
            <SettingRow label="Sign-in" align="center"><span className="text-[13.5px] text-ink-700">{env.demoMode ? 'Demo role selector, clearly labelled. No real credentials.' : 'Demo sign-in is disabled. Staff and candidates use the production sign-in service.'}</span></SettingRow>
            <SettingRow label="Data storage" align="center"><span className="text-[13.5px] text-ink-700">{env.demoMode ? 'Sample records in this browser (local storage). Other browsers and devices do not see them. This is not a secure database.' : 'PostgreSQL through the production data services.'}</span></SettingRow>
          </SettingsGroup>
          {env.demoMode && (
            <section className="panel overflow-hidden">
              <div className="panel-head"><h2 className="panel-title">Simulated in this build</h2><Link href="/super-admin/integrations" className="link text-[12.5px]">Integrations</Link></div>
              <SimpleTable head={['Area', 'What happens instead']} rows={[...simulated.map((i) => [<span key="l" className="font-medium text-ink-900">{i.label}</span>, i.demoBehaviour]), [<span key="s" className="font-medium text-ink-900">Staff sessions and login activity</span>, 'Sample records. Revoking a session clears the sample entry.'], [<span key="p" className="font-medium text-ink-900">Proctoring analysis</span>, 'Browser events only. No webcam or audio analysis runs.']]} />
            </section>
          )}
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">Production readiness</h2></div>
            <SimpleTable head={['Requirement', 'State', 'Variable']} rows={[
              ['Demo mode switched off', env.demoMode ? <Dot key="a" tone="amber">Still on</Dot> : <Dot key="a" tone="green">Off</Dot>, 'NEXT_PUBLIC_DEMO_MODE=false'],
              ['Unique session signing secret', env.sessionSecret ? <Dot key="b" tone="green">Set</Dot> : <Dot key="b" tone="amber">Not set</Dot>, 'SESSION_SECRET'],
              ['Database', env.database ? <Dot key="c" tone="green">Set</Dot> : <Dot key="c">Not set</Dot>, 'DATABASE_URL'],
              ['Job queue', env.redis ? <Dot key="d" tone="green">Set</Dot> : <Dot key="d">Not set</Dot>, 'REDIS_URL'],
              ...env.integrations.map((i) => { const m = modeOf(i, false); return [i.label, <Dot key={i.key} tone={m.tone}>{m.label}</Dot>, <span key="v" className="break-all font-mono text-[12px] text-ink-500">{i.vars.filter((v) => !v.optional).map((v) => v.name).join(', ')}</span>]; }),
            ]} />
          </section>
          {env.demoMode && (
            <SettingsGroup title="Demo data">
              <SettingRow label="Reset demo data" hint="Replaces everything in this browser with a fresh sample data set. Other browsers are not affected." align="center"><Button variant="outline" onClick={() => setReset(true)} data-testid="reset-demo">Reset demo data</Button></SettingRow>
            </SettingsGroup>
          )}
          <Alert tone="info">Simulated features are not production-ready. Each provider needs real credentials and an end-to-end test before launch.</Alert>
        </div>
      )}
      <ConfirmDialog open={reset} onClose={() => setReset(false)} tone="danger" title="Reset demo data?" description="All changes made in this browser are replaced with fresh sample data." confirmLabel="Reset" onConfirm={() => run('settings', 'configure', () => { resetDemoData(); toast({ tone: 'success', title: 'Demo data reset' }); })} />
    </div>
  );
}
