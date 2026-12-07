'use client';
import * as React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { AutomationRule, NotificationLog } from '@/types';
import { Alert, Button, Checkbox, ConfirmDialog, DemoBadge, Drawer, Field, Input, MetricStrip, PageHeader, PageSkeleton, Select, Switch, Tabs, Textarea, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Dot, RowMenu, SimpleTable, delayLabel, useGuarded } from '@/components/super/org/shared';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { deleteAutomationRule, retryFailedNotifications, saveAutomationRule, setRuleEnabled, type RuleInput } from '@/services/mock/actions-org';
import { fmtDateTime, titleCase } from '@/lib/utils';

const TABS = ['rules', 'delivery', 'performance'] as const;
const TRIGGERS: Record<string, string> = {
  REGISTRATION_COMPLETED: 'Registration completed', PAYMENT_SUCCESS: 'Payment verified', ACCESS_EXPIRED: 'Access expired', TEST_COMPLETED: 'Assessment submitted', REPORT_AVAILABLE: 'Report released',
  COUNSELLING_BOOKED: 'Counselling booked', COUNSELLING_REMINDER: 'One hour before counselling', TRAINING_ENROLLED: 'Training enrolment', INTERVIEW_SCHEDULED: 'Interview scheduled',
};
const CANCEL: Record<string, string> = { NEVER: 'Always send', PAYMENT_SUCCESS: 'Payment still pending', TEST_STARTED: 'Assessment not started and access valid', COUNSELLING_CANCELLED: 'Session not cancelled' };
const RECIPIENT = { CANDIDATE: 'Candidate', COUNSELLOR: 'Assigned counsellor', ADMIN: 'Operations admin' } as const;
const CH = { WHATSAPP: 'WhatsApp', EMAIL: 'Email' } as const;
const retryOf = (r: AutomationRule) => r.retry ?? { attempts: 2, backoffMinutes: 15 };
const retryLabel = (r: AutomationRule) => { const x = retryOf(r); return x.attempts === 0 ? 'No retry' : `${x.attempts} × ${delayLabel(x.backoffMinutes)}`; };
const conditionLabel = (r: AutomationRule) => [CANCEL[r.cancelWhen] ?? titleCase(r.cancelWhen), r.conditions].filter((x) => x && x !== CANCEL.NEVER).join('; ') || 'None';
const STATUS_TONE: Record<NotificationLog['status'], 'green' | 'amber' | 'red' | 'grey' | 'blue'> = { QUEUED: 'amber', SENT: 'blue', DELIVERED: 'green', READ: 'green', FAILED: 'red', CANCELLED: 'grey' };
const rate = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : '—');

export default function AutomationsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const { run, busy } = useGuarded();
  const [tab, setTab] = useTab(TABS);
  const [form, setForm] = React.useState<RuleInput | null>(null);
  const [error, setError] = React.useState('');
  const [remove, setRemove] = React.useState<AutomationRule | null>(null);
  if (!db) return <PageSkeleton />;

  // Rules store a base key; each channel has its own template record (wa_<key>, em_<key>).
  const PREFIX = { WHATSAPP: 'wa', EMAIL: 'em' } as const;
  const tplFor = (base: string, ch: 'WHATSAPP' | 'EMAIL') => db.templates.find((t) => t.key === `${PREFIX[ch]}_${base}`);
  const templateKeys = [...new Set(db.templates.map((t) => t.key.replace(/^(wa|em)_/, '')))];
  const templateName = (base: string) => (tplFor(base, 'WHATSAPP') ?? tplFor(base, 'EMAIL'))?.name ?? base;
  const logTemplate = (key: string) => db.templates.find((t) => t.key === key)?.name ?? key;
  const student = (id: string) => db.students.find((s) => s.id === id);
  const open = (r: AutomationRule) => { setError(''); setForm({ ...r, recipient: r.recipient ?? 'CANDIDATE', retry: retryOf(r), conditions: r.conditions ?? '' }); };
  const submit = () => form && run('settings', 'configure', () => {
    const r = saveAutomationRule(form, actor);
    if (!r.ok) { setError(r.reason ?? 'Could not save.'); return false; }
    toast({ tone: 'success', title: form.id ? 'Rule saved' : 'Rule created' }); setForm(null);
  });

  const ruleCols: Column<AutomationRule>[] = [
    { key: 'name', header: 'Rule', locked: true, sort: (r) => r.name, csv: (r) => r.name, cell: (r) => <button type="button" onClick={() => open(r)} className="block max-w-[260px] text-left font-medium text-ink-900 hover:underline" data-testid={`rule-${r.id}`}>{r.name}</button> },
    { key: 'trigger', header: 'Trigger', cell: (r) => TRIGGERS[r.trigger] ?? titleCase(r.trigger), sort: (r) => r.trigger, csv: (r) => TRIGGERS[r.trigger] ?? r.trigger },
    { key: 'delay', header: 'Delay', cell: (r) => <span className="whitespace-nowrap">{delayLabel(r.delayMinutes)}</span>, sort: (r) => r.delayMinutes, csv: (r) => r.delayMinutes },
    { key: 'conditions', header: 'Conditions', cell: (r) => <span className="block max-w-[190px] text-ink-700">{conditionLabel(r)}{r.quietHours && <span className="block text-[12px] text-ink-500">Quiet hours apply</span>}</span>, csv: conditionLabel },
    { key: 'template', header: 'Template and channel', csv: (r) => `${r.templateKey} (${r.channels.join(' + ')})`, cell: (r) => <span className="block max-w-[230px]"><Link href={`/super-admin/templates?key=${PREFIX[r.channels[0] ?? 'WHATSAPP']}_${r.templateKey}${r.channels[0] === 'EMAIL' ? '&tab=email' : ''}`} className="link">{templateName(r.templateKey)}</Link><span className="block text-[12px] text-ink-500">{r.channels.map((c) => CH[c]).join(' and ')}</span></span> },
    { key: 'recipient', header: 'Recipient', cell: (r) => RECIPIENT[r.recipient ?? 'CANDIDATE'], csv: (r) => r.recipient ?? 'CANDIDATE' },
    { key: 'retry', header: 'Retry policy', cell: (r) => <span className="whitespace-nowrap">{retryLabel(r)}</span>, csv: retryLabel },
    { key: 'status', header: 'Status', sort: (r) => (r.enabled ? 1 : 0), csv: (r) => (r.enabled ? 'Active' : 'Paused'), cell: (r) => <Switch checked={r.enabled} label={`${r.name} ${r.enabled ? 'active' : 'paused'}`} onChange={(v) => run('settings', 'configure', () => { setRuleEnabled(r.id, v, actor); })} /> },
    { key: 'actions', header: '', align: 'right', locked: true, cell: (r) => <RowMenu items={[{ label: 'Edit rule', onClick: () => open(r) }, { label: 'Duplicate', onClick: () => { setError(''); setForm({ ...r, id: undefined, name: `${r.name} (copy)`, enabled: false, retry: retryOf(r), recipient: r.recipient ?? 'CANDIDATE' }); } }, { label: 'Delete rule', danger: true, onClick: () => setRemove(r) }]} /> },
  ];

  const logs = db.notifications;
  const by = (s: NotificationLog['status']) => logs.filter((l) => l.status === s).length;
  const delivered = by('DELIVERED') + by('READ');
  const logCols: Column<NotificationLog>[] = [
    { key: 'at', header: 'Queued', cell: (l) => <span className="whitespace-nowrap">{fmtDateTime(l.queuedAt)}</span>, sort: (l) => l.queuedAt, csv: (l) => l.queuedAt },
    { key: 'cand', header: 'Candidate', cell: (l) => { const s = student(l.studentId); return <Link href={`/admin/candidates/${l.studentId}`} className="block"><span className="block text-ink-900 hover:underline">{s?.name ?? l.studentId}</span><span className="block text-[12px] text-ink-500">{l.studentId}</span></Link>; }, csv: (l) => student(l.studentId)?.name ?? l.studentId },
    { key: 'channel', header: 'Channel', cell: (l) => CH[l.channel], csv: (l) => l.channel },
    { key: 'template', header: 'Template', cell: (l) => logTemplate(l.template), csv: (l) => l.template },
    { key: 'to', header: 'Sent to', cell: (l) => l.to, csv: (l) => l.to, defaultHidden: true },
    { key: 'category', header: 'Category', cell: (l) => titleCase(l.category), csv: (l) => l.category, defaultHidden: true },
    { key: 'status', header: 'Status', sort: (l) => l.status, csv: (l) => l.status, cell: (l) => <span className="block max-w-[300px]"><Dot tone={STATUS_TONE[l.status]}>{titleCase(l.status)}</Dot>
      <span className={l.error ? 'block text-[12px] text-danger' : 'block text-[12px] text-ink-500'}>{l.error ?? (l.sentAt ? `Sent ${fmtDateTime(l.sentAt)}` : l.status === 'QUEUED' && l.scheduledFor ? `Due ${fmtDateTime(l.scheduledFor)}` : '')}</span></span> },
    { key: 'attempts', header: 'Attempts', align: 'right', cell: (l) => l.attempts, sort: (l) => l.attempts, csv: (l) => l.attempts },
    { key: 'sent', header: 'Sent at', cell: (l) => (l.sentAt ? <span className="whitespace-nowrap">{fmtDateTime(l.sentAt)}</span> : '—'), csv: (l) => l.sentAt ?? '', defaultHidden: true },
    { key: 'error', header: 'Error', cell: (l) => l.error ?? '', csv: (l) => l.error ?? '', defaultHidden: true },
  ];

  const perf = db.rules.map((r) => {
    const mine = logs.filter((l) => { const rid = (l as { ruleId?: string }).ruleId; return rid ? rid === r.id : l.template === `${PREFIX[l.channel]}_${r.templateKey}` && r.channels.includes(l.channel); });
    const sent = mine.filter((l) => ['SENT', 'DELIVERED', 'READ'].includes(l.status)).length;
    return { r, total: mine.length, sent, delivered: mine.filter((l) => l.status === 'DELIVERED' || l.status === 'READ').length, read: mine.filter((l) => l.status === 'READ').length, failed: mine.filter((l) => l.status === 'FAILED').length, cancelled: mine.filter((l) => l.status === 'CANCELLED').length, queued: mine.filter((l) => l.status === 'QUEUED').length };
  });
  const chan = (['WHATSAPP', 'EMAIL'] as const).map((c) => { const m = logs.filter((l) => l.channel === c); const sent = m.filter((l) => ['SENT', 'DELIVERED', 'READ'].includes(l.status)).length; return { c, total: m.length, sent, delivered: m.filter((l) => l.status === 'DELIVERED' || l.status === 'READ').length, read: m.filter((l) => l.status === 'READ').length, failed: m.filter((l) => l.status === 'FAILED').length }; });

  return (
    <div>
      <PageHeader title={tab === 'rules' ? 'Automation rules' : tab === 'delivery' ? 'Notification delivery' : 'Automation performance'}
        description={tab === 'rules' ? 'When an event happens, wait, check the conditions, then send a template to a recipient.' : tab === 'delivery' ? 'Every message queued by the rules, with its delivery state.' : 'Delivery outcomes for each rule and channel.'}
        actions={<><DemoBadge label="Simulated sending" />{tab === 'rules' && <Button variant="primary" onClick={() => { setError(''); setForm({ name: '', trigger: 'PAYMENT_SUCCESS', delayMinutes: 0, channels: ['WHATSAPP'], templateKey: templateKeys[0] ?? '', cancelWhen: 'NEVER', enabled: false, quietHours: true, conditions: '', recipient: 'CANDIDATE', retry: { attempts: 2, backoffMinutes: 15 } }); }} data-testid="add-rule"><Plus className="h-4 w-4" />New rule</Button>}</>} />
      <Tabs className="mb-4" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[{ value: 'rules', label: 'Rules', count: db.rules.length }, { value: 'delivery', label: 'Delivery', count: logs.length }, { value: 'performance', label: 'Performance' }]} />

      {tab === 'rules' && <>
        <DataTable rows={db.rules} columns={ruleCols} rowKey={(r) => r.id} search={(r) => `${r.name} ${TRIGGERS[r.trigger] ?? r.trigger} ${templateName(r.templateKey)}`} searchPlaceholder="Search rules" exportName="automation-rules" storageKey="sa-rules"
          filters={[{ key: 'trigger', label: 'Trigger', options: Object.entries(TRIGGERS).map(([value, label]) => ({ value, label })), get: (r) => r.trigger }, { key: 'channel', label: 'Channel', options: [{ value: 'WHATSAPP', label: 'WhatsApp' }, { value: 'EMAIL', label: 'Email' }], get: (r) => r.channels }, { key: 'status', label: 'Status', options: [{ value: 'on', label: 'Active' }, { value: 'off', label: 'Paused' }], get: (r) => (r.enabled ? 'on' : 'off') }]} />
        <p className="mt-3 text-[12px] text-ink-400">In this preview a rule writes a simulated message to the outbox. No WhatsApp message or email leaves the browser. Reminders held during quiet hours go out at 08:00 IST.</p>
      </>}

      {tab === 'delivery' && <>
        <MetricStrip className="mb-4" items={[{ label: 'Messages', value: logs.length }, { label: 'Queued', value: by('QUEUED') }, { label: 'Delivered', value: delivered, hint: rate(delivered, logs.length - by('QUEUED') - by('CANCELLED')) + ' of sent' }, { label: 'Read', value: by('READ') }, { label: 'Failed', value: by('FAILED') }, { label: 'Cancelled', value: by('CANCELLED'), hint: 'Condition no longer met' }]} />
        <DataTable rows={logs} columns={logCols} rowKey={(l) => l.id} search={(l) => `${student(l.studentId)?.name ?? ''} ${l.studentId} ${l.to} ${l.template}`} searchPlaceholder="Search candidate, ID or template" exportName="notification-delivery" storageKey="sa-delivery" dateOf={(l) => l.queuedAt} dateLabel="Queued" initialSort={{ key: 'at', dir: 'desc' }} selectable
          bulkActions={(ids, clear) => <Button size="sm" variant="outline" onClick={() => run('settings', 'configure', () => { const n = retryFailedNotifications(ids, actor); toast(n ? { tone: 'success', title: `${n} message${n === 1 ? '' : 's'} queued again` } : { tone: 'info', title: 'Nothing to retry', description: 'Only failed messages can be retried.' }); clear(); })} data-testid="retry-failed">Retry failed</Button>}
          filters={[{ key: 'status', label: 'Status', options: (['QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'CANCELLED'] as const).map((s) => ({ value: s, label: titleCase(s) })), get: (l) => l.status }, { key: 'channel', label: 'Channel', options: [{ value: 'WHATSAPP', label: 'WhatsApp' }, { value: 'EMAIL', label: 'Email' }], get: (l) => l.channel }, { key: 'category', label: 'Category', options: ['TRANSACTIONAL', 'REMINDER', 'MARKETING'].map((s) => ({ value: s, label: titleCase(s) })), get: (l) => l.category }]}
          emptyTitle="No messages yet" emptyDescription="Messages appear here when a rule fires." />
        <p className="mt-3 text-[12px] text-ink-400">All delivery states here are simulated. They are not provider receipts.</p>
      </>}

      {tab === 'performance' && (
        <div className="space-y-4">
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">By rule</h2></div>
            <SimpleTable head={['Rule', 'Status', { label: 'Queued', align: 'right' }, { label: 'Sent', align: 'right' }, { label: 'Delivered', align: 'right' }, { label: 'Read', align: 'right' }, { label: 'Failed', align: 'right' }, { label: 'Cancelled', align: 'right' }, { label: 'Delivery rate', align: 'right' }, { label: 'Read rate', align: 'right' }]}
              rows={perf.map((p) => [<span key="n" className="text-ink-900">{p.r.name}</span>, p.r.enabled ? <Dot key="s" tone="green">Active</Dot> : <Dot key="s">Paused</Dot>, p.queued, p.sent, p.delivered, p.read, p.failed ? <span key="f" className="text-danger">{p.failed}</span> : 0, p.cancelled, rate(p.delivered, p.sent + p.failed), rate(p.read, p.delivered)])} />
          </section>
          <section className="panel overflow-hidden">
            <div className="panel-head"><h2 className="panel-title">By channel</h2></div>
            <SimpleTable head={['Channel', { label: 'Messages', align: 'right' }, { label: 'Sent', align: 'right' }, { label: 'Delivered', align: 'right' }, { label: 'Read', align: 'right' }, { label: 'Failed', align: 'right' }, { label: 'Delivery rate', align: 'right' }, { label: 'Read rate', align: 'right' }]}
              rows={chan.map((c) => [CH[c.c], c.total, c.sent, c.delivered, c.read, c.failed, rate(c.delivered, c.sent + c.failed), rate(c.read, c.delivered)])} />
          </section>
          <p className="text-[12px] text-ink-400">Counted from the simulated outbox in this browser. Read receipts for email are not tracked. Sample messages without a recorded rule are matched by template, so two rules sharing a template may both count them.</p>
        </div>
      )}

      <Drawer open={!!form} onClose={() => setForm(null)} width="lg" title={form?.id ? 'Edit rule' : 'New rule'} description="Changes apply to events that happen after saving. Messages already queued keep their schedule."
        footer={<><Button variant="outline" onClick={() => setForm(null)}>Cancel</Button><Button variant="primary" loading={busy} onClick={submit} data-testid="save-rule">{form?.id ? 'Save rule' : 'Create rule'}</Button></>}>
        {form && (
          <div className="space-y-4">
            {error && <Alert tone="error">{error}</Alert>}
            <Field label="Rule name" required htmlFor="ar-name"><Input id="ar-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="rule-name" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Trigger" htmlFor="ar-trigger"><Select id="ar-trigger" value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })}>{Object.entries(TRIGGERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
              <Field label="Delay after trigger (minutes)" htmlFor="ar-delay" hint={delayLabel(Math.max(0, Math.round(form.delayMinutes || 0)))}><Input id="ar-delay" type="number" min={0} max={43200} value={form.delayMinutes} onChange={(e) => setForm({ ...form, delayMinutes: Number(e.target.value) })} /></Field>
            </div>
            <Field label="Send only if" htmlFor="ar-cancel" hint="Checked again at send time. If it no longer holds, the message is cancelled."><Select id="ar-cancel" value={form.cancelWhen} onChange={(e) => setForm({ ...form, cancelWhen: e.target.value })}>{Object.entries(CANCEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
            <Field label="Additional condition" htmlFor="ar-cond" hint="Optional note describing an extra filter, for example a candidate type or tag. Recorded with the rule; not evaluated in the preview."><Textarea id="ar-cond" rows={2} value={form.conditions ?? ''} onChange={(e) => setForm({ ...form, conditions: e.target.value })} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Template" htmlFor="ar-template"><Select id="ar-template" value={form.templateKey} onChange={(e) => setForm({ ...form, templateKey: e.target.value })}>{templateKeys.map((k) => <option key={k} value={k}>{templateName(k)}</option>)}</Select></Field>
              <Field label="Recipient" htmlFor="ar-rec"><Select id="ar-rec" value={form.recipient ?? 'CANDIDATE'} onChange={(e) => setForm({ ...form, recipient: e.target.value as keyof typeof RECIPIENT })}>{Object.entries(RECIPIENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
            </div>
            <fieldset><legend className="mb-1.5 text-[13px] font-medium text-ink-900">Channels</legend>
              <div className="flex gap-5">{(['WHATSAPP', 'EMAIL'] as const).map((c) => { const has = !!tplFor(form.templateKey, c); return <label key={c} className="flex items-center gap-2 text-[13.5px] text-ink-700"><Checkbox checked={form.channels.includes(c)} disabled={!has} onChange={(e) => setForm({ ...form, channels: e.target.checked ? [...form.channels, c] : form.channels.filter((x) => x !== c) })} />{CH[c]}{!has && <span className="text-[12px] text-ink-400">no template</span>}</label>; })}</div>
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Retries on failure" htmlFor="ar-retry" hint="0 to 5"><Input id="ar-retry" type="number" min={0} max={5} value={form.retry?.attempts ?? 2} onChange={(e) => setForm({ ...form, retry: { attempts: Number(e.target.value), backoffMinutes: form.retry?.backoffMinutes ?? 15 } })} /></Field>
              <Field label="Minutes between retries" htmlFor="ar-backoff"><Input id="ar-backoff" type="number" min={1} max={1440} value={form.retry?.backoffMinutes ?? 15} onChange={(e) => setForm({ ...form, retry: { attempts: form.retry?.attempts ?? 2, backoffMinutes: Number(e.target.value) } })} /></Field>
            </div>
            <div className="divide-y divide-line rounded-md border border-line">
              <div className="flex items-center justify-between gap-4 px-3.5 py-3"><div><p className="text-[13.5px] font-medium text-ink-900">Respect quiet hours</p><p className="text-[12.5px] text-ink-500">Hold reminders between 21:00 and 08:00 IST. Transactional messages are never held.</p></div><Switch checked={form.quietHours} onChange={(v) => setForm({ ...form, quietHours: v })} label="Respect quiet hours" /></div>
              <div className="flex items-center justify-between gap-4 px-3.5 py-3"><div><p className="text-[13.5px] font-medium text-ink-900">Active</p><p className="text-[12.5px] text-ink-500">Paused rules queue nothing.</p></div><Switch checked={form.enabled} onChange={(v) => setForm({ ...form, enabled: v })} label="Rule active" /></div>
            </div>
          </div>
        )}
      </Drawer>
      <ConfirmDialog open={!!remove} onClose={() => setRemove(null)} tone="danger" title="Delete this rule?" description={`${remove?.name ?? ''}. Messages already queued are not removed.`} confirmLabel="Delete rule"
        onConfirm={() => remove && run('settings', 'configure', () => { deleteAutomationRule(remove.id, actor); toast({ tone: 'success', title: 'Rule deleted' }); })} />
    </div>
  );
}
