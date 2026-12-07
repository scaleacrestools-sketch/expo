'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Check, Lock, Minus } from 'lucide-react';
import type { PermAction, PermMatrix, PermModule } from '@/types';
import { PERM_ACTIONS, PERM_MODULES } from '@/types';
import { Button, PageHeader, PageSkeleton, buttonClass, useToast } from '@/components/ui';
import { Dot, SimpleTable, useGuarded } from '@/components/super/org/shared';
import { ACTION_LABEL, MODULE_LABEL, ROLE_LABEL } from '@/config/permissions';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { setRolePermissions } from '@/services/mock/actions-org';
import { cn, fmtDateTime } from '@/lib/utils';

const MODULE_HINT: Record<PermModule, string> = {
  candidates: 'Profiles, registrations, assignment', assessments: 'Configuration, attempts, publishing', questions: 'Question bank and drafts', payments: 'Transactions and receipts',
  refunds: 'Refund decisions', security_evidence: 'Proctoring events and reviews', crm: 'Pipeline, counselling, follow-ups', reports: 'Results and career reports',
  settings: 'Organisation and application settings', integrations: 'Provider connections', employees: 'Users, roles and teams',
};
const same = (a: PermMatrix, b: PermMatrix) => PERM_MODULES.every((m) => PERM_ACTIONS.every((x) => !!a[m]?.includes(x) === !!b[m]?.includes(x)));

export default function PermissionsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const { run, busy } = useGuarded();
  const params = useSearchParams(); const router = useRouter(); const pathname = usePathname();
  const [draft, setDraft] = React.useState<{ id: string; m: PermMatrix } | null>(null);
  if (!db) return <PageSkeleton />;

  const role = db.roles.find((r) => r.id === params.get('role')) ?? db.roles.find((r) => r.base === 'ADMIN') ?? db.roles[0];
  const matrix = draft?.id === role.id ? draft.m : role.permissions;
  const dirty = draft?.id === role.id && !same(draft.m, role.permissions);
  const editable = !role.builtIn;
  const pick = (id: string) => { if (dirty && !window.confirm('Discard unsaved permission changes?')) return; setDraft(null); router.replace(`${pathname}?role=${id}`, { scroll: false }); };
  const set = (m: PermModule, a: PermAction, on: boolean) => {
    const cur = new Set(matrix[m] ?? []);
    if (on) { cur.add(a); if (a !== 'view') cur.add('view'); } else { cur.delete(a); if (a === 'view') cur.clear(); }
    setDraft({ id: role.id, m: { ...matrix, [m]: PERM_ACTIONS.filter((x) => cur.has(x)) } });
  };
  const setRow = (m: PermModule, on: boolean) => setDraft({ id: role.id, m: { ...matrix, [m]: on ? [...PERM_ACTIONS] : [] } });
  const save = () => run('employees', 'configure', () => {
    const r = setRolePermissions(role.id, matrix, actor);
    toast(r.ok ? { tone: 'success', title: 'Permissions saved', description: `${role.name} updated. The change is in the audit log.` } : { tone: 'error', title: 'Not saved', description: r.reason });
    if (r.ok) setDraft(null);
  });
  const holders = db.staff.filter((s) => (role.builtIn ? s.role === role.base && !db.roles.some((x) => x.id === s.roleId && !x.builtIn) : s.roleId === role.id));
  const denied = db.accessLogs.filter((a) => a.event === 'PERMISSION_DENIED').slice(0, 8);
  const count = (m: PermMatrix) => Object.values(m).reduce((n, a) => n + (a?.length ?? 0), 0);

  return (
    <div>
      <PageHeader title="Access management" description="What each role may do in each module. The server checks this matrix before any privileged change; the interface only mirrors it."
        actions={<Link href="/super-admin/roles" className={buttonClass('outline')}>Manage roles</Link>} />
      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Roles" className="panel self-start overflow-hidden">
          <p className="border-b border-line bg-surface px-3.5 py-2 text-[12px] font-medium text-ink-500">Roles</p>
          <ul className="scroll-thin flex gap-1 overflow-x-auto p-1.5 lg:block lg:space-y-0.5">
            {db.roles.map((r) => (
              <li key={r.id} className="shrink-0"><button type="button" onClick={() => pick(r.id)} aria-current={r.id === role.id} data-testid={`perm-role-${r.id}`}
                className={cn('flex w-full items-center justify-between gap-3 whitespace-nowrap rounded px-2.5 py-1.5 text-left text-[13.5px]', r.id === role.id ? 'bg-surface-2 font-medium text-ink-900' : 'text-ink-700 hover:bg-surface')}>
                <span className="truncate">{r.name}</span>{r.builtIn ? <Lock className="h-3 w-3 shrink-0 text-ink-300" aria-label="Built-in" /> : <span className="shrink-0 text-[11.5px] text-ink-400">Custom</span>}
              </button></li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-4">
          <section className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold text-ink-900">{role.name}</h2>
                <p className="mt-0.5 text-[12.5px] text-ink-500">{role.builtIn ? 'Built-in role. Read-only.' : `Custom role. Portal access as ${ROLE_LABEL[role.base]}.`} {count(matrix)} of {PERM_MODULES.length * PERM_ACTIONS.length} permissions granted. {holders.length} user{holders.length === 1 ? '' : 's'}.</p>
              </div>
              {editable && <div className="flex items-center gap-2">{dirty && <span className="text-[12.5px] text-ink-500">Unsaved changes</span>}<Button variant="outline" disabled={!dirty} onClick={() => setDraft(null)}>Discard</Button><Button variant="primary" disabled={!dirty} loading={busy} onClick={save} data-testid="save-permissions">Save permissions</Button></div>}
            </div>
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse" data-testid="permission-matrix">
                <thead><tr><th className="th border-b border-line px-4 py-2 text-left">Module</th>{PERM_ACTIONS.map((a) => <th key={a} className="th w-[76px] border-b border-line px-1 py-2 text-center">{ACTION_LABEL[a]}</th>)}{editable && <th className="th w-[64px] border-b border-line px-2 py-2 text-right">Row</th>}</tr></thead>
                <tbody>
                  {PERM_MODULES.map((m) => {
                    const all = PERM_ACTIONS.every((a) => matrix[m]?.includes(a));
                    return (
                      <tr key={m} className="border-b border-line last:border-0 hover:bg-surface/60">
                        <th scope="row" className="px-4 py-2.5 text-left font-normal"><span className="block text-[13.5px] font-medium text-ink-900">{MODULE_LABEL[m]}</span><span className="block text-[12px] text-ink-500">{MODULE_HINT[m]}</span></th>
                        {PERM_ACTIONS.map((a) => {
                          const on = !!matrix[m]?.includes(a);
                          return (
                            <td key={a} className="px-1 py-2 text-center">
                              {editable
                                ? <input type="checkbox" checked={on} onChange={(e) => set(m, a, e.target.checked)} aria-label={`${ACTION_LABEL[a]} ${MODULE_LABEL[m]}`} className="h-4 w-4 rounded-sm border-line-strong accent-[#171717]" data-testid={`perm-${m}-${a}`} />
                                : on ? <Check className="mx-auto h-4 w-4 text-ink-900" aria-label="Allowed" /> : <Minus className="mx-auto h-3.5 w-3.5 text-ink-300" aria-label="Not allowed" />}
                            </td>
                          );
                        })}
                        {editable && <td className="px-2 py-2 text-right"><button type="button" className="link text-[12.5px]" onClick={() => setRow(m, !all)}>{all ? 'None' : 'All'}</button></td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="border-t border-line bg-surface px-4 py-2.5 text-[12.5px] text-ink-500">{editable ? 'Granting any action also grants View. Removing View removes every action in that module.' : 'To change these, duplicate the role as a custom role under Manage roles.'}</p>
          </section>

          <div className="grid gap-4 xl:grid-cols-2">
            <section className="panel overflow-hidden">
              <div className="panel-head"><h2 className="panel-title">Users with this role</h2></div>
              <SimpleTable head={['User', 'Status', 'Data access']} empty="No users hold this role." rows={holders.map((u) => [<span key="n"><span className="block text-ink-900">{u.name}</span><span className="block text-[12px] text-ink-500">{u.email}</span></span>, u.active ? <Dot key="s" tone="green">Active</Dot> : <Dot key="s">Deactivated</Dot>, u.role === 'SUPER_ADMIN' ? 'Organisation' : u.restrictToAssigned ? 'Assigned only' : 'Role scope'])} />
            </section>
            <section className="panel overflow-hidden">
              <div className="panel-head"><h2 className="panel-title">Recently refused</h2><Link href="/super-admin/security?tab=access" className="link text-[12.5px]">Access logs</Link></div>
              <SimpleTable head={['When', 'User', 'Attempt']} empty="No refused actions recorded." rows={denied.map((d) => [<span key="w" className="whitespace-nowrap">{fmtDateTime(d.at)}</span>, <span key="u"><span className="block text-ink-900">{d.actor}</span><span className="block text-[12px] text-ink-500">{d.role}</span></span>, d.detail])} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
