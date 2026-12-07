'use client';
import * as React from 'react';
import { Check, Minus } from 'lucide-react';
import { PERM_ACTIONS, PERM_MODULES } from '@/types';
import { Alert, DefList, PageHeader, PageSkeleton, Section, StatusBadge, Tabs } from '@/components/ui';
import { useSession } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { ACTION_LABEL, BUILTIN_PERMISSIONS, MODULE_LABEL, ROLE_DESCRIPTION, ROLE_LABEL } from '@/config/permissions';
import { fmtDateTime } from '@/lib/utils';

const TABS = ['profile', 'permissions'] as const;

export default function AdminProfilePage() {
  const db = useDemo();
  const { session } = useSession();
  const [tab, setTab] = useTab(TABS);
  if (!db || !session) return <PageSkeleton />;

  const staff = db.staff.find((u) => u.email === session.email) ?? db.staff.find((u) => u.role === session.role);
  const team = db.teams.find((t) => t.id === staff?.teamId);
  // The signed session decides the role. A custom role only applies when its base role matches the session.
  const custom = db.roles.find((r) => r.id === staff?.roleId && r.base === session.role);
  const matrix = custom?.permissions ?? BUILTIN_PERMISSIONS[session.role];
  const granted = PERM_MODULES.reduce((n, m) => n + (matrix[m]?.length ?? 0), 0);
  const mine = db.audit.filter((a) => a.actor === session.name).slice(0, 12);

  return (
    <div>
      <PageHeader title={tab === 'permissions' ? 'Assigned Permissions' : 'My Profile'} description={tab === 'permissions' ? 'What your role can do in each module. Permissions are assigned by a Super Admin and enforced on the server.' : 'Your staff account in the Operations portal.'} />
      <Tabs className="mb-5" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'profile', label: 'Profile' }, { value: 'permissions', label: 'Assigned permissions', count: granted }]} />

      {tab === 'profile' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Section title="Account">
            <DefList items={[
              ['Name', session.name], ['Email', session.email], ['Role', custom?.name ?? ROLE_LABEL[session.role]], ['Team', team?.name ?? 'Not assigned'],
              ['Status', <StatusBadge key="s" status={staff?.active === false ? 'INACTIVE' : 'ACTIVE'} />], ['Multi-factor authentication', staff?.mfa ? 'Enabled' : 'Not enabled'],
              ['Candidate access', staff?.restrictToAssigned ? 'Assigned candidates only' : 'All candidates'], ['Last sign-in', staff?.lastLogin ? fmtDateTime(staff.lastLogin) : 'This session'],
              ['Session expires', fmtDateTime(new Date(session.exp * (session.exp < 1e12 ? 1000 : 1)).toISOString())],
            ]} />
            <p className="mt-3 text-[12.5px] text-ink-500">{ROLE_DESCRIPTION[session.role]} Account details, role and team are changed by a Super Admin.</p>
          </Section>
          <Section flush title="Your recent actions" description="From the audit log. Entries cannot be edited or removed.">
            {mine.length === 0 ? <p className="px-4 py-6 text-center text-[13px] text-ink-500">You have not made any recorded changes in this workspace.</p> : (
              <div className="scroll-thin overflow-x-auto"><table className="w-full text-left"><thead><tr><th className="th">Time</th><th className="th">Action</th><th className="th">Detail</th></tr></thead>
                <tbody className="divide-y divide-line">{mine.map((a) => <tr key={a.id}><td className="td whitespace-nowrap text-ink-500">{fmtDateTime(a.at)}</td><td className="td whitespace-nowrap text-ink-900">{a.action.replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase())}</td><td className="td"><span className="block max-w-[260px] truncate text-ink-500" title={a.detail}>{a.detail ?? a.entityId ?? '—'}</span></td></tr>)}</tbody></table></div>
            )}
          </Section>
          <Alert tone="info" title="Demo sign-in" className="lg:col-span-2">This preview signs staff in with a labelled role selector. Production uses individual staff accounts with passwords and multi-factor authentication, and the role selector is disabled.</Alert>
        </div>
      )}

      {tab === 'permissions' && (
        <Section flush title={`${custom?.name ?? ROLE_LABEL[session.role]} permissions`} description="Read only. Ask a Super Admin to change your role if you need different access.">
          <div className="scroll-thin overflow-x-auto" data-testid="permission-matrix">
            <table className="w-full text-left">
              <thead><tr><th className="th">Module</th>{PERM_ACTIONS.map((a) => <th key={a} className="th text-center">{ACTION_LABEL[a]}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">
                {PERM_MODULES.map((m) => { const none = !matrix[m]?.length; return (
                  <tr key={m}>
                    <td className="td whitespace-nowrap"><span className={none ? 'text-ink-400' : 'font-medium text-ink-900'}>{MODULE_LABEL[m]}</span>{none && <span className="ml-2 text-[11.5px] text-ink-400">No access</span>}</td>
                    {PERM_ACTIONS.map((a) => { const ok = !!matrix[m]?.includes(a); return <td key={a} className="td text-center" data-allowed={ok}>{ok ? <Check className="mx-auto h-4 w-4 text-ink-900" aria-label="Allowed" /> : <Minus className="mx-auto h-3.5 w-3.5 text-ink-300" aria-label="Not allowed" />}</td>; })}
                  </tr>
                ); })}
              </tbody>
            </table>
          </div>
        </Section>
      )}
    </div>
  );
}
