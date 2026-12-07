'use client';
import * as React from 'react';
import Link from 'next/link';
import { History, Lock, Pencil, Plus, Tags as TagsIcon, Trash2, Workflow, Zap } from 'lucide-react';
import type { Student, Tag, TagChange } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, Dialog, EmptyState, Field, Input, PageHeader, PageSkeleton, SampleDataNote, Select, MetricStrip, Tabs, useToast, type Tone } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { CandidateCell, SOURCE_NAME, TagChips, tagTone } from '@/components/ops/shared';
import { DERIVED_TAGS } from '@/features/crm/tags';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { setTags } from '@/services/mock/actions';
import { createTag, deleteTag, tagKeyFrom, updateTag } from '@/services/mock/actions-ops';
import { fmtDateTime } from '@/lib/utils';

const TABS = ['catalogue', 'rules', 'bulk', 'history'] as const;
const COLORS: Tone[] = ['slate', 'blue', 'indigo', 'purple', 'green', 'amber', 'red', 'brand'];
const GROUP_ORDER = ['Lead Source', 'Candidate Type', 'Domain', 'Payment', 'Assessment', 'Security', 'Skill', 'Counselling', 'Enrollment', 'Placement'];

/** Plain-language version of the derivation in features/crm/tags.ts. */
const RULES: { group: string; rows: [string, string, string?][] }[] = [
  { group: 'Lead Source', rows: [['META_ADS / GOOGLE_ADS / LINKEDIN_ADS / ORGANIC / REFERRAL', 'Set from the campaign parameters and click IDs captured at registration (last touch, then first touch).']] },
  { group: 'Candidate Type', rows: [['STUDENT / FRESHER / WORKING_PROFESSIONAL', 'The candidate type chosen in the registration form.']] },
  { group: 'Domain', rows: [['INVESTMENT_BANKING, EQUITY_RESEARCH, FINANCIAL_MODELING, VALUATION, FINANCIAL_ANALYSIS, AI_IN_FINANCE', 'One tag for each finance domain the candidate selected as an interest.']] },
  { group: 'Payment', rows: [
    ['PAYMENT_PENDING', 'Registered, no verified payment yet.', 'Payment pending reminder'], ['PAYMENT_SUCCESS', 'The server verified a captured payment.', 'Instant confirmation, then 6 hour, 12 hour and pre-expiry reminders'],
    ['PAYMENT_FAILED', 'The latest payment attempt failed.'], ['REFUNDED', 'The assessment fee was refunded.'] ] },
  { group: 'Assessment', rows: [
    ['TEST_AVAILABLE', 'Payment verified and the access window is open.'], ['TEST_STARTED', 'An attempt is in progress.', 'Cancels pending start reminders'],
    ['TEST_COMPLETED', 'The attempt was submitted and scored on the server.', 'Assessment submitted message'], ['TEST_EXPIRED', 'The access window closed without an attempt.', 'Access expired message'],
    ['RETEST_ALLOWED', 'An authorised person granted a reassessment and it has not been completed yet.'] ] },
  { group: 'Security', rows: [
    ['SECURITY_CLEAR', 'Submitted with no events that need a reviewer.', 'Report available message'], ['UNDER_REVIEW + VIOLATION_DETECTED', 'Routed to a human reviewer. The report and all skill tags are held until a decision.'],
    ['SECURITY_REVIEW_COMPLETED', 'A reviewer approved the attempt, allowed a reassessment or invalidated it.', 'Report available message when approved'] ] },
  { group: 'Skill', rows: [['FOUNDATION / INTERMEDIATE / ADVANCED', 'From the released score and the category thresholds in Assessment Settings. Not set while a security review is open.']] },
  { group: 'Counselling', rows: [
    ['COUNSELLING_PENDING', 'Report released and no active counselling session.'], ['COUNSELLING_BOOKED', 'A session is booked.', 'Booking confirmation and one hour reminder'], ['COUNSELLING_COMPLETED', 'A session was marked completed.'] ] },
  { group: 'Enrollment', rows: [
    ['TRAINING_RECOMMENDED', 'Released score below the top category and no enrollment. This is a recommendation, never an obligation.'], ['TRAINING_ENROLLED', 'Enrolled in the accelerator.', 'Enrollment confirmation'],
    ['TRAINING_IN_PROGRESS / TRAINING_COMPLETED', 'Follows the enrollment status.'] ] },
  { group: 'Placement', rows: [
    ['SCREENING_ELIGIBLE + TECHNICAL_INTERVIEW_PENDING', 'Top score category, or training completed, with no applications yet.'], ['PLACEMENT_READY', 'Has at least one active application or was marked placement ready.'],
    ['INTERVIEW_SCHEDULED', 'An application reached the technical or HR round.', 'Interview scheduled message'], ['OFFER_RECEIVED', 'An application reached the offer stage.'], ['PLACED', 'An application was marked joined.'] ] },
];

export default function TagsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [label, setLabel] = React.useState(''); const [group, setGroup] = React.useState('Custom'); const [color, setColor] = React.useState<Tone>('brand');
  const [edit, setEdit] = React.useState<Tag | null>(null);
  const [del, setDel] = React.useState<Tag | null>(null);
  const [viewTag, setViewTag] = React.useState<Tag | null>(null);
  const [bulkTag, setBulkTag] = React.useState('');
  const [reason, setReason] = React.useState('');

  if (!db) return <PageSkeleton />;
  const students = new Map(db.students.map((s) => [s.id, s]));
  const usage = new Map<string, number>();
  for (const s of db.students) for (const t of s.tags) usage.set(t, (usage.get(t) ?? 0) + 1);
  const isDerived = (k: string) => DERIVED_TAGS.has(k);
  const groups = [...new Set([...GROUP_ORDER, ...db.tags.map((t) => t.group)])].filter((g) => db.tags.some((t) => t.group === g));
  const manualTags = db.tags.filter((t) => !isDerived(t.key));
  const custom = db.tags.filter((t) => !t.system);
  const tagLabel = (k: string) => db.tags.find((t) => t.key === k)?.label ?? k.replace(/_/g, ' ');
  const openCreate = () => { setLabel(''); setGroup('Custom'); setColor('brand'); setCreateOpen(true); };

  const studentCols: Column<Student>[] = [
    { key: 'name', header: 'Candidate', cell: (s) => <CandidateCell student={s} id={s.id} />, sort: (s) => s.name, csv: (s) => `${s.name} (${s.id})` },
    { key: 'stage', header: 'CRM stage', cell: (s) => <span className="text-[13px]">{s.crmStage}</span>, sort: (s) => db.crmStages.indexOf(s.crmStage), csv: (s) => s.crmStage },
    { key: 'source', header: 'Source', cell: (s) => <span className="text-[13px]">{SOURCE_NAME[s.leadSource]}</span>, sort: (s) => s.leadSource },
    { key: 'tags', header: 'Tags', cell: (s) => <TagChips tags={[...s.tags.filter((t) => !isDerived(t)), ...s.tags.filter(isDerived).reverse()]} catalogue={db.tags} max={4} />, csv: (s) => s.tags.join(' ') },
  ];
  const historyCols: Column<TagChange>[] = [
    { key: 'at', header: 'Time', cell: (h) => <span className="tabular whitespace-nowrap text-[13px]">{fmtDateTime(h.at)}</span>, sort: (h) => Date.parse(h.at), csv: (h) => h.at },
    { key: 'candidate', header: 'Candidate', cell: (h) => <CandidateCell student={students.get(h.studentId)} id={h.studentId} />, sort: (h) => students.get(h.studentId)?.name ?? '', csv: (h) => `${students.get(h.studentId)?.name ?? ''} (${h.studentId})` },
    { key: 'tag', header: 'Tag', cell: (h) => <Badge tone={tagTone(db.tags.find((t) => t.key === h.tag))}>{tagLabel(h.tag)}</Badge>, sort: (h) => h.tag },
    { key: 'action', header: 'Change', cell: (h) => <span className={h.action === 'ADDED' ? 'text-ink-900' : 'text-ink-500'}>{h.action === 'ADDED' ? 'Added' : 'Removed'}</span>, sort: (h) => h.action },
    { key: 'by', header: 'By', cell: (h) => <span className="text-[13px]">{h.by}</span>, sort: (h) => h.by },
    { key: 'reason', header: 'Reason', cell: (h) => <span className="text-[13px] text-ink-500">{h.reason}</span>, csv: (h) => h.reason },
  ];
  const applyBulk = (ids: string[], add: boolean, clear: () => void) => {
    if (!bulkTag) { toast({ tone: 'error', title: 'Choose a tag first' }); return; }
    setTags(ids, bulkTag, add, actor, reason.trim() || (add ? 'Bulk tag applied' : 'Bulk tag removed'));
    toast({ tone: 'success', title: add ? 'Tag applied' : 'Tag removed', description: `${tagLabel(bulkTag)} · ${ids.length} candidate(s)` });
    clear();
  };

  return (
    <div>
      <PageHeader title="Candidate tags" description="Lifecycle tags are set automatically from verified records. Manual and custom tags sit alongside them for your own segmentation."
        actions={<Button variant="dark" size="sm" onClick={openCreate}><Plus className="h-3.5 w-3.5" />Create tag</Button>} />

      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as typeof TABS[number])} tabs={[
        { value: 'catalogue', label: 'Tag catalogue', count: db.tags.length }, { value: 'rules', label: 'Automatic rules' }, { value: 'bulk', label: 'Bulk tagging' }, { value: 'history', label: 'Tag history', count: db.tagHistory.length },
      ]} />

      {tab === 'catalogue' && (
        <div>
          <MetricStrip className="mb-4" items={[
            { label: 'Tags in catalogue', value: db.tags.length },
            { label: 'Automatic lifecycle tags', value: db.tags.filter((t) => isDerived(t.key)).length, hint: 'Locked to verified records' },
            { label: 'Manual tags', value: manualTags.length, hint: `${custom.length} custom` },
            { label: 'Tag changes recorded', value: db.tagHistory.length },
          ]} />
          <Card data-testid="tag-catalogue">
            <DataTable rows={db.tags} rowKey={(t) => t.key} exportName="candidate-tags" onRowClick={setViewTag} pageSize={50}
              search={(t) => `${t.label} ${t.group}`} searchPlaceholder="Search tags"
              filters={[
                { key: 'group', label: 'Group', options: groups.map((g) => ({ value: g, label: g })), get: (t) => t.group },
                { key: 'type', label: 'Type', options: [{ value: 'auto', label: 'Automatic' }, { value: 'manual', label: 'Manual' }, { value: 'custom', label: 'Custom' }], get: (t) => (isDerived(t.key) ? 'auto' : t.system ? 'manual' : 'custom') },
              ]}
              columns={[
                { key: 'tag', header: 'Tag', locked: true, cell: (t) => <Badge tone={tagTone(t)}>{t.label}</Badge>, sort: (t) => t.label, csv: (t) => t.label },
                { key: 'group', header: 'Group', cell: (t) => <span className="text-ink-700">{t.group}</span>, sort: (t) => t.group },
                { key: 'type', header: 'Type', cell: (t) => isDerived(t.key) ? <span className="inline-flex items-center gap-1.5 text-ink-500" title="Derived from verified records"><Lock className="h-3 w-3" aria-hidden />Automatic</span> : <span className="text-ink-700">{t.system ? 'Manual' : 'Custom'}</span>, sort: (t) => (isDerived(t.key) ? 'Automatic' : t.system ? 'Manual' : 'Custom'), csv: (t) => (isDerived(t.key) ? 'Automatic' : t.system ? 'Manual' : 'Custom') },
                { key: 'count', header: 'Candidates', align: 'right', cell: (t) => <span className="tabular">{usage.get(t.key) ?? 0}</span>, sort: (t) => usage.get(t.key) ?? 0, csv: (t) => usage.get(t.key) ?? 0 },
                { key: 'actions', header: '', align: 'right', locked: true, cell: (t) => !isDerived(t.key) && !t.system ? (
                  <span className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                    <button aria-label={`Edit ${t.label}`} onClick={() => { setEdit(t); setGroup(t.group); setColor(tagTone(t)); }} className="rounded p-1 text-ink-400 hover:bg-surface hover:text-ink-900"><Pencil className="h-3.5 w-3.5" /></button>
                    <button aria-label={`Delete ${t.label}`} onClick={() => setDel(t)} className="rounded p-1 text-ink-400 hover:bg-danger-soft hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></button>
                  </span>
                ) : null },
              ]} />
          </Card>
          <SampleDataNote className="mt-3">Counts are from sample candidates. Automatic tags are set and removed by the system from verified records and cannot be edited by hand.</SampleDataNote>
        </div>
      )}

      {tab === 'rules' && (
        <div className="space-y-5">
          <Alert tone="info" title="How automatic tagging works">Each time a candidate's verified state changes (payment, assessment, security review, counselling, enrollment, placement) the lifecycle tags are recalculated from that state. If someone removes a lifecycle tag by hand it is restored on the next recalculation, and mutually exclusive tags such as the payment status can never appear together. Manual and custom tags are left untouched.</Alert>
          {RULES.map((r) => (
            <Card key={r.group}>
              <CardHeader title={r.group} />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px]">
                  <thead className="bg-surface"><tr><th className="th w-[30%] pl-5">Tag</th><th className="th">Applied when</th><th className="th w-[26%] pr-5">Automation it starts</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {r.rows.map(([tag, when, auto]) => (
                      <tr key={tag}>
                        <td className="td pl-5 align-top"><span className="tabular text-[12px] font-semibold text-ink-900">{tag}</span></td>
                        <td className="td align-top text-[13px]">{when}</td>
                        <td className="td pr-5 align-top text-[13px]">{auto ? <span className="inline-flex items-start gap-1.5 text-ink-900"><Workflow className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />{auto}</span> : <span className="text-ink-300">None</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
          <p className="text-xs text-ink-400">Message rules and delays are configured in <Link href="/super-admin/automations" className="font-medium text-ink-700 underline">Automation Rules</Link>.</p>
        </div>
      )}

      {tab === 'bulk' && (
        <Card>
          <CardHeader title="Bulk tagging" description="Filter and select candidates, then apply or remove a manual tag. Lifecycle tags are not offered here because they follow verified records." />
          <div className="grid gap-3 border-b border-line px-5 py-4 sm:grid-cols-[240px_1fr]">
            <Field label="Tag to apply or remove"><Select value={bulkTag} onChange={(e) => setBulkTag(e.target.value)} data-testid="bulk-tag"><option value="">Choose a manual tag</option>{manualTags.map((t) => <option key={t.key} value={t.key}>{t.label} ({t.group})</option>)}</Select></Field>
            <Field label="Reason (saved in tag history)"><Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example: asked for a callback next month" maxLength={120} /></Field>
          </div>
          <DataTable rows={db.students} columns={studentCols} rowKey={(s) => s.id} pageSize={10} selectable exportName="candidates-by-tag"
            search={(s) => `${s.name} ${s.id} ${s.email} ${s.city}`} searchPlaceholder="Search candidates"
            filters={[
              { key: 'tag', label: 'Has tag', options: db.tags.map((t) => ({ value: t.key, label: t.label })), get: (s) => s.tags },
              { key: 'stage', label: 'Stage', options: db.crmStages.map((st) => ({ value: st, label: st })), get: (s) => s.crmStage },
              { key: 'source', label: 'Source', options: Object.entries(SOURCE_NAME).map(([value, l]) => ({ value, label: l })), get: (s) => s.leadSource },
            ]}
            bulkActions={(ids, clear) => (<><Button size="sm" variant="dark" onClick={() => applyBulk(ids, true, clear)} data-testid="bulk-apply">Apply tag</Button><Button size="sm" variant="outline" onClick={() => applyBulk(ids, false, clear)}>Remove tag</Button></>)}
            emptyTitle="No candidates match" emptyDescription="Change the search or filters." />
          
        </Card>
      )}

      {tab === 'history' && (
        <Card>
          <DataTable rows={db.tagHistory} columns={historyCols} rowKey={(h) => h.id} pageSize={25} exportName="tag-history" initialSort={{ key: 'at', dir: 'desc' }}
            search={(h) => `${students.get(h.studentId)?.name ?? ''} ${h.studentId} ${h.tag} ${h.by} ${h.reason}`} searchPlaceholder="Search candidate, tag or reason"
            filters={[
              { key: 'action', label: 'Change', options: [{ value: 'ADDED', label: 'Added' }, { value: 'REMOVED', label: 'Removed' }], get: (h) => h.action },
              { key: 'tag', label: 'Tag', options: db.tags.map((t) => ({ value: t.key, label: t.label })), get: (h) => h.tag },
              { key: 'by', label: 'By', options: [...new Set(db.tagHistory.map((h) => h.by))].map((b) => ({ value: b, label: b })), get: (h) => h.by },
            ]}
            emptyTitle="No tag changes yet" emptyDescription="Every automatic and manual tag change is recorded here." />
          
        </Card>
      )}

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="Create custom tag" size="sm"
        footer={<><Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button><Button variant="dark" disabled={tagKeyFrom(label).length < 2} onClick={() => { const r = createTag({ label, group, color }, actor); if (r.ok) { setCreateOpen(false); toast({ tone: 'success', title: 'Tag created', description: r.key }); } else toast({ tone: 'error', title: 'Could not create tag', description: r.reason }); }} data-testid="create-tag-save">Create tag</Button></>}>
        <div className="space-y-3">
          <Field label="Tag name" required hint={label ? `Saved as ${tagKeyFrom(label) || '...'}` : 'Letters, digits and spaces'}><Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="For example: Callback next month" maxLength={40} data-testid="create-tag-name" /></Field>
          <Field label="Group"><Input value={group} onChange={(e) => setGroup(e.target.value)} list="tag-groups" maxLength={30} /><datalist id="tag-groups">{[...new Set(['Custom', ...groups])].map((g) => <option key={g} value={g} />)}</datalist></Field>
          <Field label="Colour"><div className="flex flex-wrap gap-1.5">{COLORS.map((c) => <button key={c} type="button" onClick={() => setColor(c)} aria-pressed={color === c} className={`rounded-md p-0.5 ${color === c ? 'ring-2 ring-ink' : ''}`}><Badge tone={c}>{c}</Badge></button>)}</div></Field>
        </div>
      </Dialog>

      <Dialog open={!!edit} onClose={() => setEdit(null)} title={`Edit ${edit?.label ?? 'tag'}`} size="sm"
        footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button variant="dark" onClick={() => { if (!edit) return; updateTag(edit.key, { group: group.trim() || 'Custom', color }, actor); setEdit(null); toast({ tone: 'success', title: 'Tag updated' }); }}>Save</Button></>}>
        <div className="space-y-3">
          <Field label="Group"><Input value={group} onChange={(e) => setGroup(e.target.value)} maxLength={30} /></Field>
          <Field label="Colour"><div className="flex flex-wrap gap-1.5">{COLORS.map((c) => <button key={c} type="button" onClick={() => setColor(c)} aria-pressed={color === c} className={`rounded-md p-0.5 ${color === c ? 'ring-2 ring-ink' : ''}`}><Badge tone={c}>{c}</Badge></button>)}</div></Field>
        </div>
      </Dialog>

      <ConfirmDialog open={!!del} onClose={() => setDel(null)} tone="danger" confirmLabel="Delete tag" title={`Delete ${del?.label ?? 'tag'}?`}
        description={`This removes the tag from ${usage.get(del?.key ?? '') ?? 0} candidate(s). The removal is recorded in tag history.`}
        onConfirm={() => { if (del) { deleteTag(del.key, actor); toast({ tone: 'success', title: 'Tag deleted' }); } }} />

      <Dialog open={!!viewTag} onClose={() => setViewTag(null)} title={`Candidates tagged ${viewTag?.label ?? ''}`} description={viewTag && isDerived(viewTag.key) ? 'Automatic lifecycle tag' : 'Manual tag'} size="lg"
        footer={<Button variant="outline" onClick={() => setViewTag(null)}>Close</Button>}>
        {viewTag && (() => {
          const list = db.students.filter((s) => s.tags.includes(viewTag.key));
          return list.length ? (
            <ul className="divide-y divide-line">
              {list.map((s) => <li key={s.id} className="flex items-center justify-between gap-3 py-2.5"><CandidateCell student={s} id={s.id} /><span className="text-[12.5px] text-ink-500">{s.crmStage}</span></li>)}
            </ul>
          ) : <EmptyState icon={TagsIcon} title="No candidates have this tag" description="It will appear here as soon as it is applied." />;
        })()}
      </Dialog>
    </div>
  );
}
