'use client';
import * as React from 'react';
import Link from 'next/link';
import { AlertTriangle, BellRing, CheckCircle2, Clock, Mail, MessageCircle, Moon, Pencil, Send, ShieldCheck } from 'lucide-react';
import type { AutomationRule, DemoDB, NotificationTemplate } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, Checkbox, DemoBadge, Dialog, Field, Input, PageHeader, PageSkeleton, Select, StatusBadge, Switch, Tabs, Textarea, buttonClass, useToast } from '@/components/ui';
import { MessagePreview } from '@/components/ops/shared';
import { baseVars, render } from '@/features/automation/engine';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { saveTemplate, sendTestNotification, updateRule } from '@/services/mock/actions-ops';
import { cn, fmtDateTime, titleCase } from '@/lib/utils';

const TABS = ['rules', 'whatsapp', 'email'] as const;
const TRIGGER_LABEL: Record<string, string> = {
  REGISTRATION_COMPLETED: 'Registration completed', PAYMENT_SUCCESS: 'Payment verified', ACCESS_EXPIRED: 'Access expired', TEST_COMPLETED: 'Assessment submitted', REPORT_AVAILABLE: 'Report released',
  COUNSELLING_BOOKED: 'Counselling booked', COUNSELLING_REMINDER: 'One hour before counselling', TRAINING_ENROLLED: 'Training enrollment', INTERVIEW_SCHEDULED: 'Interview scheduled',
};
const CANCEL_LABEL: Record<string, string> = { PAYMENT_SUCCESS: 'Payment is completed or refunded', TEST_STARTED: 'Assessment is started or access has expired', COUNSELLING_CANCELLED: 'Session is cancelled', NEVER: 'Never cancelled' };
const EXTRA_VARS = { session_datetime: '12 Dec 2026, 4:00 pm IST', counsellor_name: 'Demo Counsellor', company_name: 'Sample Capital Advisors' };
const VAR_HELP: Record<string, string> = {
  student_name: 'First name', candidate_id: 'Candidate ID', amount: 'Amount paid', payment_id: 'Payment reference', test_duration: 'Assessment duration', expiry_datetime: 'Access expiry (IST)',
  support_email: 'Support email', session_datetime: 'Session or interview time', counsellor_name: 'Counsellor name', company_name: 'Employer name',
};
const PROMO = /\b(discount|offer price|limited seats|enrol now|enroll now|buy now|% off|course fee|special price|hurry)\b/i;
const delayLabel = (m: number) => m === 0 ? 'Immediately' : m % 1440 === 0 ? `${m / 1440} day${m === 1440 ? '' : 's'} later` : m % 60 === 0 ? `${m / 60} hour${m === 60 ? '' : 's'} later` : `${m} minutes later`;

function TemplateEditor({ db, channel }: { db: DemoDB; channel: 'WHATSAPP' | 'EMAIL' }) {
  const actor = useActor();
  const toast = useToast();
  const templates = db.templates.filter((t) => t.channel === channel);
  const [key, setKey] = React.useState(templates[0]?.key ?? '');
  const tpl = templates.find((t) => t.key === key) ?? templates[0];
  const [draft, setDraft] = React.useState<Pick<NotificationTemplate, 'name' | 'subject' | 'body' | 'buttonLabel'>>({ name: '', body: '' });
  const [sampleId, setSampleId] = React.useState(db.students.find((s) => s.access)?.id ?? db.students[0]?.id ?? '');
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);
  const tplKey = tpl?.key; const tplUpdated = tpl?.updatedAt;
  React.useEffect(() => {
    if (tpl) setDraft({ name: tpl.name, subject: tpl.subject, body: tpl.body, buttonLabel: tpl.buttonLabel });
    // Reset the draft only when a different template is opened or the stored one is saved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tplKey, tplUpdated]);
  if (!tpl) return null;
  const sample = db.students.find((s) => s.id === sampleId) ?? db.students[0];
  const vars = { ...baseVars(db, sample), ...EXTRA_VARS };
  const dirty = draft.name !== tpl.name || (draft.subject ?? '') !== (tpl.subject ?? '') || draft.body !== tpl.body || (draft.buttonLabel ?? '') !== (tpl.buttonLabel ?? '');
  const unknown = [...new Set([...`${draft.subject ?? ''} ${draft.body}`.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))].filter((v) => !(v in vars));
  const promo = tpl.category === 'TRANSACTIONAL' && PROMO.test(draft.body);
  const usedBy = db.rules.filter((r) => `${channel === 'WHATSAPP' ? 'wa' : 'em'}_${r.templateKey}` === tpl.key);
  const insert = (v: string) => {
    const el = bodyRef.current; const token = `{{${v}}}`;
    const start = el?.selectionStart ?? draft.body.length, end = el?.selectionEnd ?? draft.body.length;
    setDraft((d) => ({ ...d, body: d.body.slice(0, start) + token + d.body.slice(end) }));
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(start + token.length, start + token.length); });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
      <Card className="h-fit overflow-hidden">
        <ul className="scroll-thin max-h-[640px] divide-y divide-line overflow-y-auto" aria-label={`${channel === 'WHATSAPP' ? 'WhatsApp' : 'Email'} templates`}>
          {templates.map((t) => (
            <li key={t.key}>
              <button onClick={() => setKey(t.key)} aria-current={t.key === tpl.key} className={cn('block w-full px-4 py-3 text-left transition hover:bg-surface', t.key === tpl.key && 'bg-brand-50 hover:bg-brand-50')}>
                <p className="text-[13px] font-semibold text-ink-900">{t.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5"><Badge tone={t.category === 'TRANSACTIONAL' ? 'blue' : t.category === 'REMINDER' ? 'amber' : 'purple'}>{titleCase(t.category)}</Badge>{channel === 'WHATSAPP' && <Badge tone={t.approved ? 'green' : 'slate'}>{t.approved ? 'Approved' : 'Needs approval'}</Badge>}</div>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Edit template" description={`Key ${tpl.key} · updated ${fmtDateTime(tpl.updatedAt)}`} />
          <CardBody className="space-y-3">
            <Field label="Template name"><Input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} maxLength={80} /></Field>
            {channel === 'EMAIL' && <Field label="Subject line"><Input value={draft.subject ?? ''} onChange={(e) => setDraft((d) => ({ ...d, subject: e.target.value }))} maxLength={150} /></Field>}
            <Field label="Message body" hint={channel === 'WHATSAPP' ? 'Wrap text in asterisks for bold, as in WhatsApp.' : undefined}>
              <Textarea ref={bodyRef} rows={channel === 'EMAIL' ? 12 : 9} value={draft.body} onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))} className="font-mono text-[12.5px] leading-relaxed" data-testid="template-body" />
            </Field>
            <div>
              <p className="text-[12px] font-medium text-ink-500">Variables (click to insert)</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">{Object.keys(vars).map((v) => <button key={v} type="button" onClick={() => insert(v)} title={VAR_HELP[v]} className="tabular rounded-md border border-line bg-surface px-1.5 py-0.5 text-[11.5px] text-ink-700 hover:border-ink-300 hover:bg-white">{`{{${v}}}`}</button>)}</div>
            </div>
            <Field label="Button label" hint="Optional call to action"><Input value={draft.buttonLabel ?? ''} onChange={(e) => setDraft((d) => ({ ...d, buttonLabel: e.target.value || undefined }))} maxLength={25} /></Field>
            {unknown.length > 0 && <Alert tone="warning" title="Unknown variable">{unknown.map((v) => `{{${v}}}`).join(', ')} will be sent as plain text because no value exists for it.</Alert>}
            {promo && <Alert tone="warning" title="Promotional wording in a transactional message">Transactional messages must stay free of course pitches. WhatsApp also rejects utility templates that contain promotions.</Alert>}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <p className="text-[12px] text-ink-400">Used by {usedBy.length ? usedBy.map((r) => r.name).join('; ') : 'no rule'}.</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={!dirty} onClick={() => setDraft({ name: tpl.name, subject: tpl.subject, body: tpl.body, buttonLabel: tpl.buttonLabel })}>Discard</Button>
                <Button variant="dark" size="sm" disabled={!dirty || draft.body.trim().length < 10 || draft.name.trim().length < 3} onClick={() => { saveTemplate(tpl.key, { ...draft, name: draft.name.trim() }, actor); toast({ tone: 'success', title: 'Template saved', description: channel === 'WHATSAPP' && draft.body !== tpl.body ? 'A changed WhatsApp body needs provider approval again before real sending.' : undefined }); }} data-testid="template-save">Save template</Button>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="h-fit">
          <CardHeader title="Live preview" description="Rendered with a sample candidate's data" action={<DemoBadge label="Preview" />} />
          <CardBody className="space-y-3">
            <Field label="Preview as"><Select value={sample.id} onChange={(e) => setSampleId(e.target.value)}>{db.students.slice(0, 40).map((s) => <option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}</Select></Field>
            <div data-testid="template-preview"><MessagePreview channel={channel} subject={draft.subject ? render(draft.subject, vars) : undefined} body={render(draft.body, vars)} button={draft.buttonLabel} to={channel === 'WHATSAPP' ? `+91 ${sample.phone}` : sample.email} /></div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12px] text-ink-400">Sample session and employer values are placeholders.</p>
              <Button variant="outline" size="sm" disabled={dirty} title={dirty ? 'Save the template first' : undefined} onClick={() => { sendTestNotification(tpl.key, sample.id, actor); toast({ tone: 'success', title: 'Test written to the outbox', description: 'Nothing was sent outside this browser.' }); }}><Send className="h-3.5 w-3.5" />Send test to outbox</Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default function AutomationPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [edit, setEdit] = React.useState<AutomationRule | null>(null);
  const [delay, setDelay] = React.useState(0); const [unit, setUnit] = React.useState<'min' | 'hour'>('min');
  const [channels, setChannels] = React.useState<AutomationRule['channels']>([]); const [quiet, setQuiet] = React.useState(false);

  if (!db) return <PageSkeleton />;
  const wa = db.settings.integrations.whatsapp, em = db.settings.integrations.email;
  const openEdit = (r: AutomationRule) => { setEdit(r); const h = r.delayMinutes >= 60 && r.delayMinutes % 60 === 0; setUnit(h ? 'hour' : 'min'); setDelay(h ? r.delayMinutes / 60 : r.delayMinutes); setChannels(r.channels); setQuiet(r.quietHours); };
  const tplFor = (r: AutomationRule, ch: 'WHATSAPP' | 'EMAIL') => db.templates.find((t) => t.key === `${ch === 'WHATSAPP' ? 'wa' : 'em'}_${r.templateKey}`);

  return (
    <div>
      <PageHeader eyebrow="Automation" title="WhatsApp and email automation" description="Rules decide when a message is queued. Templates decide what it says. Reminders are cancelled automatically when they stop being relevant."
        actions={<><DemoBadge label="Demo mode · simulated sending" /><Link href="/admin/notifications" className={buttonClass('outline', 'sm')}><BellRing className="h-4 w-4" />Notification logs</Link></>} />

      <Alert tone="warning" title="Messages are not sent in this preview" className="mb-5">
        Every message is written to a notification outbox inside this browser. Real delivery starts once the WhatsApp Business provider (with approved utility templates) and the transactional email provider are connected with server-side credentials. Current status: WhatsApp <strong>{wa?.status === 'CONNECTED' ? 'connected' : 'simulated'}</strong>, email <strong>{em?.status === 'CONNECTED' ? 'connected' : 'simulated'}</strong>.
      </Alert>

      <Tabs className="mb-5" value={tab} onChange={(v) => setTab(v as typeof TABS[number])} tabs={[
        { value: 'rules', label: 'Automation rules', count: db.rules.length }, { value: 'whatsapp', label: 'WhatsApp templates', count: db.templates.filter((t) => t.channel === 'WHATSAPP').length },
        { value: 'email', label: 'Email templates', count: db.templates.filter((t) => t.channel === 'EMAIL').length },
      ]} />

      {tab === 'rules' && (
        <div className="space-y-5">
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px]">
                <thead className="bg-surface"><tr><th className="th pl-5">Rule</th><th className="th">Trigger</th><th className="th">Timing</th><th className="th">Channels and template</th><th className="th">Cancelled when</th><th className="th">Quiet hours</th><th className="th">Enabled</th><th className="th pr-5" /></tr></thead>
                <tbody className="divide-y divide-line">
                  {db.rules.map((r) => (
                    <tr key={r.id} className={cn(!r.enabled && 'bg-surface/60')}>
                      <td className="td pl-5"><p className={cn('max-w-[240px] text-sm font-medium', r.enabled ? 'text-ink-900' : 'text-ink-400')}>{r.name}</p></td>
                      <td className="td text-[13px]">{TRIGGER_LABEL[r.trigger] ?? titleCase(r.trigger)}</td>
                      <td className="td"><span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-ink-900"><Clock className="h-3.5 w-3.5 text-ink-400" />{delayLabel(r.delayMinutes)}</span></td>
                      <td className="td">
                        <div className="flex flex-col gap-1">
                          {r.channels.map((ch) => { const t = tplFor(r, ch); return (
                            <span key={ch} className="flex items-start gap-1.5 text-[12.5px]">{ch === 'WHATSAPP' ? <MessageCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" /> : <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />}
                              {t ? <button onClick={() => setTab(ch === 'WHATSAPP' ? 'whatsapp' : 'email')} className="text-left text-ink-700 underline-offset-2 hover:underline">{t.name}</button> : <span className="text-danger">No {ch === 'WHATSAPP' ? 'WhatsApp' : 'email'} template</span>}</span>
                          ); })}
                        </div>
                      </td>
                      <td className="td text-[13px] text-ink-500">{CANCEL_LABEL[r.cancelWhen] ?? titleCase(r.cancelWhen)}</td>
                      <td className="td">{r.quietHours ? <Badge tone="indigo"><Moon className="h-3 w-3" />Respected</Badge> : <span className="text-[12.5px] text-ink-400">Sends any time</span>}</td>
                      <td className="td"><Switch checked={r.enabled} onChange={(v) => { updateRule(r.id, { enabled: v }, actor); toast({ tone: 'success', title: v ? 'Rule enabled' : 'Rule paused', description: r.name }); }} label={`${r.name} enabled`} /></td>
                      <td className="td pr-5 text-right"><Button size="sm" variant="outline" onClick={() => openEdit(r)} aria-label={`Edit ${r.name}`}><Pencil className="h-3.5 w-3.5" />Edit</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-5 md:grid-cols-3">
            <Card><CardBody>
              <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><CheckCircle2 className="h-4 w-4 text-success" />Instant confirmations, all day</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-500">Transactional messages such as the payment confirmation are queued the moment the server verifies the event. They never wait for office hours or for an admin.</p>
            </CardBody></Card>
            <Card><CardBody>
              <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><Moon className="h-4 w-4 text-indigo-600" />Quiet hours: 9:00 pm to 8:00 am IST</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-500">Delayed reminders that would land overnight are held until 8:00 am India time. All schedules are stored in UTC and evaluated in Asia/Kolkata.</p>
            </CardBody></Card>
            <Card><CardBody>
              <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><ShieldCheck className="h-4 w-4 text-ink-500" />Consent, retries and cancellation</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-500">Marketing templates go only to candidates who opted in. Failed sends are retried up to three times, then logged as failed. Queued reminders are cancelled when the condition in the table is met.</p>
            </CardBody></Card>
          </div>
        </div>
      )}

      {tab === 'whatsapp' && <TemplateEditor key="wa" db={db} channel="WHATSAPP" />}
      {tab === 'email' && <TemplateEditor key="em" db={db} channel="EMAIL" />}

      <Dialog open={!!edit} onClose={() => setEdit(null)} title="Edit automation rule" description={edit?.name}
        footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button variant="dark" disabled={channels.length === 0 || !Number.isFinite(delay) || delay < 0} onClick={() => { if (!edit) return; updateRule(edit.id, { delayMinutes: unit === 'hour' ? delay * 60 : delay, channels, quietHours: quiet }, actor); setEdit(null); toast({ tone: 'success', title: 'Rule updated', description: 'Applies to messages queued from now on.' }); }} data-testid="rule-save">Save rule</Button></>}>
        {edit && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Trigger"><Input value={TRIGGER_LABEL[edit.trigger] ?? edit.trigger} disabled readOnly /></Field>
              <Field label="Cancelled when"><Input value={CANCEL_LABEL[edit.cancelWhen] ?? edit.cancelWhen} disabled readOnly /></Field>
            </div>
            <Field label="Send after the trigger" hint="Use 0 to send immediately.">
              <div className="flex gap-2"><Input type="number" min={0} max={unit === 'hour' ? 720 : 43200} value={delay} onChange={(e) => setDelay(Number(e.target.value))} className="w-28" data-testid="rule-delay" /><Select value={unit} onChange={(e) => setUnit(e.target.value as 'min' | 'hour')} className="w-32"><option value="min">minutes</option><option value="hour">hours</option></Select></div>
            </Field>
            <fieldset>
              <legend className="text-[13px] font-medium text-ink-900">Channels</legend>
              <div className="mt-2 flex flex-wrap gap-4">
                {(['WHATSAPP', 'EMAIL'] as const).map((ch) => { const has = !!tplFor(edit, ch); return (
                  <label key={ch} className={cn('flex items-center gap-2 text-sm', has ? 'text-ink-900' : 'text-ink-400')}>
                    <Checkbox checked={channels.includes(ch)} disabled={!has} onChange={(e) => setChannels((c) => e.target.checked ? [...new Set([...c, ch])] : c.filter((x) => x !== ch))} />
                    {ch === 'WHATSAPP' ? 'WhatsApp' : 'Email'}{!has && ' (no template)'}
                  </label>
                ); })}
              </div>
              {channels.length === 0 && <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-danger"><AlertTriangle className="h-3.5 w-3.5" />Select at least one channel.</p>}
            </fieldset>
            <div className="flex items-center gap-2.5 text-[13px] text-ink-900"><Switch checked={quiet} onChange={setQuiet} label="Respect quiet hours" />Respect quiet hours (9:00 pm to 8:00 am IST) for delayed sends</div>
            <p className="flex items-center gap-2 text-[12.5px] text-ink-500">Template status: {(['WHATSAPP', 'EMAIL'] as const).filter((ch) => tplFor(edit, ch)).map((ch) => <StatusBadge key={ch} status={tplFor(edit, ch)!.approved ? 'APPROVED' : 'PENDING'} label={`${ch === 'WHATSAPP' ? 'WhatsApp' : 'Email'} ${tplFor(edit, ch)!.approved ? 'approved' : 'needs approval'}`} />)}</p>
          </div>
        )}
      </Dialog>
    </div>
  );
}
