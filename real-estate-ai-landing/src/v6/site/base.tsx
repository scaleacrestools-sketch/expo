import { useEffect, useState, type ReactNode } from 'react';
import { useInView } from '../../hooks/useInView';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export type Tone = 'paper' | 'white' | 'ink' | 'mist';
const TONES: Record<Tone, string> = { paper: 'bg-[var(--paper)] text-[var(--ink)]', white: 'bg-white text-[var(--ink)]', ink: 'bg-[#0d0b18] text-white', mist: 'bg-[#f1eefb] text-[var(--ink)]' };

/** Section shell. `n` is the running index shown in the eyebrow, so the page reads like a numbered document. */
export function S({ id, tone = 'paper', children, className = '', label }: { id: string; tone?: Tone; children: ReactNode; className?: string; label: string }) {
  return <section id={id} data-v6-section={id} aria-label={label} className={`relative scroll-mt-16 overflow-x-clip ${TONES[tone]} ${className}`}><div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:py-24">{children}</div></section>;
}

export function Eyebrow({ n, children, dark = false }: { n: string; children: ReactNode; dark?: boolean }) {
  return <p className={`v6-mono flex items-center gap-3 ${dark ? 'text-white/55' : 'text-[var(--ink-2)]'}`}><span className={dark ? 'text-[var(--lilac)]' : 'text-[var(--violet)]'}>{n}</span><span className={`h-px w-8 ${dark ? 'bg-white/30' : 'bg-[var(--ink)]'}`} />{children}</p>;
}
export function Title({ children, className = '', as: T = 'h2' }: { children: ReactNode; className?: string; as?: 'h2' | 'h3' }) {
  return <T className={`v6-serif v6-balance text-[34px] sm:text-[46px] lg:text-[56px] ${className}`}>{children}</T>;
}
export function Lede({ children, dark = false, className = '' }: { children: ReactNode; dark?: boolean; className?: string }) {
  return <p className={`v6-pretty text-[16.5px] leading-[1.6] sm:text-[18px] ${dark ? 'text-white/65' : 'text-[var(--ink-2)]'} ${className}`}>{children}</p>;
}

/** Reveal once on scroll. `kind` picks the motion so sections do not all move the same way. */
export function Show({ children, kind = 'rise', delay = 0, className = '' }: { children: ReactNode; kind?: 'rise' | 'wipe' | 'slide' | 'pop'; delay?: number; className?: string }) {
  const { ref, seen } = useInView<HTMLDivElement>({ rootMargin: '-8% 0px' });
  const reduce = usePrefersReducedMotion();
  const cls = kind === 'wipe' ? 'v6-wipe' : kind === 'slide' ? 'v6-slide-l' : kind === 'pop' ? 'v6-pop' : 'v6-rise';
  return <div ref={ref} className={`${className} ${seen || reduce ? cls : 'opacity-0'}`} style={{ animationDelay: `${delay}s` }}>{children}</div>;
}

/** Step loop that runs only while visible. Under reduced motion it rests on `rest` (the final state). */
export function useLoop(n: number, ms: number, rest = n - 1) {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const [i, setI] = useState(reduce ? rest : 0);
  const [held, setHeld] = useState(false);
  useEffect(() => { if (reduce) { setI(rest); return; } if (!inView || held) return; const id = window.setInterval(() => setI((x) => (x + 1) % n), ms); return () => window.clearInterval(id); }, [inView, held, reduce, n, ms, rest]);
  return { ref, i, set: (x: number) => { setI(x); setHeld(true); }, inView, reduce, release: () => setHeld(false) };
}
