import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { brand } from '../config/brand';
import { LogoMark } from '../components/ui/Logo';
import { useApp } from '../components/ui/AppContext';

/** The five capabilities named in the V6 brief (hero only). */
export const CAPS = ['AI Calling', 'Lead Qualification', 'Site Visit Booking', 'Database Reactivation', 'Instant Follow-up'] as const;
export const HEAD = { a: 'From property enquiries to', b: 'qualified buyers.' };
export const DESC = 'Automate sales calls, understand buyer intent and schedule property visits with intelligent AI agents.';
export const CTA = { demo: 'Book a Demo', video: 'Watch Product Demo', sample: 'Hear a Sample Call' };

export const concepts = [
  { id: '01', name: 'Premium Editorial Voice AI', path: '/v6/concept-01', tone: 'Warm paper, serif display, one voice card' },
  { id: '02', name: 'Immersive Voice Experience', path: '/v6/concept-02', tone: 'Dark stage, living voice sphere' },
  { id: '03', name: 'Real Estate Meets Voice AI', path: '/v6/concept-03', tone: 'Architectural artwork with call overlays' },
  { id: '04', name: 'Interactive Product Story', path: '/v6/concept-04', tone: 'One lead, six connected scenes' },
  { id: '05', name: 'Premium Enterprise SaaS', path: '/v6/concept-05', tone: 'Neutral grid, readable product bento' },
] as const;
export type ConceptId = (typeof concepts)[number]['id'];

export type NavTone = 'paper' | 'dark' | 'overlay' | 'line';
const NAV_LINKS = [['Voice agents', '/v6/site#voice-agents'], ['How it works', '/v6/site#how-it-works'], ['Platform', '/v6/site#features'], ['Integrations', '/v6/site#integrations']];

/** Navigation for the prototypes. Its visual form changes with each concept (pill, hairline bar, overlay). */
export function V6Nav({ tone, serif = false, compact = false }: { tone: NavTone; serif?: boolean; compact?: boolean }) {
  const { openDemo } = useApp();
  const dark = tone === 'dark';
  const shell = tone === 'paper' ? 'border-b border-[var(--rule)]' : tone === 'line' ? 'border-b border-[#e6e6ea] bg-white/80 backdrop-blur' : tone === 'dark' ? '' : '';
  return (
    <header className={`relative z-30 ${shell}`}>
      <nav aria-label="Primary" className={`mx-auto flex h-[68px] max-w-[1320px] items-center gap-3 px-5 sm:gap-8 sm:px-8 ${dark ? 'text-white' : 'text-[var(--ink)]'}`}>
        <a href="/v6" className="flex flex-none items-center gap-2.5" aria-label={`${brand.productName} design options`}>
          <LogoMark size={26} /><span className={serif ? 'v6-serif whitespace-nowrap text-[18px] !tracking-[-0.02em] sm:text-[21px]' : 'whitespace-nowrap text-[16px] font-semibold tracking-[-0.03em]'}>{brand.productName}</span>
        </a>
        <ul className={`ml-6 hidden items-center gap-7 whitespace-nowrap text-[14px] ${compact ? 'min-[1380px]:flex' : 'lg:flex'}`}>
          {NAV_LINKS.map(([l, h]) => <li key={l}><a href={h} className={`transition-opacity duration-200 hover:opacity-100 ${dark ? 'opacity-70' : 'opacity-65'}`}>{l}</a></li>)}
        </ul>
        <button type="button" onClick={openDemo} data-testid="v6-nav-demo" className={`ml-auto inline-flex h-10 flex-none items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13.5px] max-[359px]:px-3 max-[359px]:text-[12.5px] font-medium transition-colors ${dark ? 'bg-white text-[#0b0a14] hover:bg-[var(--lilac)]' : 'bg-[var(--ink)] text-white hover:bg-[var(--violet)]'}`}>Book a Demo<ArrowUpRight size={14} className="max-[359px]:hidden" /></button>
      </nav>
    </header>
  );
}

/** The three approved hero actions. `onSample` plays the sample call inside the hero. */
export function useHeroActions() { const { openDemo, openVideo } = useApp(); return { demo: openDemo, video: openVideo }; }

/** Strip under each prototype: where you are, previous / next concept, back to the review page. */
export function ConceptStrip({ id, dark = false, note }: { id: ConceptId; dark?: boolean; note?: ReactNode }) {
  const i = concepts.findIndex((c) => c.id === id); const prev = concepts[(i + concepts.length - 1) % concepts.length]; const next = concepts[(i + 1) % concepts.length];
  return (
    <div className={`v6 relative z-20 border-t ${dark ? 'border-white/10 bg-[#07060d] text-white/60' : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-2)]'}`}>
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-[12.5px] sm:px-8">
        <a href="/v6" className={`inline-flex min-h-[32px] items-center gap-1.5 font-medium ${dark ? 'text-white' : 'text-[var(--ink)]'}`} data-testid="v6-back"><ArrowLeft size={14} />All five concepts</a>
        <span className="v6-mono !text-[10.5px]">Concept {id} · {concepts[i].name} · working prototype · demonstration data</span>
        {note && <span>{note}</span>}
        <span className="ml-auto flex items-center gap-4">
          <a href={prev.path} className="inline-flex min-h-[32px] items-center gap-1 hover:underline"><ArrowLeft size={13} />{prev.id}</a>
          <a href={next.path} className="inline-flex min-h-[32px] items-center gap-1 hover:underline" data-testid="v6-next">{next.id}<ArrowRight size={13} /></a>
        </span>
      </div>
    </div>
  );
}

/** Live waveform bars driven by a level (0-1). `n` bars, mirrored around the centre. */
export function LiveBars({ level, n = 5, h = 18, color = 'currentColor', active = true }: { level: number; n?: number; h?: number; color?: string; active?: boolean }) {
  const shape = Array.from({ length: n }, (_, i) => 0.45 + 0.55 * Math.sin(((i + 0.5) / n) * Math.PI));
  return <span className="inline-flex items-center gap-[3px]" style={{ height: h }} aria-hidden="true">{shape.map((s, i) => <span key={i} style={{ width: 3, borderRadius: 9, background: color, height: `${Math.max(16, active ? 18 + level * 82 * s : 22 * s)}%`, transition: 'height .12s linear' }} />)}</span>;
}

/** Recorded waveform (real peaks) with the played part highlighted. */
export function Wave({ peaks, progress, on = 'var(--violet)', off = 'rgba(21,18,31,.18)', bars = 72, className = '', mirror = true }: { peaks: number[]; progress: number; on?: string; off?: string; bars?: number; className?: string; mirror?: boolean }) {
  const n = Math.min(bars, peaks.length || bars); const step = (peaks.length || n) / n;
  return (
    <div className={`flex min-w-0 gap-[2px] overflow-hidden ${mirror ? 'items-center' : 'items-end'} ${className}`} aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => { const h = Math.max(0.07, peaks[Math.floor(i * step)] ?? 0.2);
        return <span key={i} className="flex-1 rounded-full" style={{ height: `${h * 100}%`, minWidth: 2, background: i / n < progress ? on : off, transition: 'background-color .15s' }} />; })}
    </div>
  );
}
