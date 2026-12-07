'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import type { EnvStatus, IntegrationEnv } from './env';
import { Alert, Button, DemoBadge, Drawer, PageHeader, useToast } from '@/components/ui';
import { Dot, useGuarded } from './shared';

export function modeOf(i: IntegrationEnv, demo: boolean): { tone: 'green' | 'amber' | 'grey'; label: string } {
  if (demo && i.simulatedInDemo) return { tone: 'amber', label: 'Simulated' };
  if (i.configured) return { tone: 'green', label: 'Configured' };
  return { tone: 'grey', label: 'Not configured' };
}

export function IntegrationsView({ env }: { env: EnvStatus }) {
  const router = useRouter();
  const toast = useToast();
  const { run, busy } = useGuarded();
  const [open, setOpen] = React.useState<IntegrationEnv | null>(null);
  const sim = env.integrations.filter((i) => env.demoMode && i.simulatedInDemo).length;
  const configured = env.integrations.filter((i) => i.configured).length;

  return (
    <div>
      <PageHeader title="Integrations" description="External services this platform connects to. Credentials are set as server environment variables at deployment; they are never entered, stored or shown here."
        actions={<>{env.demoMode && <DemoBadge label="Demo mode" />}<Button variant="outline" loading={busy} onClick={() => run('integrations', 'view', () => { router.refresh(); toast({ tone: 'info', title: 'Configuration re-read from the server' }); })} data-testid="recheck-integrations"><RefreshCw className="h-4 w-4" />Check again</Button></>} />
      {env.demoMode && <Alert tone="warning" className="mb-4" title="Demo mode is on">{sim} of {env.integrations.length} integrations are simulated in this build. A simulated integration does not call the provider, even when its variables are set. Set NEXT_PUBLIC_DEMO_MODE=false to use real providers.</Alert>}
      <section className="panel overflow-hidden">
        <div className="scroll-thin overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse" data-testid="integrations-table">
            <thead><tr>{['Integration', 'Used for', 'In this build', 'Environment', ''].map((h) => <th key={h} className="th border-b border-line px-4 py-2 text-left">{h}</th>)}</tr></thead>
            <tbody>
              {env.integrations.map((i) => {
                const m = modeOf(i, env.demoMode); const req = i.vars.filter((v) => !v.optional); const set = req.filter((v) => v.set).length;
                return (
                  <tr key={i.key} className="border-b border-line last:border-0 hover:bg-surface/60" data-testid={`integration-${i.key}`}>
                    <td className="td px-4 py-3 align-top"><button type="button" onClick={() => setOpen(i)} className="text-left font-medium text-ink-900 hover:underline">{i.label}</button></td>
                    <td className="td max-w-[380px] px-4 py-3 align-top text-ink-700">{i.purpose}</td>
                    <td className="td px-4 py-3 align-top"><Dot tone={m.tone}>{m.label}</Dot></td>
                    <td className="td px-4 py-3 align-top">{i.configured ? <Dot tone="green">All required variables set</Dot> : <Dot tone={set ? 'amber' : 'grey'}>{set} of {req.length} required set</Dot>}</td>
                    <td className="td px-4 py-3 text-right align-top"><Button size="sm" variant="outline" onClick={() => setOpen(i)}>Details</Button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <p className="mt-3 text-[12px] text-ink-400">{configured} of {env.integrations.length} have every required variable set. "Configured" means the variables are present on the server. It does not confirm that the provider accepted them; run an end-to-end test for each before launch.</p>

      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.label ?? ''} description={open?.purpose} width="lg">
        {open && (() => { const m = modeOf(open, env.demoMode); return (
          <div className="space-y-5">
            <dl className="divide-y divide-line rounded-md border border-line text-[13.5px]">
              <div className="flex items-center justify-between gap-4 px-3.5 py-2.5"><dt className="text-ink-500">In this build</dt><dd><Dot tone={m.tone}>{m.label}</Dot></dd></div>
              <div className="flex items-center justify-between gap-4 px-3.5 py-2.5"><dt className="text-ink-500">Required variables</dt><dd className="text-ink-900">{open.vars.filter((v) => !v.optional && v.set).length} of {open.vars.filter((v) => !v.optional).length} set</dd></div>
            </dl>
            <div>
              <h3 className="mb-1.5 text-[13px] font-medium text-ink-900">Environment variables</h3>
              <ul className="divide-y divide-line rounded-md border border-line">
                {open.vars.map((v) => (
                  <li key={v.name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3.5 py-2.5">
                    <span className="min-w-0"><span className="block break-all font-mono text-[12.5px] text-ink-900">{v.name}</span><span className="block text-[12px] text-ink-500">{v.public ? 'Public identifier, visible to the browser by design' : 'Server only, never sent to the browser'}{v.optional ? ' · optional' : ''}</span></span>
                    {v.set ? <Dot tone="green">Set</Dot> : <Dot tone={v.optional ? 'grey' : 'amber'}>Not set</Dot>}
                  </li>
                ))}
              </ul>
              <p className="mt-1.5 text-[12px] text-ink-400">Values are not readable from this portal. Change them in the hosting provider's environment settings and redeploy.</p>
            </div>
            <div><h3 className="mb-1 text-[13px] font-medium text-ink-900">{env.demoMode ? 'Behaviour in demo mode' : 'Behaviour when not configured'}</h3><p className="text-[13.5px] leading-6 text-ink-700">{open.demoBehaviour}</p></div>
            <div><h3 className="mb-1 text-[13px] font-medium text-ink-900">Before going live</h3><p className="text-[13.5px] leading-6 text-ink-700">{open.production}</p></div>
          </div>
        ); })()}
      </Drawer>
    </div>
  );
}
