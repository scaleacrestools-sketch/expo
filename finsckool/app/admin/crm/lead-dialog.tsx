'use client';
import * as React from 'react';
import Link from 'next/link';
import { CalendarClock, ExternalLink, Mail, MessageCircle, Phone, StickyNote } from 'lucide-react';
import type { DemoDB, Note, Student } from '@/types';
import { Badge, Button, Dialog, Field, Input, KeyValue, Select, StatusBadge, Tabs, Textarea, useToast } from '@/components/ui';
import { SOURCE_NAME, TagChips, counsellorName, toLocalInput } from '@/components/ops/shared';
import { useActor } from '@/hooks/use-session';
import { addNote, bookCounselling } from '@/services/mock/actions';
import { addFollowUp, assignCounsellor, moveLead, setFollowUpDone, setPriority } from '@/services/mock/actions-ops';
import { fmtDateTime, relTime } from '@/lib/utils';

const KIND_ICON: Record<Note['kind'], React.ComponentType<{ className?: string }>> = { NOTE: StickyNote, CALL: Phone, WHATSAPP: MessageCircle, EMAIL: Mail };
const KIND_LABEL: Record<Note['kind'], string> = { NOTE: 'Note', CALL: 'Call', WHATSAPP: 'WhatsApp', EMAIL: 'Email' };

export function LeadDialog({ db, student, onClose }: { db: DemoDB; student: Student | null; onClose: () => void }) {
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = React.useState('activity');
  const [kind, setKind] = React.useState<Note['kind']>('NOTE');
  const [text, setText] = React.useState('');
  const [fuAt, setFuAt] = React.useState(''); const [fuNote, setFuNote] = React.useState('');
  const [bkAt, setBkAt] = React.useState(''); const [bkMode, setBkMode] = React.useState<'VIDEO' | 'PHONE'>('VIDEO');
  const sid = student?.id;
  React.useEffect(() => {
    setTab('activity'); setText(''); setFuNote('');
    setFuAt(toLocalInput(Date.now() + 24 * 3600_000)); setBkAt(toLocalInput(Date.now() + 48 * 3600_000));
  }, [sid]);
  if (!student) return null;
  const s = student;
  const activeCounsellors = db.counsellors.filter((c) => c.active);
  const followUps = db.followUps.filter((f) => f.studentId === s.id).sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
  const bookings = db.bookings.filter((b) => b.studentId === s.id).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const messages = db.notifications.filter((n) => n.studentId === s.id).sort((a, b) => Date.parse(b.queuedAt) - Date.parse(a.queuedAt));
  const canBook = s.assessmentStatus === 'COMPLETED' && (s.securityStatus === 'CLEAR' || s.securityStatus === 'REVIEW_COMPLETED');
  const future = (v: string) => !!v && Date.parse(v) > Date.now();

  return (
    <Dialog open onClose={onClose} size="lg" title={s.name} description={`${s.id} · ${s.email} · +91 ${s.phone}`}
      footer={<><Link href={`/admin/candidates/${s.id}`} className="mr-auto inline-flex items-center gap-1 text-[13px] font-medium text-ink-900 underline-offset-2 hover:underline">Open full profile<ExternalLink className="h-3.5 w-3.5" /></Link><Button variant="outline" onClick={onClose}>Close</Button></>}>
      <KeyValue cols={3} items={[
        ['Payment', <StatusBadge key="p" status={s.paymentStatus} />], ['Assessment', <StatusBadge key="a" status={s.assessmentStatus} />], ['Security', <StatusBadge key="s" status={s.securityStatus} />],
        ['Score', s.scorePct != null && s.securityStatus !== 'UNDER_REVIEW' ? `${s.scorePct}%` : s.securityStatus === 'UNDER_REVIEW' ? 'Held for review' : 'Not available'],
        ['Lead source', SOURCE_NAME[s.leadSource] ?? s.leadSource], ['Last activity', relTime(s.lastActivityAt)],
      ]} />
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Field label="Pipeline stage">
          <Select value={s.crmStage} aria-label="Pipeline stage" onChange={(e) => { const r = moveLead(s.id, e.target.value, actor); toast(!r.ok ? { tone: 'error', title: 'Move blocked', description: r.reason } : r.corrected ? { tone: 'warning', title: 'Stage kept in line with verified records', description: `This lead stays in ${r.stage}.` } : { tone: 'success', title: 'Stage updated', description: `Moved to ${e.target.value}.` }); }}>
            {db.crmStages.map((st) => <option key={st} value={st}>{st}</option>)}
          </Select>
        </Field>
        <Field label="Counsellor">
          <Select value={s.counsellorId ?? ''} aria-label="Counsellor" onChange={(e) => { assignCounsellor([s.id], e.target.value || undefined, actor); toast({ tone: 'success', title: 'Counsellor updated', description: counsellorName(db, e.target.value || undefined) }); }}>
            <option value="">Unassigned</option>{db.counsellors.filter((c) => c.active || c.id === s.counsellorId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label="Priority">
          <Select value={s.priority} aria-label="Priority" onChange={(e) => setPriority([s.id], e.target.value as Student['priority'], actor)}>
            <option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option>
          </Select>
        </Field>
      </div>
      <TagChips tags={s.tags} catalogue={db.tags} max={12} className="mt-4" />

      <Tabs className="mt-5" value={tab} onChange={setTab} tabs={[{ value: 'activity', label: 'Notes and calls', count: s.notes.length }, { value: 'messages', label: 'WhatsApp and email', count: messages.length }, { value: 'followups', label: 'Follow-ups', count: followUps.filter((f) => !f.done).length }, { value: 'counselling', label: 'Counselling', count: bookings.length }]} />

      {tab === 'activity' && (
        <div className="pt-4">
          <div className="grid gap-2 sm:grid-cols-[130px_1fr]">
            <Select aria-label="Entry type" value={kind} onChange={(e) => setKind(e.target.value as Note['kind'])}>{(Object.keys(KIND_LABEL) as Note['kind'][]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</Select>
            <Textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="What was discussed or agreed?" aria-label="Note text" />
          </div>
          <div className="mt-2 flex justify-end"><Button size="sm" variant="dark" disabled={text.trim().length < 3} onClick={() => { addNote(s.id, kind, text.trim(), actor); setText(''); toast({ tone: 'success', title: `${KIND_LABEL[kind]} logged` }); }}>Add to history</Button></div>
          <ul className="mt-3 space-y-3">
            {s.notes.length === 0 && <li className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-[13px] text-ink-400">No notes or calls logged yet.</li>}
            {s.notes.map((n) => { const Icon = KIND_ICON[n.kind]; return (
              <li key={n.id} className="flex gap-3"><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-500"><Icon className="h-3.5 w-3.5" /></span>
                <div className="min-w-0"><p className="text-[13px] leading-relaxed text-ink-900">{n.text}</p><p className="mt-0.5 text-[11.5px] text-ink-400">{KIND_LABEL[n.kind]} · {n.by} · {fmtDateTime(n.at)}</p></div></li>
            ); })}
          </ul>
        </div>
      )}

      {tab === 'messages' && (
        <ul className="divide-y divide-line pt-2">
          {messages.length === 0 && <li className="py-6 text-center text-[13px] text-ink-400">No automated messages for this candidate yet.</li>}
          {messages.slice(0, 30).map((n) => (
            <li key={n.id} className="py-3">
              <div className="flex flex-wrap items-center gap-2"><Badge tone={n.channel === 'WHATSAPP' ? 'green' : 'blue'}>{n.channel === 'WHATSAPP' ? 'WhatsApp' : 'Email'}</Badge><StatusBadge status={n.status} /><span className="text-[11.5px] text-ink-400">{fmtDateTime(n.sentAt ?? n.scheduledFor ?? n.queuedAt)}</span><Badge tone="amber">Simulated</Badge></div>
              <p className="mt-1.5 line-clamp-2 whitespace-pre-line text-[13px] text-ink-700">{n.subject ? `${n.subject}: ` : ''}{n.body}</p>
            </li>
          ))}
        </ul>
      )}

      {tab === 'followups' && (
        <div className="pt-4">
          <div className="grid gap-2 sm:grid-cols-[200px_1fr_auto]">
            <Input type="datetime-local" aria-label="Follow-up due" value={fuAt} onChange={(e) => setFuAt(e.target.value)} />
            <Input value={fuNote} onChange={(e) => setFuNote(e.target.value)} placeholder="What needs to happen?" aria-label="Follow-up note" />
            <Button size="sm" variant="dark" className="h-[38px]" disabled={fuNote.trim().length < 3 || !fuAt} onClick={() => {
              const cId = s.counsellorId ?? activeCounsellors[0]?.id; if (!cId) { toast({ tone: 'error', title: 'No active counsellor', description: 'Add or activate a counsellor first.' }); return; }
              addFollowUp(s.id, cId, new Date(fuAt).toISOString(), fuNote.trim(), actor); setFuNote(''); toast({ tone: 'success', title: 'Follow-up scheduled', description: fmtDateTime(new Date(fuAt).toISOString()) });
            }}>Schedule</Button>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {followUps.length === 0 && <li className="py-6 text-center text-[13px] text-ink-400">No follow-ups scheduled.</li>}
            {followUps.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0"><p className={`text-[13px] ${f.done ? 'text-ink-400 line-through' : 'text-ink-900'}`}>{f.note}</p><p className="text-[11.5px] text-ink-400">{fmtDateTime(f.dueAt)} · {counsellorName(db, f.counsellorId)}</p></div>
                <div className="flex shrink-0 items-center gap-2">{!f.done && Date.parse(f.dueAt) < Date.now() && <Badge tone="red">Overdue</Badge>}<Button size="sm" variant="outline" onClick={() => setFollowUpDone(f.id, !f.done, actor)}>{f.done ? 'Reopen' : 'Mark done'}</Button></div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'counselling' && (
        <div className="pt-4">
          {canBook ? (
            <div className="grid gap-2 sm:grid-cols-[200px_140px_auto]">
              <Input type="datetime-local" aria-label="Session time" value={bkAt} onChange={(e) => setBkAt(e.target.value)} />
              <Select aria-label="Session mode" value={bkMode} onChange={(e) => setBkMode(e.target.value as 'VIDEO' | 'PHONE')}><option value="VIDEO">Video call</option><option value="PHONE">Phone call</option></Select>
              <Button size="sm" variant="dark" className="h-[38px]" disabled={!future(bkAt)} onClick={() => { bookCounselling(s.id, new Date(bkAt).toISOString(), bkMode, actor, s.counsellorId); toast({ tone: 'success', title: 'Counselling booked', description: 'A confirmation was written to the notification outbox.' }); }}><CalendarClock className="h-4 w-4" />Book session</Button>
            </div>
          ) : <p className="rounded-lg bg-surface px-4 py-3 text-[13px] text-ink-500">Counselling can be booked once the assessment is completed and the report is released.</p>}
          <ul className="mt-3 divide-y divide-line">
            {bookings.length === 0 && <li className="py-6 text-center text-[13px] text-ink-400">No counselling sessions yet.</li>}
            {bookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0"><p className="text-[13px] font-medium text-ink-900">{fmtDateTime(b.at)} · {b.mode === 'VIDEO' ? 'Video' : 'Phone'}</p><p className="text-[11.5px] text-ink-400">{counsellorName(db, b.counsellorId)}{b.outcome ? ` · ${b.outcome}` : ''}</p></div>
                <StatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Dialog>
  );
}
