'use client';
import * as React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { DemoDB, Role, StaffUser } from '@/types';
import { Alert, Button, Checkbox, ConfirmDialog, Drawer, Field, Input, PageHeader, PageSkeleton, Select, Switch, Tabs, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Dot, RowMenu, SimpleTable, useGuarded } from '@/components/super/org/shared';
import { ROLE_LABEL } from '@/config/permissions';
import { useActor, useSession } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { assignCandidatesToStaff, resendInvite, revokeSessions, saveStaff, setStaffActive, setStaffMfa } from '@/services/mock/actions-org';
import { fmtDateTime, relTime, titleCase } from '@/lib/utils';

const TABS = ['users', 'employees'] as const;
const STAFF_ROLES: Role[] = ['SUPER_ADMIN', 'ADMIN', 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER', 'SECURITY_REVIEWER', 'COUNSELLOR', 'TRAINER', 'PLACEMENT_MANAGER'];
const roleName = (db: DemoDB, u: StaffUser) => db.roles.find((r) => r.id === u.roleId && !r.builtIn)?.name ?? ROLE_LABEL[u.role];
const teamName = (db: DemoDB, u: StaffUser) => db.teams.find((t) => t.id === u.teamId || t.memberIds.includes(u.id))?.name;
const statusOf = (u: StaffUser): { tone: 'green' | 'amber' | 'grey'; label: string } => (!u.active ? { tone: 'grey', label: 'Deactivated' } : u.invited && !u.lastLogin ? { tone: 'amber', label: 'Invited' } : { tone: 'green', label: 'Active' });

interface Form { id?: string; name: string; email: string; roleKey: string; teamId: string; mfa: boolean; restrictToAssigned: boolean; invite: boolean }
const blank: Form = { name: '', email: '', roleKey: 'ADMIN', teamId: '', mfa: true, restrictToAssigned: false, invite: true };

export default function AdminUsersPage() {
  const db = useDemo();
  const actor = useActor();
  const { session } = useSession();
  const toast = useToast();
  const { run, busy } = useGuarded();
  const [tab, setTab] = useTab(TABS);
  const [form, setForm] = React.useState<Form | null>(null);
  const [error, setError] = React.useState('');
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [panel, setPanel] = React.useState('access');
  const [confirm, setConfirm] = React.useState<{ kind: 'deactivate' | 'revoke'; user: StaffUser } | null>(null);
  const [picked, setPicked] = React.useState<string[] | null>(null);
  const [candQ, setCandQ] = React.useState('');
  if (!db) return <PageSkeleton />;

  // Employer contacts sign in to the employer portal and are managed with their company, not here.
  const staff = db.staff.filter((s) => s.role !== 'EMPLOYER' && s.role !== 'STUDENT');
  const user = staff.find((s) => s.id === openId) ?? null;
  const actionsBy = (u: StaffUser) => db.audit.filter((a) => a.actor === u.name);
  const loginsOf = (u: StaffUser) => db.accessLogs.filter((a) => a.actor === u.name || a.actor === u.email);
  const assignedTo = (u: StaffUser) => u.assignedStudentIds ?? (db.counsellors.some((c) => c.id === u.id) ? db.students.filter((s) => s.counsellorId === u.id).map((s) => s.id) : []);
  const roleOptions = [...STAFF_ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] })), ...db.roles.filter((r) => !r.builtIn).map((r) => ({ value: r.id, label: `${r.name} (custom)` }))];

  const edit = (u: StaffUser) => { setError(''); setForm({ id: u.id, name: u.name, email: u.email, roleKey: u.roleId && db.roles.some((r) => r.id === u.roleId && !r.builtIn) ? u.roleId : u.role, teamId: db.teams.find((t) => t.id === u.teamId || t.memberIds.includes(u.id))?.id ?? '', mfa: u.mfa, restrictToAssigned: !!u.restrictToAssigned, invite: false }); };
  const submit = async () => {
    if (!form) return;
    if (form.name.trim().length < 2) return setError('Enter the full name.');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Enter a valid work email address.');
    const custom = db.roles.find((r) => r.id === form.roleKey && !r.builtIn);
    await run('employees', form.id ? 'edit' : 'create', () => {
      const r = saveStaff({ id: form.id, name: form.name, email: form.email, role: custom ? custom.base : (form.roleKey as Role), roleId: custom?.id, teamId: form.teamId || undefined, mfa: form.mfa, restrictToAssigned: form.restrictToAssigned, invited: form.invite }, actor);
      if (!r.ok) { setError(r.reason ?? 'Could not save.'); return false; }
      toast({ tone: 'success', title: form.id ? 'User updated' : form.invite ? 'Invitation recorded' : 'User created', description: form.id ? undefined : 'Demo: no email is sent. In production the invite link is emailed and expires after 72 hours.' });
      setForm(null);
    });
  };
  const toggleActive = (u: StaffUser, active: boolean) => run('employees', 'edit', () => {
    const r = setStaffActive(u.id, active, actor);
    toast(r.ok ? { tone: 'success', title: active ? 'User reactivated' : 'User deactivated', description: active ? undefined : 'Open sessions were ended.' } : { tone: 'error', title: 'Not changed', description: r.reason });
  });
  const doRevoke = (u: StaffUser) => run('employees', 'configure', () => { const n = revokeSessions(u.id, actor); toast({ tone: 'success', title: n ? `${n} session${n === 1 ? '' : 's'} revoked` : 'No open sessions', description: 'Demo: this clears the listed sessions. In production the server deletes the session records.' }); });

  const actionCell = (u: StaffUser) => <RowMenu items={[
    { label: 'Open', onClick: () => { setPanel('access'); setOpenId(u.id); } },
    { label: 'Edit details', onClick: () => edit(u) },
    { label: 'Assign candidates', onClick: () => { setPanel('candidates'); setOpenId(u.id); } },
    ...(u.invited && !u.lastLogin && u.active ? [{ label: 'Resend invite', onClick: () => { run('employees', 'create', () => { resendInvite(u.id, actor); toast({ tone: 'success', title: 'Invite recorded again', description: 'Demo: no email is sent.' }); }); } }] : []),
    { label: 'Revoke sessions', onClick: () => setConfirm({ kind: 'revoke', user: u }) },
    u.active ? { label: 'Deactivate', danger: true, onClick: () => setConfirm({ kind: 'deactivate', user: u }) } : { label: 'Reactivate', onClick: () => { toggleActive(u, true); } },
  ]} testid={`user-menu-${u.id}`} />;

  const nameCell = (u: StaffUser) => (
    <button type="button" onClick={() => { setPanel('access'); setOpenId(u.id); }} className="block min-w-0 text-left" data-testid={`user-${u.id}`}>
      <span className="block truncate font-medium text-ink-900 hover:underline">{u.name}{session?.email === u.email && <span className="ml-1.5 font-normal text-ink-400">(you)</span>}</span>
      <span className="block truncate text-[12.5px] text-ink-500">{u.email}</span>
    </button>
  );
  const userCols: Column<StaffUser>[] = [
    { key: 'name', header: 'User', cell: nameCell, sort: (u) => u.name, csv: (u) => u.name, locked: true },
    { key: 'email', header: 'Email', cell: (u) => u.email, csv: (u) => u.email, defaultHidden: true },
    { key: 'role', header: 'Role', cell: (u) => roleName(db, u), sort: (u) => roleName(db, u), csv: (u) => roleName(db, u) },
    { key: 'status', header: 'Status', cell: (u) => { const s = statusOf(u); return <Dot tone={s.tone}>{s.label}</Dot>; }, sort: (u) => statusOf(u).label, csv: (u) => statusOf(u).label },
    { key: 'mfa', header: 'MFA', cell: (u) => (u.mfa ? (u.invited && !u.lastLogin ? <Dot tone="amber">Required at first sign-in</Dot> : <Dot tone="green">Enrolled</Dot>) : <Dot tone="amber">Not enrolled</Dot>), sort: (u) => (u.mfa ? 1 : 0), csv: (u) => (u.mfa ? 'Enrolled' : 'Not enrolled') },
    { key: 'sessions', header: 'Sessions', align: 'right', cell: (u) => u.sessions?.length ?? 0, sort: (u) => u.sessions?.length ?? 0, csv: (u) => u.sessions?.length ?? 0 },
    { key: 'last', header: 'Last sign-in', cell: (u) => (u.lastLogin ? <span title={fmtDateTime(u.lastLogin)}>{relTime(u.lastLogin)}</span> : <span className="text-ink-400">Never</span>), sort: (u) => u.lastLogin ?? '', csv: (u) => u.lastLogin ?? '' },
    { key: 'actions', header: '', align: 'right', cell: actionCell, locked: true },
  ];
  const empCols: Column<StaffUser>[] = [
    { key: 'name', header: 'Employee', cell: nameCell, sort: (u) => u.name, csv: (u) => u.name, locked: true },
    { key: 'team', header: 'Team', cell: (u) => teamName(db, u) ?? <span className="text-ink-400">No team</span>, sort: (u) => teamName(db, u) ?? '', csv: (u) => teamName(db, u) ?? '' },
    { key: 'role', header: 'Role', cell: (u) => roleName(db, u), sort: (u) => roleName(db, u), csv: (u) => roleName(db, u) },
    { key: 'scope', header: 'Data access', cell: (u) => (u.role === 'SUPER_ADMIN' ? 'Organisation' : u.restrictToAssigned ? 'Assigned only' : 'Role scope'), csv: (u) => (u.restrictToAssigned ? 'Assigned only' : 'Role scope') },
    { key: 'assigned', header: 'Assigned', align: 'right', cell: (u) => assignedTo(u).length, sort: (u) => assignedTo(u).length, csv: (u) => assignedTo(u).length },
    { key: 'actions30', header: 'Actions', align: 'right', cell: (u) => actionsBy(u).length, sort: (u) => actionsBy(u).length, csv: (u) => actionsBy(u).length },
    { key: 'lastAction', header: 'Last action', cell: (u) => { const a = actionsBy(u)[0]; return a ? <span title={fmtDateTime(a.at)}><span className="block max-w-[190px] truncate">{titleCase(a.action)}</span><span className="block text-[12px] text-ink-500">{relTime(a.at)}</span></span> : <span className="text-ink-400">None</span>; }, sort: (u) => actionsBy(u)[0]?.at ?? '' },
    { key: 'actions', header: '', align: 'right', cell: actionCell, locked: true },
  ];
  const filters = [
    { key: 'role', label: 'Role', options: STAFF_ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] })), get: (u: StaffUser) => u.role },
    { key: 'status', label: 'Status', options: ['Active', 'Invited', 'Deactivated'].map((v) => ({ value: v, label: v })), get: (u: StaffUser) => statusOf(u).label },
    { key: 'mfa', label: 'MFA', options: [{ value: 'yes', label: 'Enrolled' }, { value: 'no', label: 'Not enrolled' }], get: (u: StaffUser) => (u.mfa ? 'yes' : 'no') },
  ];
  const noMfa = staff.filter((s) => s.active && !s.mfa).length;
  const cands = user ? db.students.filter((s) => !candQ.trim() || `${s.name} ${s.id} ${s.email}`.toLowerCase().includes(candQ.trim().toLowerCase())) : [];
  const sel = picked ?? (user ? assignedTo(user) : []);

  return (
    <div>
      <PageHeader title={tab === 'users' ? 'Admin users' : 'Employees'} description={tab === 'users' ? 'Accounts that can sign in to the Operations and Business Control portals. Every change is checked on the server and written to the audit log.' : 'Team, data access, assigned candidates and logged actions for each employee.'}
        actions={<Button variant="primary" onClick={() => { setError(''); setForm(blank); }} data-testid="add-user"><Plus className="h-4 w-4" />Add user</Button>} />
      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'users', label: 'Accounts', count: staff.length }, { value: 'employees', label: 'Employees' }]} />
      {tab === 'users' && db.settings.security.mfaRequiredForStaff && noMfa > 0 && <Alert tone="warning" className="mb-4">{noMfa} active user{noMfa === 1 ? ' has' : 's have'} not enrolled in MFA although it is required for staff.</Alert>}
      {tab === 'users'
        ? <DataTable rows={staff} columns={userCols} rowKey={(u) => u.id} search={(u) => `${u.name} ${u.email} ${roleName(db, u)}`} searchPlaceholder="Search name, email or role" filters={filters} exportName="admin-users" storageKey="sa-admin-users" initialSort={{ key: 'name', dir: 'asc' }} />
        : <DataTable rows={staff} columns={empCols} rowKey={(u) => u.id} search={(u) => `${u.name} ${u.email} ${teamName(db, u) ?? ''}`} searchPlaceholder="Search name or team" filters={[filters[0], { key: 'team', label: 'Team', options: db.teams.map((t) => ({ value: t.name, label: t.name })), get: (u: StaffUser) => teamName(db, u) }]} exportName="employees" storageKey="sa-employees" initialSort={{ key: 'name', dir: 'asc' }} />}
      <p className="mt-3 text-[12px] text-ink-400">Sample accounts. Demo sign-in uses the role selector on the login page; these records are not credentials.</p>

      <Drawer open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit user' : 'Add user'} description={form?.id ? form.email : 'Create the account now or record an invitation.'}
        footer={<><Button variant="outline" onClick={() => setForm(null)}>Cancel</Button><Button variant="primary" loading={busy} onClick={submit} data-testid="save-user">{form?.id ? 'Save changes' : form?.invite ? 'Send invite' : 'Create user'}</Button></>}>
        {form && (
          <div className="space-y-4">
            {error && <Alert tone="error">{error}</Alert>}
            <Field label="Full name" required htmlFor="u-name"><Input id="u-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="user-name" /></Field>
            <Field label="Work email" required htmlFor="u-email"><Input id="u-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="user-email" /></Field>
            <Field label="Role" htmlFor="u-role" hint="Custom roles are managed under Roles and Permissions."><Select id="u-role" value={form.roleKey} onChange={(e) => setForm({ ...form, roleKey: e.target.value })} data-testid="user-role">{roleOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select></Field>
            <Field label="Team" htmlFor="u-team"><Select id="u-team" value={form.teamId} onChange={(e) => setForm({ ...form, teamId: e.target.value })}><option value="">No team</option>{db.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select></Field>
            <div className="divide-y divide-line rounded-md border border-line">
              <ToggleRow label="Require MFA" hint="The user must enrol an authenticator before the next sign-in." checked={form.mfa} onChange={(v) => setForm({ ...form, mfa: v })} />
              <ToggleRow label="Restrict to assigned candidates" hint="The user sees only candidates assigned to them." checked={form.restrictToAssigned} onChange={(v) => setForm({ ...form, restrictToAssigned: v })} />
              {!form.id && <ToggleRow label="Send as invitation" hint="Off creates the account immediately without an invite." checked={form.invite} onChange={(v) => setForm({ ...form, invite: v })} />}
            </div>
          </div>
        )}
      </Drawer>

      <Drawer open={!!user} onClose={() => { setOpenId(null); setPicked(null); setCandQ(''); }} width="lg" title={user?.name ?? ''} description={user ? `${user.email} · ${roleName(db, user)}` : undefined}
        footer={user && panel === 'candidates' ? <><Button variant="outline" onClick={() => setPicked(null)} disabled={!picked}>Reset</Button><Button variant="primary" loading={busy} disabled={!picked} onClick={() => run('candidates', 'assign', () => { assignCandidatesToStaff(user.id, sel, actor); setPicked(null); toast({ tone: 'success', title: 'Assignment saved', description: `${sel.length} candidate${sel.length === 1 ? '' : 's'} assigned to ${user.name}.` }); })} data-testid="save-assignment">Save assignment</Button></> : undefined}>
        {user && (
          <div>
            <Tabs className="mb-4" value={panel} onChange={setPanel} tabs={[{ value: 'access', label: 'Access' }, { value: 'candidates', label: 'Candidates', count: assignedTo(user).length }, { value: 'sessions', label: 'Sessions', count: user.sessions?.length ?? 0 }, { value: 'logins', label: 'Login activity' }, { value: 'actions', label: 'Actions' }]} />
            {panel === 'access' && (
              <div className="space-y-4">
                <dl className="divide-y divide-line rounded-md border border-line text-[13.5px]">
                  {([['Status', (() => { const s = statusOf(user); return <Dot tone={s.tone}>{s.label}</Dot>; })()], ['Role', <span key="r">{roleName(db, user)} <Link href={`/super-admin/permissions?role=${user.roleId && db.roles.some((r) => r.id === user.roleId) ? user.roleId : `role_${user.role.toLowerCase()}`}`} className="link ml-1">View permissions</Link></span>], ['Team', teamName(db, user) ?? 'No team'], ['Data access', user.role === 'SUPER_ADMIN' ? 'Organisation' : user.restrictToAssigned ? 'Assigned candidates only' : 'All candidates in role scope'], ['Last sign-in', user.lastLogin ? fmtDateTime(user.lastLogin) : 'Never']] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="flex items-center justify-between gap-4 px-3.5 py-2.5"><dt className="text-ink-500">{k}</dt><dd className="text-right text-ink-900">{v}</dd></div>)}
                </dl>
                <div className="divide-y divide-line rounded-md border border-line">
                  <ToggleRow label="MFA required" hint={user.mfa ? 'Authenticator enrolled.' : 'Not enrolled. Turning this on forces enrolment at next sign-in.'} checked={user.mfa} onChange={(v) => run('employees', 'configure', () => { setStaffMfa(user.id, v, actor); toast({ tone: 'success', title: v ? 'MFA required' : 'MFA reset' }); })} />
                  <ToggleRow label="Account active" hint="Deactivating ends all sessions and blocks sign-in. Records and audit history are kept." checked={user.active} onChange={(v) => (v ? toggleActive(user, true) : setConfirm({ kind: 'deactivate', user }))} />
                </div>
                <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => edit(user)}>Edit details</Button><Button variant="outline" onClick={() => setConfirm({ kind: 'revoke', user })}>Revoke sessions</Button></div>
              </div>
            )}
            {panel === 'candidates' && (
              <div>
                <p className="mb-3 text-[13px] text-ink-500">{user.restrictToAssigned ? 'This user sees only the candidates ticked here.' : 'This user is not restricted to assigned candidates. Assignment still drives their work queue.'}</p>
                <Input value={candQ} onChange={(e) => setCandQ(e.target.value)} placeholder="Search candidates" className="field-sm mb-2" aria-label="Search candidates" />
                <div className="mb-2 flex items-center justify-between text-[12.5px] text-ink-500"><span>{sel.length} selected of {db.students.length}</span><span className="flex gap-3"><button type="button" className="link" onClick={() => setPicked([...new Set([...sel, ...cands.map((c) => c.id)])])}>Select shown</button><button type="button" className="link" onClick={() => setPicked([])}>Clear</button></span></div>
                <ul className="scroll-thin max-h-[52vh] divide-y divide-line overflow-y-auto rounded-md border border-line">
                  {cands.slice(0, 200).map((s) => (
                    <li key={s.id}><label className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-surface"><Checkbox checked={sel.includes(s.id)} onChange={(e) => setPicked(e.target.checked ? [...sel, s.id] : sel.filter((x) => x !== s.id))} /><span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] text-ink-900">{s.name}</span><span className="block truncate text-[12px] text-ink-500">{s.id} · {s.email}</span></span></label></li>
                  ))}
                  {cands.length === 0 && <li className="px-3 py-6 text-center text-[13px] text-ink-500">No candidates match.</li>}
                </ul>
              </div>
            )}
            {panel === 'sessions' && (
              <div className="space-y-3">
                <SimpleTable className="rounded-md border border-line" head={['Device', 'Location', 'Started']} empty="No open sessions." rows={(user.sessions ?? []).map((s) => [s.device, s.location, fmtDateTime(s.at)])} />
                <Button variant="outline" disabled={!user.sessions?.length} onClick={() => setConfirm({ kind: 'revoke', user })} data-testid="revoke-sessions">Revoke all sessions</Button>
                <p className="text-[12px] text-ink-400">Sample session records. In production these are server-side sessions.</p>
              </div>
            )}
            {panel === 'logins' && <SimpleTable className="rounded-md border border-line" head={['When', 'Event', 'Detail']} empty="No sign-in events recorded." rows={loginsOf(user).map((l) => [fmtDateTime(l.at), <Dot key="e" tone={l.event === 'LOGIN' ? 'green' : l.event === 'LOGOUT' ? 'grey' : 'red'}>{titleCase(l.event)}</Dot>, l.detail])} />}
            {panel === 'actions' && <SimpleTable className="rounded-md border border-line" head={['When', 'Action', 'Record', 'Detail']} empty="No actions recorded for this user." rows={actionsBy(user).slice(0, 60).map((a) => [<span key="w" className="whitespace-nowrap">{fmtDateTime(a.at)}</span>, titleCase(a.action), a.entity.replace(/_/g, ' '), <span key="d" className="break-words text-ink-500">{a.detail ?? ''}</span>])} />}
          </div>
        )}
      </Drawer>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} tone={confirm?.kind === 'deactivate' ? 'danger' : 'dark'}
        title={confirm?.kind === 'deactivate' ? `Deactivate ${confirm.user.name}?` : `Revoke sessions for ${confirm?.user.name ?? ''}?`}
        description={confirm?.kind === 'deactivate' ? 'They will be signed out and unable to sign in. Their records and audit history are kept.' : 'They will be signed out on every device and must sign in again.'}
        confirmLabel={confirm?.kind === 'deactivate' ? 'Deactivate' : 'Revoke sessions'}
        onConfirm={() => { if (!confirm) return; if (confirm.kind === 'deactivate') toggleActive(confirm.user, false); else doRevoke(confirm.user); }} />
    </div>
  );
}

function ToggleRow({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <div className="flex items-center justify-between gap-4 px-3.5 py-3"><div className="min-w-0"><p className="text-[13.5px] font-medium text-ink-900">{label}</p>{hint && <p className="text-[12.5px] text-ink-500">{hint}</p>}</div><Switch checked={checked} onChange={onChange} label={label} /></div>;
}
