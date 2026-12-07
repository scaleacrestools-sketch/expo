'use client';
import * as React from 'react';
import { Columns3, GripVertical, List, Lock, Plus, Search, Settings2, Trash2 } from 'lucide-react';
import type { Student } from '@/types';
import { Badge, Button, Card, Dialog, Field, Input, PageHeader, PageSkeleton, SampleDataNote, Select, StatusBadge, Switch, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { CandidateCell, PRIORITY_TONE, SOURCE_NAME, TagChips, counsellorName, initialsOf } from '@/components/ops/shared';
import { useActor, useSession } from '@/hooks/use-session';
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
  const [view, setView] = React.useState<'board' | 'list'>('board');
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
    { key: 'stage', header: 'Stage', cell: (s) => <Badge tone="neutral">{s.crmStage}</Badge>, sort: (s) => db.crmStages.indexOf(s.crmStage), csv: (s) => s.crmStage },
    { key: 'score', header: 'Score', align: 'right', cell: (s) => scoreVisible(s) ? <span className="tabular font-semibold text-ink-900">{s.scorePct}%</span> : <span className="text-ink-300">—</span>, sort: (s) => (scoreVisible(s) ? s.scorePct! : -1), csv: (s) => (scoreVisible(s) ? s.scorePct : '') },
    { key: 'priority', header: 'Priority', cell: (s) => <Badge tone={PRIORITY_TONE[s.priority]} dot>{titleCase(s.priority)}</Badge>, sort: (s) => ({ HIGH: 3, MEDIUM: 2, LOW: 1 }[s.priority]), csv: (s) => s.priority },
    { key: 'counsellor', header: 'Counsellor', cell: (s) => <span className={cn('text-[13px]', !s.counsellorId && 'text-ink-400')}>{counsellorName(db, s.counsellorId)}</span>, sort: (s) => counsellorName(db, s.counsellorId) },
    { key: 'source', header: 'Source', cell: (s) => <span className="text-[13px]">{SOURCE_NAME[s.leadSource]}</span>, sort: (s) => s.leadSource },
    { key: 'followup', header: 'Next follow-up', cell: (s) => { const f = nextFollowUp(s.id); return f ? <span className={cn('tabular whitespace-nowrap text-[13px]', Date.parse(f.dueAt) < Date.now() && 'font-medium text-danger')}>{fmtDateTime(f.dueAt)}</span> : <span className="text-ink-300">—</span>; }, sort: (s) => (nextFollowUp(s.id) ? Date.parse(nextFollowUp(s.id)!.dueAt) : Number.MAX_SAFE_INTEGER), csv: (s) => nextFollowUp(s.id)?.dueAt ?? '' },
    { key: 'activity', header: 'Last activity', cell: (s) => <span className="whitespace-nowrap text-[13px] text-ink-500">{relTime(s.lastActivityAt)}</span>, sort: (s) => Date.parse(s.lastActivityAt), csv: (s) => s.lastActivityAt },
  ];

  return (
    <div>
      <PageHeader eyebrow="Sales and careers" title="Leads and CRM" description="Every candidate from first registration to placement. Stages that reflect verified payment or assessment facts cannot be overridden by hand."
        actions={<>
          <div className="flex rounded-lg border border-line bg-white p-0.5 shadow-sm" role="group" aria-label="View">
            <button onClick={() => setView('board')} aria-pressed={view === 'board'} className={cn('flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium', view === 'board' ? 'bg-ink text-white' : 'text-ink-500 hover:text-ink')}><Columns3 className="h-3.5 w-3.5" />Board</button>
            <button onClick={() => setView('list')} aria-pressed={view === 'list'} className={cn('flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium', view === 'list' ? 'bg-ink text-white' : 'text-ink-500 hover:text-ink')}><List className="h-3.5 w-3.5" />List</button>
          </div>
          <Button variant="outline" size="sm" onClick={() => { setAfterStage(db.crmStages[db.crmStages.length - 1]); setStagesOpen(true); }}><Settings2 className="h-4 w-4" />Stages</Button>
        </>} />

      <Card className="mb-4 p-4">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {funnel.map(([label, n, base], i) => (
            <div key={label} className="min-w-0">
              <p className="text-[11.5px] font-medium text-ink-500">{label}</p>
              <p className="tabular font-display text-xl font-bold text-ink-900">{n}</p>
              <p className="text-[11px] text-ink-400">{i === 0 ? 'in this view' : base ? `${Math.round((n / base) * 100)}% of previous` : 'no data yet'}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64"><Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, ID, email, city" aria-label="Search leads" className="field h-9 pl-8" /></div>
        <select aria-label="Filter by counsellor" value={counsellor} onChange={(e) => setCounsellor(e.target.value)} className="field h-9 w-auto py-0 pr-7 text-[13px]"><option value="">Counsellor: All</option><option value="none">Unassigned</option>{db.counsellors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority_(e.target.value)} className="field h-9 w-auto py-0 pr-7 text-[13px]"><option value="">Priority: All</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option></select>
        <select aria-label="Filter by lead source" value={source} onChange={(e) => setSource(e.target.value)} className="field h-9 w-auto py-0 pr-7 text-[13px]"><option value="">Source: All</option>{Object.entries(SOURCE_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        {isCounsellor && <span className="flex items-center gap-2 text-[13px] text-ink-700"><Switch checked={mineOnly} onChange={setMineOnly} label="My leads only" />My leads only</span>}
        {view === 'board' && <span className="flex items-center gap-2 text-[13px] text-ink-700"><Switch checked={hideEmpty} onChange={setHideEmpty} label="Hide empty stages" />Hide empty stages</span>}
        <span className="ml-auto text-[12.5px] text-ink-500">{leads.length} lead{leads.length === 1 ? '' : 's'}</span>
      </div>

      {view === 'board' ? (
        <div className="scroll-thin -mx-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8" data-testid="kanban">
          <div className="flex gap-3" style={{ minWidth: stages.length * 284 }}>
            {stages.map((stage) => {
              const cards = byStage.get(stage)!;
              return (
                <section key={stage} aria-label={`${stage}, ${cards.length} leads`} data-stage={stage}
                  onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (overStage !== stage) setOverStage(stage); }}
                  onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverStage((o) => (o === stage ? null : o)); }}
                  onDrop={(e) => { e.preventDefault(); const id = dragId ?? e.dataTransfer.getData('text/plain'); setOverStage(null); setDragId(null); if (id) move(id, stage); }}
                  className={cn('flex w-[272px] shrink-0 flex-col rounded-xl border bg-white/60 transition-colors', overStage === stage ? 'border-brand bg-brand-50' : 'border-line')}>
                  <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5">
                    <h2 className="flex min-w-0 items-center gap-1.5 text-[13px] font-semibold text-ink-900"><span className="truncate">{stage}</span>{!isCoreStage(stage) && <Badge tone="brand" className="text-[10px]">Custom</Badge>}</h2>
                    <span className="tabular rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink-500">{cards.length}</span>
                  </header>
                  <div className="scroll-thin flex max-h-[62vh] min-h-[120px] flex-col gap-2 overflow-y-auto p-2">
                    {cards.length === 0 && <p className="px-2 py-6 text-center text-[12px] text-ink-300">No leads</p>}
                    {cards.map((s) => (
                      <article key={s.id} draggable data-testid={`lead-${s.id}`}
                        onDragStart={(e) => { setDragId(s.id); e.dataTransfer.setData('text/plain', s.id); e.dataTransfer.effectAllowed = 'move'; }}
                        onDragEnd={() => { setDragId(null); setOverStage(null); }}
                        className={cn('group cursor-grab rounded-lg border border-line bg-white p-3 shadow-sm transition hover:border-ink-300 hover:shadow-card active:cursor-grabbing', dragId === s.id && 'opacity-50')}>
                        <div className="flex items-start gap-2">
                          <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden />
                          <button onClick={() => setOpenId(s.id)} className="min-w-0 flex-1 text-left">
                            <span className="block truncate text-[13.5px] font-semibold text-ink-900 group-hover:underline">{s.name}</span>
                            <span className="tabular block text-[11px] text-ink-400">{s.id}</span>
                          </button>
                          {scoreVisible(s) && <span className="tabular rounded-md bg-ink px-1.5 py-0.5 text-[11px] font-bold text-white" title="Assessment score">{s.scorePct}%</span>}
                        </div>
                        <TagChips tags={s.tags.filter((t) => !['META_ADS', 'GOOGLE_ADS', 'LINKEDIN_ADS', 'ORGANIC', 'REFERRAL'].includes(t)).slice().reverse()} catalogue={db.tags} max={2} className="mt-2" />
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Badge tone={PRIORITY_TONE[s.priority]} dot className="text-[10px]">{titleCase(s.priority)}</Badge>
                            <span className="text-[11px] text-ink-400">{SOURCE_NAME[s.leadSource]}</span>
                          </div>
                          <span className={cn('flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold', s.counsellorId ? 'bg-brand-100 text-brand-700' : 'bg-surface text-ink-300')} title={counsellorName(db, s.counsellorId)}>{s.counsellorId ? initialsOf(counsellorName(db, s.counsellorId)) : '?'}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2">
                          <span className="text-[11px] text-ink-400">{relTime(s.lastActivityAt)}</span>
                          <select aria-label={`Move ${s.name} to another stage`} value={s.crmStage} onChange={(e) => move(s.id, e.target.value)} className="h-6 max-w-[130px] rounded border border-line bg-white px-1 text-[11px] text-ink-700 focus:outline-none focus:ring-2 focus:ring-brand/40">
                            {db.crmStages.map((st) => <option key={st} value={st}>{st === s.crmStage ? 'Move to…' : st}</option>)}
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
          <DataTable rows={leads} columns={columns} rowKey={(s) => s.id} pageSize={25} selectable exportName="crm-leads" onRowClick={(s) => setOpenId(s.id)} initialSort={{ key: 'activity', dir: 'desc' }}
            filters={[{ key: 'stage', label: 'Stage', options: db.crmStages.map((st) => ({ value: st, label: st })), get: (s) => s.crmStage }]}
            bulkActions={(ids, clear) => (<>
              <select aria-label="Assign counsellor to selected" defaultValue="" onChange={(e) => { if (!e.target.value) return; assignCounsellor(ids, e.target.value === 'none' ? undefined : e.target.value, actor); toast({ tone: 'success', title: 'Counsellor assigned', description: `${ids.length} lead(s) updated.` }); e.target.value = ''; clear(); }} className="field h-8 w-auto py-0 pr-7 text-[13px]"><option value="">Assign counsellor…</option><option value="none">Unassigned</option>{db.counsellors.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select aria-label="Set priority for selected" defaultValue="" onChange={(e) => { if (!e.target.value) return; setPriority(ids, e.target.value as Student['priority'], actor); toast({ tone: 'success', title: 'Priority updated', description: `${ids.length} lead(s) updated.` }); e.target.value = ''; clear(); }} className="field h-8 w-auto py-0 pr-7 text-[13px]"><option value="">Set priority…</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option></select>
            </>)}
            emptyTitle="No leads match" emptyDescription="Change the search or filters above." />
        </Card>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <SampleDataNote />
        <p className="flex items-center gap-2 text-xs text-ink-400">{scaletrack?.label ?? 'ScaleTrack CRM'} sync: <StatusBadge status={scaletrack?.status ?? 'NOT_CONFIGURED'} /></p>
      </div>

      <LeadDialog db={db} student={db.students.find((s) => s.id === openId) ?? null} onClose={() => setOpenId(null)} />

      <Dialog open={stagesOpen} onClose={() => setStagesOpen(false)} title="Pipeline stages" description="Core stages follow verified payment, assessment and placement facts, so they are locked. Add your own stages between them."
        footer={<Button variant="outline" onClick={() => setStagesOpen(false)}>Done</Button>}>
        <div className="grid gap-2 sm:grid-cols-[1fr_180px_auto]">
          <Field label="New stage name"><Input value={newStage} onChange={(e) => setNewStage(e.target.value)} placeholder="For example: Scholarship Review" maxLength={40} /></Field>
          <Field label="Place after"><Select value={afterStage} onChange={(e) => setAfterStage(e.target.value)}>{db.crmStages.map((st) => <option key={st} value={st}>{st}</option>)}</Select></Field>
          <div className="flex items-end"><Button variant="dark" className="h-[38px]" disabled={newStage.trim().length < 2} onClick={() => { const r = addCrmStage(newStage, afterStage, actor); if (r.ok) { setNewStage(''); toast({ tone: 'success', title: 'Stage added' }); } else toast({ tone: 'error', title: 'Could not add stage', description: r.reason }); }}><Plus className="h-4 w-4" />Add</Button></div>
        </div>
        <ol className="mt-4 divide-y divide-line rounded-lg border border-line">
          {db.crmStages.map((st, i) => (
            <li key={st} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink-900"><span className="tabular w-5 text-ink-400">{i + 1}</span><span className="truncate">{st}</span></span>
              {isCoreStage(st) ? <span className="flex items-center gap-1 text-[11.5px] text-ink-400"><Lock className="h-3 w-3" />Core</span>
                : <button aria-label={`Remove stage ${st}`} onClick={() => { const r = removeCrmStage(st, actor); toast(r.ok ? { tone: 'success', title: 'Stage removed' } : { tone: 'error', title: 'Could not remove stage', description: r.reason }); }} className="rounded-md p-1 text-ink-400 hover:bg-danger-soft hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></button>}
            </li>
          ))}
        </ol>
      </Dialog>
    </div>
  );
}
