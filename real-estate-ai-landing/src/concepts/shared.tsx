import { ArrowLeft, ArrowRight, Menu, Play } from 'lucide-react';
import type { ReactNode } from 'react';
import { brand } from '../config/brand';
import { hero } from '../data/content';
import { LogoMark } from '../components/ui/Logo';
import { useApp } from '../components/ui/AppContext';

export const conceptMeta = {
  a: { name: 'Voice-First Experience', path: '/concept-a', note: 'Recommended' },
  b: { name: 'Intelligent Sales Journey', path: '/concept-b', note: '' },
  c: { name: 'Enterprise Editorial', path: '/concept-c', note: '' },
} as const;
export type ConceptId = keyof typeof conceptMeta;

/** Signature motif: the voice ribbon. Stacked sine lines; two periods wide so a -25% drift loops seamlessly. */
export function VoiceRibbon({ className = '', color = '#8f6bff', lines = 7, amp = 46, opacity = 0.5 }: { className?: string; color?: string; lines?: number; amp?: number; opacity?: number }) {
  const W = 2400, H = 400;
  const path = (k: number) => {
    const a = amp * (0.35 + 0.65 * Math.sin(((k + 1) / (lines + 1)) * Math.PI)); const y0 = H / 2 + (k - (lines - 1) / 2) * 16; const period = 600; let d = `M0 ${y0}`;
    for (let x = 0; x <= W; x += 20) d += ` L${x} ${(y0 + Math.sin((x / period) * Math.PI * 2 + k * 0.55) * a * (0.6 + 0.4 * Math.sin((x / (period * 2)) * Math.PI * 2 + k))).toFixed(1)}`;
    return d;
  };
  return (
    <svg className={`cx-ribbon pointer-events-none ${className}`} viewBox={`0 0 ${W / 2} ${H}`} preserveAspectRatio="none" aria-hidden="true" style={{ overflow: 'hidden' }}>
      <g fill="none" stroke={color} strokeWidth="1.2" style={{ opacity }}>
        {Array.from({ length: lines }).map((_, k) => <path key={k} d={path(k)} style={{ opacity: 0.35 + 0.65 * (1 - Math.abs(k - (lines - 1) / 2) / lines) }} vectorEffect="non-scaling-stroke" />)}
      </g>
    </svg>
  );
}

/** Original voice orb: a soft disc, a slow dashed ring, and five bars that follow the live audio level (0–1). */
export function VoiceOrb({ size = 56, level = 0, live = false, tone = 'violet' }: { size?: number; level?: number; live?: boolean; tone?: 'violet' | 'ink' | 'white' }) {
  const bars = [0.45, 0.8, 1, 0.7, 0.4];
  const bg = tone === 'ink' ? '#0c0a1d' : tone === 'white' ? '#fff' : 'linear-gradient(160deg,#8f6bff,#5b34d6)';
  const fg = tone === 'white' ? '#6a3ff0' : '#fff';
  return (
    <span className="relative inline-grid flex-none place-items-center" style={{ width: size, height: size }} aria-hidden="true">
      <span className="absolute rounded-full" style={{ inset: -size * 0.16, border: `1px dashed ${tone === 'white' ? 'rgba(255,255,255,.5)' : 'rgba(106,63,240,.45)'}`, animation: live ? 'cx-spin 14s linear infinite' : undefined }} />
      <span className="absolute rounded-full" style={{ inset: -size * 0.06 - level * size * 0.12, background: tone === 'white' ? 'rgba(255,255,255,.25)' : 'rgba(106,63,240,.18)', transition: 'inset .12s linear' }} />
      <span className="absolute inset-0 rounded-full" style={{ background: bg, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 8px 20px -8px rgba(60,30,160,.7)' }} />
      <span className="relative flex items-center" style={{ gap: size * 0.07, height: size * 0.5 }}>
        {bars.map((b, i) => <span key={i} style={{ width: Math.max(2, size * 0.065), borderRadius: 99, background: fg, height: `${Math.max(18, (live ? 22 + level * 78 * b + b * 12 : 26 * b + 14))}%`, transition: 'height .12s linear' }} />)}
      </span>
    </span>
  );
}

/** Recorded waveform (real peaks) with a played portion; an invisible range input makes it seekable. */
export function Peaks({ peaks, progress, played = '#6a3ff0', rest = '#d0d5dd', className = '', bars = 64 }: { peaks: number[]; progress: number; played?: string; rest?: string; className?: string; bars?: number }) {
  const n = Math.min(bars, peaks.length || bars); const step = (peaks.length || n) / n;
  return (
    <div className={`flex min-w-0 items-center gap-[2px] overflow-hidden ${className}`} aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => { const h = Math.max(0.08, peaks[Math.floor(i * step)] ?? 0.2); const on = i / n < progress;
        return <span key={i} className="flex-1 rounded-full" style={{ height: `${h * 100}%`, minWidth: 2, background: on ? played : rest, transition: 'background-color .15s' }} />; })}
    </div>
  );
}

export function HeroCtas({ dark, className = '' }: { dark: boolean; className?: string }) {
  const { openDemo, openVideo } = useApp();
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
      <button type="button" onClick={openDemo} className="cx-btn cx-btn-primary" data-testid="cx-demo">{hero.primaryCta}<ArrowRight size={16} /></button>
      <button type="button" onClick={openVideo} className={`cx-btn ${dark ? 'cx-btn-ghost-dark' : 'cx-btn-ghost-light'}`} data-testid="cx-video"><span className={`grid h-5 w-5 place-items-center rounded-full ${dark ? 'bg-white text-[#0c0a1d]' : 'bg-[#0c0a1d] text-white'}`}><Play size={9} fill="currentColor" className="translate-x-[0.5px]" /></span>{hero.videoCta}</button>
    </div>
  );
}

/** Compact navbar for the prototypes. Links go to the existing site so it stays available during review. */
export function ConceptNav({ dark, id }: { dark: boolean; id: ConceptId }) {
  const { openDemo } = useApp();
  const links = [['Voice agents', '/#voice-agents'], ['How it works', '/#how-it-works'], ['Product', '/#features'], ['Integrations', '/#integrations']];
  return (
    <header className="absolute inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6">
      <nav aria-label="Primary" className={`mx-auto flex h-[52px] max-w-[1240px] items-center gap-6 rounded-2xl border px-3 pl-4 ${dark ? 'border-white/10 bg-white/[0.04] text-white backdrop-blur' : 'border-[rgba(12,10,29,.1)] bg-white/80 text-[#0c0a1d] backdrop-blur'}`}>
        <a href="/" className="flex items-center gap-2.5" aria-label={`${brand.productName} home`}><LogoMark size={26} /><span className="text-[15.5px] font-semibold tracking-[-0.03em]">{brand.productName}</span></a>
        <ul className="ml-4 hidden items-center gap-6 text-[14px] md:flex">
          {links.map(([l, h]) => <li key={l}><a href={h} className={`transition-colors duration-200 ${dark ? 'text-white/70 hover:text-white' : 'text-[#0c0a1d]/65 hover:text-[#0c0a1d]'}`}>{l}</a></li>)}
        </ul>
        <span className={`ml-auto hidden rounded-full px-2.5 py-1 text-[11.5px] font-medium sm:inline ${dark ? 'bg-white/10 text-white/80' : 'bg-[#0c0a1d]/[0.06] text-[#0c0a1d]/70'}`}>Concept {id.toUpperCase()} · {conceptMeta[id].name}</span>
        <button type="button" onClick={openDemo} className={`ml-auto hidden h-9 items-center rounded-xl px-4 text-[13.5px] font-medium sm:ml-0 sm:flex ${dark ? 'bg-white text-[#0c0a1d]' : 'bg-[#0c0a1d] text-white'}`}>Book a Demo</button>
        <a href="/concepts" aria-label="Back to concept selection" className={`ml-auto grid h-9 w-9 place-items-center rounded-xl border sm:hidden ${dark ? 'border-white/15' : 'border-[rgba(12,10,29,.14)]'}`}><Menu size={17} /></a>
      </nav>
    </header>
  );
}

export function ConceptFooter({ dark, id, children }: { dark: boolean; id: ConceptId; children?: ReactNode }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-[12.5px] sm:px-8 ${dark ? 'border-white/10 text-white/55' : 'border-[rgba(12,10,29,.1)] text-[#0c0a1d]/60'}`}>
      <a href="/concepts" className={`inline-flex items-center gap-1.5 font-medium ${dark ? 'text-white/85 hover:text-white' : 'text-[#0c0a1d] hover:opacity-70'}`}><ArrowLeft size={14} />All concepts</a>
      <span>Concept {id.toUpperCase()} hero prototype · demonstration data · the rest of the page is designed after a concept is chosen{children}</span>
      <a href="/" className="underline underline-offset-4">Current website</a>
    </div>
  );
}
