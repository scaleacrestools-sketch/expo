'use client';
import * as React from 'react';
import Link from 'next/link';
import { Mail, MessageCircle } from 'lucide-react';
import type { DemoDB, Severity, Student, Tag } from '@/types';
import { Badge, type Tone } from '@/components/ui';
import { cn, titleCase } from '@/lib/utils';

export const SEVERITIES: Severity[] = ['INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const SEVERITY_LABEL: Record<Severity, string> = { INFO: 'Informational', LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical' };
export const SEVERITY_RANK: Record<Severity, number> = { INFO: 0, LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
export const SEVERITY_TONE: Record<Severity, Tone> = { INFO: 'slate', LOW: 'blue', MEDIUM: 'amber', HIGH: 'red', CRITICAL: 'red' };
export function SeverityBadge({ severity }: { severity: Severity }) { return <Badge tone={SEVERITY_TONE[severity]} dot>{SEVERITY_LABEL[severity]}</Badge>; }

const EVENT_LABEL: Record<string, string> = {
  TAB_SWITCH: 'Tab switch', FOCUS_LOSS: 'Window focus loss', FULLSCREEN_EXIT: 'Full screen exit', COPY_ATTEMPT: 'Copy attempt', PASTE_ATTEMPT: 'Paste attempt',
  CONTEXT_MENU: 'Right click', PAGE_REFRESH: 'Page refresh', DUPLICATE_SESSION: 'Multiple active sessions', NETWORK_OFFLINE: 'Network offline', NETWORK_RESTORED: 'Network restored',
  INACTIVITY: 'Inactivity', WEBCAM_DISCONNECTED: 'Webcam disconnected', MIC_DISCONNECTED: 'Microphone disconnected', FACE_NOT_VISIBLE: 'Candidate not in frame',
  MULTIPLE_FACES: 'Multiple people suspected', PHONE_SUSPECTED: 'Mobile phone suspected', BACKGROUND_VOICES: 'Background conversation', SUSPICIOUS_TIMING: 'Unusual answer timing',
};
export const eventLabel = (type: string) => EVENT_LABEL[type] ?? titleCase(type);
export const SOURCE_LABEL: Record<string, string> = { BROWSER: 'Browser detection', AI_SAMPLE: 'AI signal (sample)', SYSTEM: 'Server rule' };
/** Event types that need a camera or audio model. In this preview they exist only as labelled sample data. */
export const AI_EVENT_TYPES = new Set(['FACE_NOT_VISIBLE', 'MULTIPLE_FACES', 'PHONE_SUSPECTED', 'BACKGROUND_VOICES']);

export const worstSeverity = (list: { severity: Severity }[]): Severity | undefined =>
  list.length ? list.reduce<Severity>((w, e) => (SEVERITY_RANK[e.severity] > SEVERITY_RANK[w] ? e.severity : w), 'INFO') : undefined;

export function CandidateCell({ student, id }: { student?: Student; id: string }) {
  return (
    <div className="min-w-0">
      <Link href={`/admin/candidates/${id}`} onClick={(e) => e.stopPropagation()} className="block truncate text-sm font-medium text-ink-900 hover:underline">{student?.name ?? 'Unknown candidate'}</Link>
      <span className="tabular block text-[11.5px] text-ink-400">{id}</span>
    </div>
  );
}

const TONES: Tone[] = ['neutral', 'green', 'amber', 'red', 'blue', 'purple', 'indigo', 'slate', 'brand'];
export const tagTone = (tag?: Tag): Tone => (tag && TONES.includes(tag.color as Tone) ? (tag.color as Tone) : 'neutral');
export function TagChips({ tags, catalogue, max = 3, className }: { tags: string[]; catalogue: Tag[]; max?: number; className?: string }) {
  const shown = tags.slice(0, max);
  return (
    <div className={cn('flex flex-wrap gap-1', className)}>
      {shown.map((k) => { const t = catalogue.find((x) => x.key === k); return <Badge key={k} tone={tagTone(t)} className="text-[10px]">{t?.label ?? k.replace(/_/g, ' ')}</Badge>; })}
      {tags.length > max && <Badge tone="neutral" className="text-[10px]">+{tags.length - max}</Badge>}
    </div>
  );
}

export const PRIORITY_TONE: Record<string, Tone> = { HIGH: 'red', MEDIUM: 'amber', LOW: 'slate' };
export const SOURCE_NAME: Record<string, string> = { META_ADS: 'Meta Ads', GOOGLE_ADS: 'Google Ads', LINKEDIN_ADS: 'LinkedIn Ads', ORGANIC: 'Organic', REFERRAL: 'Referral' };
export const counsellorName = (db: DemoDB, id?: string) => db.counsellors.find((c) => c.id === id)?.name ?? 'Unassigned';
export const initialsOf = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/** Value for <input type="datetime-local"> in the viewer's local time. */
export function toLocalInput(ms: number) {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
}

export function MessagePreview({ channel, subject, body, button, to }: { channel: 'WHATSAPP' | 'EMAIL'; subject?: string; body: string; button?: string; to?: string }) {
  if (channel === 'WHATSAPP') {
    return (
      <div className="rounded-xl bg-[#ECE5DD] p-4">
        <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-ink-500"><MessageCircle className="h-3.5 w-3.5" />WhatsApp preview{to ? ` to ${to}` : ''}</p>
        <div className="max-w-[340px] rounded-lg rounded-tl-none bg-white p-3 shadow-sm">
          <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-ink-900">{body.split(/(\*[^*\n]+\*)/g).map((part, i) => /^\*[^*\n]+\*$/.test(part) ? <strong key={i}>{part.slice(1, -1)}</strong> : <React.Fragment key={i}>{part}</React.Fragment>)}</p>
          {button && <div className="mt-2.5 border-t border-line pt-2 text-center text-[13px] font-medium text-info">{button}</div>}
        </div>
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="border-b border-line bg-surface px-4 py-2.5">
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-ink-500"><Mail className="h-3.5 w-3.5" />Email preview{to ? ` to ${to}` : ''}</p>
        <p className="mt-1 break-words text-[13.5px] font-semibold text-ink-900">{subject || '(no subject)'}</p>
      </div>
      <div className="px-4 py-4">
        <p className="font-display text-sm font-extrabold tracking-wide text-ink-900">FINSCKOOL</p>
        <p className="mt-3 whitespace-pre-wrap break-words text-[13px] leading-relaxed text-ink-700">{body}</p>
        {button && <span className="mt-4 inline-flex rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-ink-900">{button}</span>}
      </div>
    </div>
  );
}

/** Re-renders every `ms` so countdowns stay current. */
export function useNow(ms = 1000) {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(t); }, [ms]);
  return now;
}
