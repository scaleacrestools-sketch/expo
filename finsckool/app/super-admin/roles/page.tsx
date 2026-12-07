'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import type { Role, RoleDef } from '@/types';
import { PERM_ACTIONS, PERM_MODULES } from '@/types';
import { Alert, Button, ConfirmDialog, Drawer, Field, Input, PageHeader, PageSkeleton, Select, Textarea, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Dot, RowMenu, useGuarded } from '@/components/super/org/shared';
import { ROLE_LABEL } from '@/config/permissions';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { deleteRole, saveRole } from '@/services/mock/actions-org';

const BASES: Role[] = ['ADMIN', 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER', 'SECURITY_REVIEWER', 'COUNSELLOR', 'TRAINER', 'PLACEMENT_MANAGER'];
const TOTAL = PERM_MODULES.length * PERM_ACTIONS.length;
const granted = (r: RoleDef) => Object.values(r.permissions).reduce((n, a) => n + (a?.length ?? 0), 0);
interface Form { id?: string; name: string; description: string; base: Role; copyFrom: string }

export default function RolesPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const router = useRouter();
  const { run, busy } = useGuarded();
  const [form, setForm] = React.useState<Form | null>(null);
  const [error, setError] = React.useState('');
  const [remove, setRemove] = React.useState<RoleDef | null>(null);
  if (!db) return <PageSkeleton />;

  const holders = (r: RoleDef) => db.staff.filter((s) => (r.builtIn ? s.role === r.base && !db.roles.some((x) => x.id === s.roleId && !x.builtIn) : s.roleId === r.id)).length;
  const cols: Column<RoleDef>[] = [
    { key: 'name', header: 'Role', locked: true, sort: (r) => r.name, csv: (r) => r.name, cell: (r) => <Link href={`/super-admin/permissions?role=${r.id}`} className="block" data-testid={`role-${r.id}`}><span className="block font-medium text-ink-900 hover:underline">{r.name}</span><span className="block max-w-[520px] text-[12.5px] text-ink-500">{r.description}</span></Link> },
    { key: 'type', header: 'Type', cell: (r) => (r.builtIn ? <Dot>Built-in</Dot> : <Dot tone="blue">Custom</Dot>), sort: (r) => (r.builtIn ? 0 : 1), csv: (r) => (r.builtIn ? 'Built-in' : 'Custom') },
    { key: 'portal', header: 'Portal access', cell: (r) => (r.base === 'SUPER_ADMIN' ? 'Business Control and Operations' : r.builtIn ? 'Operations' : `Operations, as ${ROLE_LABEL[r.base]}`), csv: (r) => ROLE_LABEL[r.base] },
    { key: 'perms', header: 'Permissions', align: 'right', cell: (r) => <span>{granted(r)}<span className="text-ink-400"> / {TOTAL}</span></span>, sort: granted, csv: granted },
    { key: 'users', header: 'Users', align: 'right', cell: holders, sort: holders, csv: holders },
    { key: 'actions', header: '', align: 'right', locked: true, cell: (r) => <RowMenu testid={`role-menu-${r.id}`} items={[
      { label: r.builtIn ? 'View permissions' : 'Edit permissions', onClick: () => router.push(`/super-admin/permissions?role=${r.id}`) },
      ...(r.base !== 'SUPER_ADMIN' ? [{ label: 'Duplicate as custom', onClick: () => { setError(''); setForm({ name: `${r.name} (copy)`, description: r.description, base: r.base, copyFrom: r.id }); } }] : []),
      ...(!r.builtIn ? [{ label: 'Rename', onClick: () => { setError(''); setForm({ id: r.id, name: r.name, description: r.description, base: r.base, copyFrom: '' }); } }, { label: 'Delete role', danger: true, onClick: () => setRemove(r) }] : []),
    ]} /> },
  ];
  const submit = () => form && run('employees', 'configure', () => {
    const r = saveRole({ id: form.id, name: form.name, description: form.description, base: form.base, copyFrom: form.copyFrom || undefined }, actor);
    if (!r.ok) { setError(r.reason ?? 'Could not save.'); return false; }
    toast({ tone: 'success', title: form.id ? 'Role updated' : 'Role created', description: form.id ? undefined : 'Review its permissions before assigning it.' });
    setForm(null); if (!form.id && r.id) router.push(`/super-admin/permissions?role=${r.id}`);
  });

  return (
    <div>
      <PageHeader title="Roles and permissions" description="Built-in roles are fixed. Custom roles start from a built-in role, which decides the portal sections they can open, and then narrow or extend module permissions."
        actions={<Button variant="primary" onClick={() => { setError(''); setForm({ name: '', description: '', base: 'ADMIN', copyFrom: '' }); }} data-testid="add-role"><Plus className="h-4 w-4" />New custom role</Button>} />
      <DataTable rows={db.roles} columns={cols} rowKey={(r) => r.id} search={(r) => `${r.name} ${r.description}`} searchPlaceholder="Search roles" exportName="roles" pageSize={25}
        filters={[{ key: 'type', label: 'Type', options: [{ value: 'b', label: 'Built-in' }, { value: 'c', label: 'Custom' }], get: (r) => (r.builtIn ? 'b' : 'c') }]} />
      <Alert tone="info" className="mt-4">Permissions are enforced by the server on every request. Hiding a menu item is never the control. In this preview, custom role matrices are stored in the browser; production stores them in the database and the same server check reads them.</Alert>

      <Drawer open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Rename role' : 'New custom role'}
        footer={<><Button variant="outline" onClick={() => setForm(null)}>Cancel</Button><Button variant="primary" loading={busy} onClick={submit} data-testid="save-role">{form?.id ? 'Save' : 'Create role'}</Button></>}>
        {form && (
          <div className="space-y-4">
            {error && <Alert tone="error">{error}</Alert>}
            <Field label="Role name" required htmlFor="r-name"><Input id="r-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="role-name" /></Field>
            <Field label="Description" htmlFor="r-desc"><Textarea id="r-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            {!form.id && <>
              <Field label="Portal access based on" htmlFor="r-base" hint="Decides which Operations sections the role can open. Super Admin cannot be used as a base."><Select id="r-base" value={form.base} onChange={(e) => setForm({ ...form, base: e.target.value as Role })}>{BASES.map((b) => <option key={b} value={b}>{ROLE_LABEL[b]}</option>)}</Select></Field>
              <Field label="Copy permissions from" htmlFor="r-copy"><Select id="r-copy" value={form.copyFrom} onChange={(e) => setForm({ ...form, copyFrom: e.target.value })}><option value="">The base role</option>{db.roles.filter((r) => r.base !== 'SUPER_ADMIN').map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select></Field>
            </>}
          </div>
        )}
      </Drawer>
      <ConfirmDialog open={!!remove} onClose={() => setRemove(null)} tone="danger" title={`Delete ${remove?.name ?? 'role'}?`} description="This cannot be undone. A role that users still hold cannot be deleted." confirmLabel="Delete role"
        onConfirm={() => remove && run('employees', 'configure', () => { const r = deleteRole(remove.id, actor); toast(r.ok ? { tone: 'success', title: 'Role deleted' } : { tone: 'error', title: 'Not deleted', description: r.reason }); })} />
    </div>
  );
}
