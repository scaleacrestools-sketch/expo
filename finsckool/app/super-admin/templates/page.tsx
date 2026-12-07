'use client';
import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import type { NotificationTemplate } from '@/types';
import { Alert, Button, DemoBadge, Field, Input, PageHeader, PageSkeleton, Select, Tabs, Textarea, useToast } from '@/components/ui';
import { Dot, useGuarded } from '@/components/super/org/shared';
import { baseVars, render } from '@/features/automation/engine';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { useDemo } from '@/services/mock/store';
import { saveMessageTemplate, sendTemplateTest } from '@/services/mock/actions-org';
import { cn, fmtDateTime, titleCase } from '@/lib/utils';

const TABS = ['whatsapp', 'email'] as const;
const VAR_HELP: Record<string, string> = {
  student_name: 'Candidate first name', candidate_id: 'Candidate ID', amount: 'Amount paid', payment_id: 'Gateway payment reference', test_duration: 'Assessment duration',
  expiry_datetime: 'Access expiry in IST', support_email: 'Support email', session_datetime: 'Counselling session time', counsellor_name: 'Counsellor name', company_name: 'Employer name',
};
const EXTRA = { session_datetime: '12 Dec 2026, 4:00 pm IST', counsellor_name: 'Demo Counsellor', company_name: 'Sample Capital Advisors' };
const varsIn = (s: string) => [...new Set([...s.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))];

export default function TemplatesPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const { run, busy } = useGuarded();
  const params = useSearchParams();
  const [tab, setTab] = useTab(TABS);
  const channel = tab === 'email' ? 'EMAIL' : 'WHATSAPP';
  const [key, setKey] = React.useState<string | null>(params.get('key'));
  const [draft, setDraft] = React.useState<{ id: string; name: string; subject: string; body: string; buttonLabel: string } | null>(null);
  const [sample, setSample] = React.useState('');
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);
  if (!db) return <PageSkeleton />;

  const list = db.templates.filter((t) => t.channel === channel);
  const t: NotificationTemplate | undefined = list.find((x) => x.key === key) ?? list[0];
  const id = t ? `${t.key}:${t.channel}` : '';
  const d = t ? (draft?.id === id ? draft : { id, name: t.name, subject: t.subject ?? '', body: t.body, buttonLabel: t.buttonLabel ?? '' }) : null;
  const dirty = !!t && !!d && (d.name !== t.name || d.subject !== (t.subject ?? '') || d.body !== t.body || d.buttonLabel !== (t.buttonLabel ?? ''));
  const student = db.students.find((s) => s.id === sample) ?? db.students[0];
  const vars = student ? { ...baseVars(db, student), ...EXTRA } : { ...EXTRA };
  const used = d ? varsIn(`${d.subject} ${d.body}`) : [];
  const unknown = used.filter((v) => !(v in VAR_HELP));
  const usedBy = t ? db.rules.filter((r) => `${t.channel === 'WHATSAPP' ? 'wa' : 'em'}_${r.templateKey}` === t.key && r.channels.includes(t.channel)) : [];
  const choose = (k: string) => { if (dirty && !window.confirm('Discard unsaved template changes?')) return; setDraft(null); setKey(k); };
  const insert = (v: string) => {
    if (!d) return; const el = bodyRef.current; const token = `{{${v}}}`;
    const at = el ? el.selectionStart : d.body.length; const end = el ? el.selectionEnd : d.body.length;
    setDraft({ ...d, body: d.body.slice(0, at) + token + d.body.slice(end) });
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(at + token.length, at + token.length); });
  };
  const save = () => t && d && run('settings', 'configure', () => {
    if (!d.body.trim()) { toast({ tone: 'error', title: 'Message body is empty' }); return false; }
    if (unknown.length) { toast({ tone: 'error', title: 'Unknown variable', description: `Remove or correct: ${unknown.map((u) => `{{${u}}}`).join(', ')}` }); return false; }
    const bodyChanged = d.body !== t.body;
    saveMessageTemplate(t.key, t.channel, { name: d.name.trim() || t.name, subject: t.channel === 'EMAIL' ? d.subject : undefined, body: d.body, buttonLabel: d.buttonLabel.trim() || undefined }, actor);
    setDraft(null);
    toast({ tone: 'success', title: 'Template saved', description: bodyChanged && t.channel === 'WHATSAPP' ? 'The body changed, so it is marked as awaiting provider approval.' : undefined });
  });
  const test = () => t && student && run('settings', 'configure', () => {
    if (dirty) { toast({ tone: 'warning', title: 'Save the template first' }); return false; }
    const r = sendTemplateTest(t.key, t.channel, student.id, actor);
    toast(r.ok ? { tone: 'success', title: 'Simulated test recorded', description: `Written to the outbox for ${student.name}. Nothing was sent.` } : { tone: 'error', title: 'Not sent', description: r.reason });
  });

  return (
    <div>
      <PageHeader title={channel === 'WHATSAPP' ? 'WhatsApp templates' : 'Email templates'} description={channel === 'WHATSAPP' ? 'Utility templates used by the automation rules. A changed body needs provider approval again before it can be sent for real.' : 'Transactional email used by the automation rules.'} actions={<DemoBadge label="Simulated sending" />} />
      <Tabs className="mb-4" value={tab} onChange={(v) => { if (dirty && !window.confirm('Discard unsaved template changes?')) return; setDraft(null); setKey(null); setTab(v as (typeof TABS)[number]); }} tabs={[{ value: 'whatsapp', label: 'WhatsApp', count: db.templates.filter((x) => x.channel === 'WHATSAPP').length }, { value: 'email', label: 'Email', count: db.templates.filter((x) => x.channel === 'EMAIL').length }]} />
      {!t || !d ? <Alert tone="info">No templates for this channel.</Alert> : (
        <div className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[236px_minmax(0,1fr)_330px]">
          <nav aria-label="Templates" className="panel self-start overflow-hidden">
            <ul className="scroll-thin max-h-[70vh] divide-y divide-line overflow-y-auto">
              {list.map((x) => (
                <li key={x.key}><button type="button" onClick={() => choose(x.key)} aria-current={x.key === t.key} data-testid={`template-${x.key}`} className={cn('block w-full px-3.5 py-2.5 text-left', x.key === t.key ? 'bg-surface-2' : 'hover:bg-surface')}>
                  <span className="block truncate text-[13.5px] font-medium text-ink-900">{x.name}</span>
                  <span className="mt-0.5 flex items-center justify-between gap-2 text-[12px] text-ink-500"><span>{titleCase(x.category)}</span>{x.channel === 'WHATSAPP' && (x.approved ? <Dot tone="green" className="text-[12px]">Approved</Dot> : <Dot tone="amber" className="text-[12px]">Needs approval</Dot>)}</span>
                </button></li>
              ))}
            </ul>
          </nav>

          <section className="panel min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0"><h2 className="truncate text-[15px] font-semibold text-ink-900">{t.name}</h2><p className="text-[12.5px] text-ink-500"><span className="font-mono text-[12px]">{t.key}</span> · {titleCase(t.category)} · updated {fmtDateTime(t.updatedAt)}</p></div>
              <div className="flex items-center gap-2"><Button variant="outline" disabled={!dirty} onClick={() => setDraft(null)}>Discard</Button><Button variant="primary" disabled={!dirty} loading={busy} onClick={save} data-testid="save-template">Save template</Button></div>
            </div>
            <div className="space-y-4 p-4">
              <Field label="Template name" htmlFor="tp-name"><Input id="tp-name" value={d.name} onChange={(e) => setDraft({ ...d, name: e.target.value })} /></Field>
              {t.channel === 'EMAIL' && <Field label="Subject" htmlFor="tp-subject"><Input id="tp-subject" value={d.subject} onChange={(e) => setDraft({ ...d, subject: e.target.value })} /></Field>}
              <Field label="Message body" htmlFor="tp-body" hint={`${d.body.length} characters${t.channel === 'WHATSAPP' ? ' of 1024' : ''}`} error={t.channel === 'WHATSAPP' && d.body.length > 1024 ? 'WhatsApp template bodies are limited to 1024 characters.' : undefined}>
                <Textarea id="tp-body" ref={bodyRef} rows={t.channel === 'EMAIL' ? 14 : 10} value={d.body} onChange={(e) => setDraft({ ...d, body: e.target.value })} className="font-mono text-[13px] leading-5" data-testid="template-body" />
              </Field>
              <div>
                <p className="mb-1.5 text-[13px] font-medium text-ink-900">Variables</p>
                <div className="flex flex-wrap gap-1.5">{Object.keys(VAR_HELP).map((v) => <button key={v} type="button" onClick={() => insert(v)} title={`${VAR_HELP[v]}. Click to insert.`} className={cn('rounded border px-1.5 py-0.5 font-mono text-[12px]', used.includes(v) ? 'border-ink-900 bg-white text-ink-900' : 'border-line bg-surface text-ink-500 hover:border-line-strong hover:text-ink-900')}>{`{{${v}}}`}</button>)}</div>
                {unknown.length > 0 && <p className="mt-2 text-[12.5px] text-danger">Unknown variable: {unknown.map((u) => `{{${u}}}`).join(', ')}. It would be sent as typed.</p>}
              </div>
              <Field label="Button label" htmlFor="tp-button" hint="Optional. Opens the candidate dashboard."><Input id="tp-button" value={d.buttonLabel} onChange={(e) => setDraft({ ...d, buttonLabel: e.target.value })} maxLength={25} /></Field>
              <p className="text-[12.5px] text-ink-500">Used by {usedBy.length ? usedBy.map((r) => r.name).join('; ') : 'no rule on this channel'}.</p>
            </div>
          </section>

          <section className="panel min-w-0 self-start lg:col-span-2 xl:col-span-1">
            <div className="panel-head"><h2 className="panel-title">Preview</h2><span className="text-[12px] text-ink-500">Sample values</span></div>
            <div className="space-y-3 p-4">
              <Select aria-label="Sample candidate" className="field-sm" value={student?.id ?? ''} onChange={(e) => setSample(e.target.value)}>{db.students.slice(0, 40).map((s) => <option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}</Select>
              <div className="rounded-md border border-line bg-surface p-3" data-testid="template-preview">
                {t.channel === 'EMAIL' && <p className="mb-2 border-b border-line pb-2 text-[13px]"><span className="text-ink-500">Subject </span><span className="font-medium text-ink-900">{render(d.subject, vars)}</span></p>}
                <p className="whitespace-pre-wrap break-words text-[13px] leading-5 text-ink-900">{render(d.body, vars)}</p>
                {d.buttonLabel.trim() && <p className="mt-3 rounded border border-line-strong bg-white px-3 py-1.5 text-center text-[13px] font-medium text-ink-900">{d.buttonLabel}</p>}
              </div>
              <dl className="divide-y divide-line text-[12.5px]">{used.filter((v) => v in VAR_HELP).map((v) => <div key={v} className="flex justify-between gap-3 py-1.5"><dt className="font-mono text-[12px] text-ink-500">{v}</dt><dd className="truncate text-right text-ink-900">{(vars as Record<string, string>)[v] ?? '—'}</dd></div>)}</dl>
              <Button variant="outline" className="w-full" onClick={test} data-testid="send-test">Record simulated test</Button>
              <p className="text-[12px] text-ink-400">The test is written to the notification outbox only. No message is sent.</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
