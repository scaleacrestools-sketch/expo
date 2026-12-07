'use client';
import * as React from 'react';
import { Lock, Plus, Search, Settings2, Trash2 } from 'lucide-react';
import type { Student } from '@/types';
import { Button, Card, Drawer, Field, Input, MetricStrip, PageHeader, PageSkeleton, SampleDataNote, Segmented, Select, StatusBadge, Switch, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { CandidateCell, SOURCE_NAME, counsellorName } from '@/components/ops/shared';
import { useActor, useSession } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { addCrmStage, assignCounsellor, isCoreStage, moveLead, removeCrmStage, setPriority } from '@/services/mock/actions-ops';
import { cn, fmtDateTime, relTime, titleCase } from '@/lib/utils';
import { LeadDialog } from './lead-dialog';

const scoreVisible = (s: Student) => s.scorePct != null && s.assessmentStatus === 'COMPLETED' && s.securityStatus !== 'UNDER_REVIEW';

export default function CrmPage() {
  const db = useDemo();
  const actor = useActor();
  const { session } = useSession();
  const toast = useToast();
  const [view, setView] = useTab(['board', 'list'] as const);
  const [q, setQ] = React.useState('');
  const [counsellor, setCounsellor] = React.useState('');
  const [priority, setPriority_] = React.useState('');
  const [source, setSource] = React.useState('');
  const [mineOnly, setMineOnly] = React.useState(true);
  const [hideEmpty, setHideEmpty] = React.useState(false);
  const [dragId, setDragId] = React.useState<string | null>(null);
  const [overStage, setOverStage] = React.useState<string | null>(null);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [stagesOpen, setStagesOpen] = React.useState(false);
  const [newStage, setNewStage] = React.useState(''); const [afterStage, setAfterStage] = React.useState('');

  const isCounsellor = session?.role === 'COUNSELLOR';
  const leads = React.useMemo(() => {
    if (!db) return [];
    const needle = q.trim().toLowerCase();
    return db.students.filter((s) => {
      if (isCounsellor && mineOnly && s.counsellorId !== session?.userId) return false;
      if (counsellor === 'none' ? !!s.counsellorId : counsellor && s.counsellorId !== counsellor) return false;
      if (priority && s.priority !== priority) return false;
      if (source && s.leadSource !== source) return false;
      if (needle && !`${s.name} ${s.id} ${s.email} ${s.phone} ${s.city}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [db, q, counsellor, priority, source, mineOnly, isCounsellor, session?.userId]);

  if (!db) return <PageSkeleton />;
  const move = (id: string, stage: string) => {
    const s = db.students.find((x) => x.id === id); if (!s || s.crmStage === stage) return;
    const r = moveLead(id, stage, actor);
    if (!r.ok) toast({ tone: 'error', title: 'Move blocked', description: r.reason });
    else if (r.corrected) toast({ tone: 'warning', title: 'Stage kept in line with verified records', description: `${s.name} stays in ${r.stage}. Verified payment, assessment or booking records place this lead at least that far.` });
    else toast({ tone: 'success', title: 'Lead moved', description: `${s.name} is now in ${stage}.` });
  };
  const byStage = new Map<string, Student[]>(db.crmStages.map((st) => [st, []]));
  for (const s of leads) (byStage.get(s.crmStage) ?? byStage.get(db.crmStages[0])!).push(s);
  const stages = db.crmStages.filter((st) => !hideEmpty || byStage.get(st)!.length > 0 || dragId);
  const nextFollowUp = (id: string) => db.followUps.filter((f) => f.studentId === id && !f.done).sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))[0];

  const paid = leads.filter((s) => s.paymentStatus === 'SUCCESS').length;
  const assessed = leads.filter((s) => s.assessmentStatus === 'COMPLETED').length;
  const counselled = leads.filter((s) => db.bookings.some((b) => b.studentId === s.id && b.status === 'COMPLETED')).length;
  const enrolled = leads.filter((s) => db.enrollments.some((e) => e.studentId === s.id && e.status !== 'WITHDRAWN')).length;
  const placed = leads.filter((s) => s.crmStage === 'Placed').length;
  const funnel: [string, number, number][] = [['Leads', leads.length, leads.length], ['Paid', paid, leads.length], ['Assessed', assessed, paid], ['Counselled', counselled, assessed], ['Enrolled', enrolled, counselled], ['Placed', placed, enrolled]];
  const scaletrack = db.settings.integrations.scaletrack;

  const columns: Column<Student>[] = [
    { key: 'name', header: 'Lead', cell: (s) => <CandidateCell student={s} id={s.id} />, sort: (s) => s.name, csv: (s) => `${s.name} (${s.id})` },
    { key: 'stage', header: 'Stage', cell: (s) => <label className="block" onClick={(e) => e.stopPropagation()}><span className="sr-only">Stage for {s.name}</span><select value={s.crmStage} onChange={(e) => move(s.id, e.target.value)} className="h-7 max-w-[190px] rounded border border-line bg-white px-1.5 text-[12.5px] text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand/40">{db.crmStages.map((st) => <option key={st} value={st}>{st}</option>)}</select></label>, sort: (s) => db.crmStages.indexOf(s.crmStage), csv: (s) => s.crmStage },
    { key: 'score', header: 'Score', align: 'right', cell: (s) => scoreVisible(s) ? <span className="tabular font-semibold text-ink-900">{s.scorePct}%</span> : <span className="text-ink-300">None</span>, sort: (s) => (scoreVisible(s) ? s.scorePct! : -1), csv: (s) => (scoreVisible(s) ? s.scorePct : '') },
    { key: 'priority', header: 'Priority', cell: (s) => <StatusBadge status={s.priority} label={titleCase(s.priority)} />, sort: (s) => ({ HIGH: 3, MEDIUM: 2, LOW: 1 }[s.priority]), csv: (s) => s.priority },
    { key: 'counsellor', header: 'Counsellor', cell: (s) => <span className={cn('text-[13px]', !s.counsellorId && 'text-ink-400')}>{counsellorName(db, s.counsellorId)}</span>, sort: (s) => counsellorName(db, s.counsellorId) },
    { key: 'source', header: 'Source', cell: (s) => <span className="text-[13px]">{SOURCE_NAME[s.leadSource]}</span>, sort: (s) => s.leadSource },
    { key: 'followup', header: 'Next follow-up', cell: (s) => { const f = nextFollowUp(s.id); return f ? <span className={cn('tabular whitespace-nowrap text-[13px]', Date.parse(f.dueAt) < Date.now() && 'font-medium text-danger')}>{fmtDateTime(f.dueAt)}</span> : <span className="text-ink-300">None</span>; }, sort: (s) => (nextFollowUp(s.id) ? Date.parse(nextFollowUp(s.id)!.dueAt) : Number.MAX_SAFE_INTEGER), csv: (s) => nextFollowUp(s.id)?.dueAt ?? '' },
    { key: 'activity', header: 'Last activity', cell: (s) => <span className="whitespace-nowrap text-[13px] text-ink-500">{relTime(s.lastActivityAt)}</span>, sort: (s) => Date.parse(s.lastActivityAt), csv: (s) => s.lastActivityAt },
  ];

  return (
    <div>
      <PageHeader title="CRM pipeline" description="Every candidate from first registration to placement. Stages that reflect verified payment or assessment records cannot be overridden by hand."
        actions={<>
          <Segmented label="View" size="sm" value={view} onChange={setView} options={[{ value: 'board', label: 'Kanban' }, { value: 'list', label: 'List' }]} />
          <Button variant="outline" size="sm" onClick={() => { setAfterStage(db.crmStages[db.crmStages.length - 1]); setStagesOpen(true); }}><Settings2 className="h-3.5 w-3.5" />Stages</Button>
        </>} />

      <MetricStrip className="mb-4" items={funnel.map(([label, n, base], i) => ({ label, value: n, hint: i === 0 ? 'in this view' : base ? `${Math.round((n / base) * 100)}% of previous step` : 'no data yet' }))} />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64"><Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, ID, email, city" aria-label="Search leads" className="field field-sm pl-8" /></div>
        <select aria-label="Filter by counsellor" value={counsellor} onChange={(e) => setCounsellor(e.target.value)} className="field field-sm w-auto pr-7"><option value="">Counsellor: All</option><option value="none">Unassigned</option>{db.counsellors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority_(e.target.value)} className="field field-sm w-auto pr-7"><option value="">Priority: All</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option></select>
        <select aria-label="Filter by lead source" value={source} onChange={(e) => setSource(e.target.value)} className="field field-sm w-auto pr-7"><option value="">Source: All</option>{Object.entries(SOURCE_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        {isCounsellor && <span className="flex items-center gap-2 text-[13px] text-ink-700"><Switch checked={mineOnly} onChange={setMineOnly} label="My leads only" />My leads only</span>}
        {view === 'board' && <span className="flex items-center gap-2 text-[13px] text-ink-700"><Switch checked={hideEmpty} onChange={setHideEmpty} label="Hide empty stages" />Hide empty stages</span>}
        <span className="ml-auto text-[12.5px] text-ink-500">{leads.length} lead{leads.length === 1 ? '' : 's'} · {stages.length} stages</span>
      </div>

      {view === 'board' ? (
        <div className="panel scroll-thin overflow-x-auto bg-surface" data-testid="kanban">
          <div className="flex divide-x divide-line" style={{ minWidth: stages.length * 224 }}>
            {stages.map((stage, idx) => {
              const cards = byStage.get(stage)!;
              return (
                <section key={stage} aria-label={`${stage}, ${cards.length} leads`} data-stage={stage}
                  onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (overStage !== stage) setOverStage(stage); }}
                  onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverStage((o) => (o === stage ? null : o)); }}
                  onDrop={(e) => { e.preventDefault(); const id = dragId ?? e.dataTransfer.getData('text/plain'); setOverStage(null); setDragId(null); if (id) move(id, stage); }}
                  className={cn('flex w-[224px] shrink-0 flex-col transition-colors', overStage === stage && 'bg-brand-50')}>
                  <header className="flex h-10 items-center justify-between gap-2 border-b border-line bg-white px-3">
                    <h2 className="flex min-w-0 items-baseline gap-1.5 text-[12.5px] font-semibold text-ink-900"><span className="tabular text-[11px] font-normal text-ink-400">{db.crmStages.indexOf(stage) + 1}</span><span className="truncate" title={stage}>{stage}</span>{!isCoreStage(stage) && <span className="text-[10.5px] font-normal text-ink-400">custom</span>}</h2>
                    <span className="tabular text-[12px] text-ink-500">{cards.length}</span>
                  </header>
                  <div className="scroll-thin flex max-h-[58vh] min-h-[160px] flex-col gap-1.5 overflow-y-auto p-1.5" data-col={idx}>
                    {cards.length === 0 && <p className="px-2 py-5 text-center text-[12px] text-ink-300">Empty</p>}
                    {cards.map((s) => (
                      <article key={s.id} draggable data-testid={`lead-${s.id}`}
                        onDragStart={(e) => { setDragId(s.id); e.dataTransfer.setData('text/plain', s.id); e.dataTransfer.effectAllowed = 'move'; }}
                        onDragEnd={() => { setDragId(null); setOverStage(null); }}
                        className={cn('group cursor-grab rounded-md border border-line bg-white px-2.5 py-2 transition-colors hover:border-ink-300 active:cursor-grabbing', dragId === s.id && 'opacity-50')}>
                        <div className="flex items-start justify-between gap-2">
                          <button onClick={() => setOpenId(s.id)} className="min-w-0 flex-1 text-left">
                            <span className="block truncate text-[13px] font-medium text-ink-900 group-hover:underline">{s.name}</span>
                            <span className="tabular block text-[11px] text-ink-400">{s.id}</span>
                          </button>
                          {scoreVisible(s) && <span className="tabular text-[12px] font-semibold text-ink-900" title="Assessment score">{s.scorePct}%</span>}
                        </div>
                        <p className="mt-1.5 flex items-center gap-1.5 truncate text-[11.5px] text-ink-500">
                          <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', s.priority === 'HIGH' ? 'bg-danger' : s.priority === 'MEDIUM' ? 'bg-warning' : 'bg-ink-300')} aria-hidden />
                          {titleCase(s.priority)} · {SOURCE_NAME[s.leadSource]}
                        </p>
                        <p className="truncate text-[11.5px] text-ink-500">{s.counsellorId ? counsellorName(db, s.counsellorId) : <span className="text-ink-400">Unassigned</span>}</p>
                        <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-line pt-1.5">
                          <span className="truncate text-[11px] text-ink-400">{relTime(s.lastActivityAt)}</span>
                          <select aria-label={`Move ${s.name} to another stage`} value={s.crmStage} onChange={(e) => move(s.id, e.target.value)} className="h-6 w-[92px] rounded border border-line bg-white px-1 text-[11px] text-ink-700 focus:outline-none focus:ring-2 focus:ring-brand/40">
                            {db.crmStages.map((st) => <option key={st} value={st}>{st === s.crmStage ? 'Move to' : st}</option>)}
                          </select>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <Card>
          <DataTable rows={leads} columns={columns} rowKey={(s) => s.id} pageSize={25} selectable exportName="crm-leads" storageKey="fsk_tbl_crm" onRowClick={(s) => setOpenId(s.id)} initialSort={{ key: 'activity', dir: 'desc' }}
            filters={[{ key: 'stage', label: 'Stage', options: db.crmStages.map((st) => ({ value: st, label: st })), get: (s) => s.crmStage }]}
            bulkActions={(ids, clear) => (<>
              <select aria-label="Assign counsellor to selected" defaultValue="" onChange={(e) => { if (!e.target.value) return; assignCounsellor(ids, e.target.value === 'none' ? undefined : e.target.value, actor); toast({ tone: 'success', title: 'Counsellor assigned', description: `${ids.length} lead(s) updated.` }); e.target.value = ''; clear(); }} className="field h-8 w-auto py-0 pr-7 text-[13px]"><option value="">Assign counsellor…</option><option value="none">Unassigned</option>{db.counsellors.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select aria-label="Set priority for selected" defaultValue="" onChange={(e) => { if (!e.target.value) return; setPriority(ids, e.target.value as Student['priority'], actor); toast({ tone: 'success', title: 'Priority updated', description: `${ids.length} lead(s) updated.` }); e.target.value = ''; clear(); }} className="field h-8 w-auto py-0 pr-7 text-[13px]"><option value="">Set priority…</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option></select>
            </>)}
            emptyTitle="No leads match" emptyDescription="Change the search or filters above." />
        </Card>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <SampleDataNote />
        <p className="flex items-center gap-2 text-xs text-ink-400">{scaletrack?.label ?? 'ScaleTrack CRM'} sync: <StatusBadge status={scaletrack?.status ?? 'NOT_CONFIGURED'} /></p>
      </div>

      <LeadDialog db={db} student={db.students.find((s) => s.id === openId) ?? null} onClose={() => setOpenId(null)} />

      <Drawer open={stagesOpen} onClose={() => setStagesOpen(false)} title="Pipeline stages" description="Core stages follow verified payment, assessment and placement facts, so they are locked. Add your own stages between them."
        footer={<Button variant="outline" onClick={() => setStagesOpen(false)}>Done</Button>}>
        <div className="space-y-3">
          <Field label="New stage name"><Input value={newStage} onChange={(e) => setNewStage(e.target.value)} placeholder="For example: Scholarship Review" maxLength={40} /></Field>
          <Field label="Place after"><Select value={afterStage} onChange={(e) => setAfterStage(e.target.value)}>{db.crmStages.map((st) => <option key={st} value={st}>{st}</option>)}</Select></Field>
          <div><Button variant="dark" size="sm" disabled={newStage.trim().length < 2} onClick={() => { const r = addCrmStage(newStage, afterStage, actor); if (r.ok) { setNewStage(''); toast({ tone: 'success', title: 'Stage added' }); } else toast({ tone: 'error', title: 'Could not add stage', description: r.reason }); }}><Plus className="h-4 w-4" />Add</Button></div>
        </div>
        <ol className="mt-4 divide-y divide-line rounded-md border border-line">
          {db.crmStages.map((st, i) => (
            <li key={st} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink-900"><span className="tabular w-5 text-ink-400">{i + 1}</span><span className="truncate">{st}</span></span>
              {isCoreStage(st) ? <span className="flex items-center gap-1 text-[11.5px] text-ink-400"><Lock className="h-3 w-3" />Core</span>
                : <button aria-label={`Remove stage ${st}`} onClick={() => { const r = removeCrmStage(st, actor); toast(r.ok ? { tone: 'success', title: 'Stage removed' } : { tone: 'error', title: 'Could not remove stage', description: r.reason }); }} className="rounded-md p-1 text-ink-400 hover:bg-danger-soft hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></button>}
            </li>
          ))}
        </ol>
      </Drawer>
    </div>
  );
}
