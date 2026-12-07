'use client';
import * as React from 'react';
import { Plus } from 'lucide-react';
import type { Counsellor, Team } from '@/types';
import { Alert, Button, Checkbox, ConfirmDialog, Drawer, Field, Input, PageHeader, PageSkeleton, Select, Switch, Tabs, Textarea, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Dot, RowMenu, useGuarded } from '@/components/super/org/shared';
import { ROLE_LABEL } from '@/config/permissions';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { deleteTeam, saveCounsellor, saveTeam } from '@/services/mock/actions-org';
import { fmtDateTime } from '@/lib/utils';

const TABS = ['teams', 'counsellors'] as const;
interface TeamForm { id?: string; name: string; purpose: string; leadId: string; memberIds: string[] }
interface CForm { id?: string; name: string; email: string; active: boolean }

export default function TeamsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const { run, busy } = useGuarded();
  const [tab, setTab] = useTab(TABS);
  const [form, setForm] = React.useState<TeamForm | null>(null);
  const [cform, setCform] = React.useState<CForm | null>(null);
  const [error, setError] = React.useState('');
  const [remove, setRemove] = React.useState<Team | null>(null);
  if (!db) return <PageSkeleton />;

  const person = (id?: string) => db.staff.find((s) => s.id === id);
  const now = Date.now();
  const load = (c: Counsellor) => {
    const mine = db.students.filter((s) => s.counsellorId === c.id);
    const bookings = db.bookings.filter((b) => b.counsellorId === c.id);
    return {
      candidates: mine.length,
      upcoming: bookings.filter((b) => b.status === 'BOOKED' && new Date(b.at).getTime() >= now).length,
      completed: bookings.filter((b) => b.status === 'COMPLETED').length,
      noShow: bookings.filter((b) => b.status === 'NO_SHOW').length,
      overdue: db.followUps.filter((f) => f.counsellorId === c.id && !f.done && new Date(f.dueAt).getTime() < now).length,
      next: bookings.filter((b) => b.status === 'BOOKED' && new Date(b.at).getTime() >= now).sort((a, b) => a.at.localeCompare(b.at))[0]?.at,
    };
  };

  const teamCols: Column<Team>[] = [
    { key: 'name', header: 'Team', locked: true, sort: (t) => t.name, csv: (t) => t.name, cell: (t) => <button type="button" className="text-left" onClick={() => { setError(''); setForm({ id: t.id, name: t.name, purpose: t.purpose, leadId: t.leadId ?? '', memberIds: t.memberIds }); }}><span className="block font-medium text-ink-900 hover:underline">{t.name}</span><span className="block text-[12.5px] text-ink-500">{t.purpose}</span></button> },
    { key: 'lead', header: 'Lead', cell: (t) => person(t.leadId)?.name ?? <span className="text-ink-400">No lead</span>, sort: (t) => person(t.leadId)?.name ?? '', csv: (t) => person(t.leadId)?.name ?? '' },
    { key: 'members', header: 'Members', cell: (t) => { const m = t.memberIds.map(person).filter(Boolean); return m.length ? <span className="text-ink-700">{m.slice(0, 3).map((p) => p!.name).join(', ')}{m.length > 3 && ` and ${m.length - 3} more`}</span> : <span className="text-ink-400">None</span>; }, csv: (t) => t.memberIds.map((m) => person(m)?.name).filter(Boolean).join('; ') },
    { key: 'count', header: 'Size', align: 'right', cell: (t) => t.memberIds.filter(person).length, sort: (t) => t.memberIds.length },
    { key: 'roles', header: 'Roles covered', cell: (t) => [...new Set(t.memberIds.map((m) => person(m)?.role).filter(Boolean))].map((r) => ROLE_LABEL[r!]).join(', ') || '—' },
    { key: 'actions', header: '', align: 'right', locked: true, cell: (t) => <RowMenu items={[{ label: 'Edit team', onClick: () => { setError(''); setForm({ id: t.id, name: t.name, purpose: t.purpose, leadId: t.leadId ?? '', memberIds: t.memberIds }); } }, { label: 'Delete team', danger: true, onClick: () => setRemove(t) }]} /> },
  ];
  const cCols: Column<Counsellor>[] = [
    { key: 'name', header: 'Counsellor', locked: true, sort: (c) => c.name, csv: (c) => c.name, cell: (c) => <button type="button" className="text-left" onClick={() => { setError(''); setCform({ id: c.id, name: c.name, email: c.email, active: c.active }); }}><span className="block font-medium text-ink-900 hover:underline">{c.name}</span><span className="block text-[12.5px] text-ink-500">{c.email}</span></button> },
    { key: 'status', header: 'Status', cell: (c) => (c.active ? <Dot tone="green">Taking bookings</Dot> : <Dot>Paused</Dot>), sort: (c) => (c.active ? 1 : 0), csv: (c) => (c.active ? 'Active' : 'Paused') },
    { key: 'cand', header: 'Candidates', align: 'right', cell: (c) => load(c).candidates, sort: (c) => load(c).candidates, csv: (c) => load(c).candidates },
    { key: 'up', header: 'Upcoming', align: 'right', cell: (c) => load(c).upcoming, sort: (c) => load(c).upcoming, csv: (c) => load(c).upcoming },
    { key: 'done', header: 'Completed', align: 'right', cell: (c) => load(c).completed, sort: (c) => load(c).completed, csv: (c) => load(c).completed },
    { key: 'ns', header: 'No-shows', align: 'right', cell: (c) => load(c).noShow, sort: (c) => load(c).noShow, csv: (c) => load(c).noShow },
    { key: 'od', header: 'Overdue follow-ups', align: 'right', cell: (c) => { const n = load(c).overdue; return n ? <span className="text-danger">{n}</span> : 0; }, sort: (c) => load(c).overdue, csv: (c) => load(c).overdue },
    { key: 'next', header: 'Next session', cell: (c) => { const n = load(c).next; return n ? fmtDateTime(n) : <span className="text-ink-400">None booked</span>; }, sort: (c) => load(c).next ?? '' },
  ];

  const submitTeam = () => form && run('employees', form.id ? 'edit' : 'create', () => {
    const r = saveTeam({ ...form, leadId: form.leadId || undefined }, actor);
    if (!r.ok) { setError(r.reason ?? 'Could not save.'); return false; }
    toast({ tone: 'success', title: form.id ? 'Team updated' : 'Team created' }); setForm(null);
  });
  const submitC = () => cform && run('employees', cform.id ? 'edit' : 'create', () => {
    const r = saveCounsellor(cform, actor);
    if (!r.ok) { setError(r.reason ?? 'Could not save.'); return false; }
    toast({ tone: 'success', title: cform.id ? 'Counsellor updated' : 'Counsellor added' }); setCform(null);
  });

  return (
    <div>
      <PageHeader title={tab === 'teams' ? 'Teams' : 'Counsellors'} description={tab === 'teams' ? 'Groups of employees used for ownership and reporting. A person belongs to one team.' : 'Counsellor availability and workload across the organisation.'}
        actions={tab === 'teams'
          ? <Button variant="primary" onClick={() => { setError(''); setForm({ name: '', purpose: '', leadId: '', memberIds: [] }); }} data-testid="add-team"><Plus className="h-4 w-4" />New team</Button>
          : <Button variant="primary" onClick={() => { setError(''); setCform({ name: '', email: '', active: true }); }} data-testid="add-counsellor"><Plus className="h-4 w-4" />Add counsellor</Button>} />
      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'teams', label: 'Teams', count: db.teams.length }, { value: 'counsellors', label: 'Counsellors', count: db.counsellors.length }]} />
      {tab === 'teams'
        ? <DataTable rows={db.teams} columns={teamCols} rowKey={(t) => t.id} search={(t) => `${t.name} ${t.purpose}`} searchPlaceholder="Search teams" exportName="teams" emptyTitle="No teams yet" emptyDescription="Create a team to group employees." />
        : <DataTable rows={db.counsellors} columns={cCols} rowKey={(c) => c.id} search={(c) => `${c.name} ${c.email}`} searchPlaceholder="Search counsellors" exportName="counsellors" filters={[{ key: 'status', label: 'Status', options: [{ value: 'on', label: 'Taking bookings' }, { value: 'off', label: 'Paused' }], get: (c) => (c.active ? 'on' : 'off') }]} />}
      <p className="mt-3 text-[12px] text-ink-400">Sample data. Names are fictional.</p>

      <Drawer open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit team' : 'New team'}
        footer={<><Button variant="outline" onClick={() => setForm(null)}>Cancel</Button><Button variant="primary" loading={busy} onClick={submitTeam} data-testid="save-team">{form?.id ? 'Save changes' : 'Create team'}</Button></>}>
        {form && (
          <div className="space-y-4">
            {error && <Alert tone="error">{error}</Alert>}
            <Field label="Team name" required htmlFor="t-name"><Input id="t-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="team-name" /></Field>
            <Field label="Purpose" htmlFor="t-purpose"><Textarea id="t-purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} rows={2} /></Field>
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-ink-900">Members <span className="font-normal text-ink-500">({form.memberIds.length})</span></p>
              <ul className="scroll-thin max-h-72 divide-y divide-line overflow-y-auto rounded-md border border-line">
                {db.staff.filter((s) => s.active).map((s) => (
                  <li key={s.id}><label className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-surface"><Checkbox checked={form.memberIds.includes(s.id)} onChange={(e) => setForm({ ...form, memberIds: e.target.checked ? [...form.memberIds, s.id] : form.memberIds.filter((m) => m !== s.id), leadId: !e.target.checked && form.leadId === s.id ? '' : form.leadId })} /><span className="min-w-0 flex-1 text-[13.5px] text-ink-900">{s.name}</span><span className="text-[12.5px] text-ink-500">{ROLE_LABEL[s.role]}</span></label></li>
                ))}
              </ul>
            </div>
            <Field label="Team lead" htmlFor="t-lead" hint="Chosen from the members."><Select id="t-lead" value={form.leadId} onChange={(e) => setForm({ ...form, leadId: e.target.value })}><option value="">No lead</option>{form.memberIds.map((m) => person(m)).filter(Boolean).map((p) => <option key={p!.id} value={p!.id}>{p!.name}</option>)}</Select></Field>
          </div>
        )}
      </Drawer>
      <Drawer open={!!cform} onClose={() => setCform(null)} title={cform?.id ? 'Edit counsellor' : 'Add counsellor'}
        footer={<><Button variant="outline" onClick={() => setCform(null)}>Cancel</Button><Button variant="primary" loading={busy} onClick={submitC} data-testid="save-counsellor">{cform?.id ? 'Save changes' : 'Add counsellor'}</Button></>}>
        {cform && (
          <div className="space-y-4">
            {error && <Alert tone="error">{error}</Alert>}
            <Field label="Name" required htmlFor="c-name"><Input id="c-name" value={cform.name} onChange={(e) => setCform({ ...cform, name: e.target.value })} /></Field>
            <Field label="Email" required htmlFor="c-email"><Input id="c-email" type="email" value={cform.email} onChange={(e) => setCform({ ...cform, email: e.target.value })} /></Field>
            <div className="flex items-center justify-between gap-4 rounded-md border border-line px-3.5 py-3"><div><p className="text-[13.5px] font-medium text-ink-900">Taking bookings</p><p className="text-[12.5px] text-ink-500">Paused counsellors are hidden from candidate booking. Existing sessions stay.</p></div><Switch checked={cform.active} onChange={(v) => setCform({ ...cform, active: v })} label="Taking bookings" /></div>
          </div>
        )}
      </Drawer>
      <ConfirmDialog open={!!remove} onClose={() => setRemove(null)} tone="danger" title={`Delete ${remove?.name ?? 'team'}?`} description="Members stay as users and lose only this team membership." confirmLabel="Delete team"
        onConfirm={() => remove && run('employees', 'delete', () => { deleteTeam(remove.id, actor); toast({ tone: 'success', title: 'Team deleted' }); })} />
    </div>
  );
}
