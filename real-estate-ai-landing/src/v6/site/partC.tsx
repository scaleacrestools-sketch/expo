import { ArrowRight, Check, LayoutDashboard, Minus, Play, Plus, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { brand } from '../../config/brand';
import { LogoMark } from '../../components/ui/Logo';
import { useApp } from '../../components/ui/AppContext';
import { IntegrationIcon } from '../../components/ui/IntegrationIcon';
import { DashboardScreen, PhoneFrame, ProfileScreen } from '../../components/dashboards/PhoneScreens';
import { comparison, faq, finalCta, footer, integrationsCopy, mobile } from '../../data/content';
import { destinations, leadSources, type Integration } from '../../data/integrations';
import { useInView } from '../../hooks/useInView';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { VoiceSphere } from '../VoiceSphere';
import { Eyebrow, Lede, S, Show, Title, useLoop } from './base';

/* 13 — Integrations: sources on the left, destinations on the right, the product between them */
function Cell({ it, on, right = false }: { it: Integration; on: boolean; right?: boolean }) {
  return <li tabIndex={0} aria-label={`${it.name}: ${it.detail} (planned)`} data-testid="v6-integration" data-active={on} className={`flex items-center gap-3 border-b border-[var(--rule)] px-4 py-3.5 outline-none transition-colors duration-300 last:border-b-0 focus-visible:bg-[var(--mist)] ${on ? 'bg-[var(--mist)]' : 'bg-white'} ${right ? 'lg:flex-row-reverse lg:text-right' : ''}`}><IntegrationIcon it={it} size={38} /><span className="min-w-0"><span className="block truncate text-[15px] font-semibold tracking-[-0.01em]">{it.name}</span><span className="block truncate text-[12.5px] text-[var(--ink-2)]">{it.detail}</span></span></li>;
}
export function Integrations() {
  const { ref, i } = useLoop(6, 1500, 0);
  return (
    <S id="integrations" label="Integrations" tone="paper">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end"><div><Eyebrow n="10">{integrationsCopy.eyebrow}</Eyebrow><Title className="mt-5">{integrationsCopy.title}</Title></div><Lede>{integrationsCopy.description}</Lede></div>
      <div ref={ref} className="mt-10 grid grid-cols-[minmax(0,1fr)] items-center gap-y-3 lg:grid-cols-[minmax(0,1fr)_200px_minmax(0,1fr)]" data-testid="v6-integrations">
        <div className="min-w-0"><p className="v6-mono mb-3 text-[var(--ink-3)]">Lead sources</p><ul className="overflow-hidden rounded-[20px] border border-[var(--rule)]">{leadSources.map((s, k) => <Cell key={s.name} it={s} on={k === i} />)}</ul></div>
        <div className="relative grid place-items-center py-2 lg:h-full" aria-hidden="true">
          <svg viewBox="0 0 200 40" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 hidden h-10 w-full -translate-y-1/2 lg:block"><path d="M0 20 H200" stroke="var(--violet)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" className="v6-flow" fill="none" /></svg>
          <span className="relative grid h-[92px] w-[92px] place-items-center rounded-[26px] bg-[var(--ink)] shadow-[0_0_0_10px_var(--paper)]"><LogoMark size={44} /></span>
        </div>
        <div className="min-w-0"><p className="v6-mono mb-3 text-[var(--ink-3)] lg:text-right">Destinations</p><ul className="overflow-hidden rounded-[20px] border border-[var(--rule)]">{destinations.map((s, k) => <Cell key={s.name} it={s} on={k === i} right />)}</ul></div>
      </div>
      <p className="mt-8 max-w-[820px] border-t border-[var(--rule)] pt-4 text-[13px] leading-relaxed text-[var(--ink-2)]"><b className="font-semibold text-[var(--ink)]">All integrations shown are planned</b> and illustrate intended compatibility; none are live in this preview. Brand names and logos belong to their owners; no partnership or endorsement is implied.</p>
    </S>
  );
}

/* 14 — Mobile CRM: the approved two-phone composition, with tighter detail */
export function MobileCRM() {
  const [s, setS] = useState(0); const { ref, inView } = useInView<HTMLDivElement>(); const reduce = usePrefersReducedMotion(); const [t, setT] = useState(3);
  useEffect(() => { if (reduce || !inView) return; const id = window.setInterval(() => setT((x) => (x + 1) % 4), 1600); return () => window.clearInterval(id); }, [inView, reduce]);
  const tabs = [{ l: 'Dashboard', I: LayoutDashboard, alt: 'Mobile CRM dashboard preview showing new leads, qualified buyers, call history and recent activity' }, { l: 'Buyer Profile', I: UserRound, alt: 'Mobile buyer profile preview with property preferences, lead status, site visit calendar, reminder and assign button' }];
  return (
    <S id="mobile-crm" label="Mobile CRM" tone="white">
      <div ref={ref} className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0"><Eyebrow n="11">{mobile.eyebrow}</Eyebrow><Title className="mt-5">{mobile.title}</Title><Lede className="mt-5 max-w-[520px]">{mobile.description}</Lede>
          <div className="mt-7 flex gap-2 lg:hidden" role="tablist" aria-label="Phone screen">{tabs.map((x, i) => <button key={x.l} type="button" role="tab" aria-selected={s === i} onClick={() => setS(i)} data-testid={`v6-phone-tab-${i}`} className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[14px] font-medium ${s === i ? 'border-[var(--ink)] bg-[var(--ink)] text-white' : 'border-[var(--rule)]'}`}><x.I size={15} />{x.l}</button>)}</div>
          <ul className="mt-7 hidden border-t border-[var(--ink)] text-[15px] lg:block">{['New leads and call outcomes at a glance', 'Buyer requirements captured on the call', 'Site visits, reminders and assignment'].map((x, i) => <li key={x} className="flex items-center gap-4 border-b border-[var(--rule)] py-3.5"><span className="v6-mono text-[var(--ink-3)]">0{i + 1}</span>{x}</li>)}</ul>
        </div>
        <div className="product relative min-w-0" data-testid="v6-phones">
          <div className="hidden justify-center gap-8 lg:flex"><div className="translate-y-6"><PhoneFrame label={tabs[0].alt}><DashboardScreen t={t} /></PhoneFrame></div><div className="-translate-y-4"><PhoneFrame label={tabs[1].alt}><ProfileScreen t={t} /></PhoneFrame></div></div>
          <div className="flex justify-center lg:hidden"><div key={s} className="v6-slide-l"><PhoneFrame label={tabs[s].alt}>{s === 0 ? <DashboardScreen t={t} /> : <ProfileScreen t={t} />}</PhoneFrame></div></div>
        </div>
      </div>
    </S>
  );
}

/* 15 — Comparison */
const good = (v: string) => ['Supported by design', 'Planned integrations', 'Configurable'].includes(v);
export function Comparison() {
  const [alt, setAlt] = useState(1);
  return (
    <S id="comparison" label="Compare solutions" tone="paper">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end"><div><Eyebrow n="12">{comparison.eyebrow}</Eyebrow><Title className="mt-5">{comparison.title}</Title></div><Lede>{comparison.description}</Lede></div>
      {/* Desktop and tablet: a ruled table */}
      <div className="mt-10 hidden md:block"><table className="w-full border-collapse text-left text-[15px]" data-testid="v6-compare-table"><caption className="sr-only">Comparison of the planned AI platform with a manual sales team and a basic IVR system</caption>
        <thead><tr className="border-b border-[var(--ink)]"><th scope="col" className="w-[28%] py-4 pr-4 text-[12.5px] font-medium uppercase tracking-[0.08em] text-[var(--ink-3)]">Capability</th>{comparison.columns.map((c, i) => <th key={c} scope="col" className={`py-4 pr-4 ${i === 0 ? 'rounded-t-2xl bg-[var(--ink)] px-5 text-white' : ''}`}><span className={i === 0 ? 'v6-serif text-[22px]' : 'text-[15px] font-semibold'}>{c}</span></th>)}</tr></thead>
        <tbody>{comparison.rows.map((r, k) => <tr key={r[0]} className="border-b border-[var(--rule)]"><th scope="row" className="py-4 pr-4 text-[15.5px] font-medium">{r[0]}</th>{r.slice(1).map((v, i) => <td key={i} className={`py-4 pr-4 ${i === 0 ? `bg-[var(--ink)] px-5 font-medium text-white ${k === comparison.rows.length - 1 ? 'rounded-b-2xl' : ''}` : 'text-[var(--ink-2)]'}`}><span className="inline-flex items-center gap-2">{i === 0 && (good(v) ? <Check size={15} strokeWidth={2.8} className="text-[var(--lilac)]" /> : <span className="h-1.5 w-1.5 rounded-full bg-white/50" />)}{v}</span></td>)}</tr>)}</tbody></table></div>
      {/* Mobile: our platform against one alternative at a time */}
      <div className="mt-8 md:hidden" data-testid="v6-compare-mobile">
        <div className="v6-seg w-full" role="radiogroup" aria-label="Compare with">{[1, 2].map((i) => <button key={i} type="button" role="radio" aria-checked={alt === i} onClick={() => setAlt(i)} data-testid={`v6-compare-alt-${i}`} className="flex-1 !min-h-[40px]">vs {comparison.columns[i]}</button>)}</div>
        <ul className="mt-4 border-t border-[var(--ink)]">{comparison.rows.map((r) => <li key={r[0]} className="border-b border-[var(--rule)] py-3.5"><p className="text-[15.5px] font-semibold">{r[0]}</p><div className="mt-2 grid grid-cols-2 gap-3 text-[13.5px]"><p className="rounded-xl bg-[var(--ink)] px-3 py-2 text-white"><span className="block text-[11px] text-white/55">Our planned platform</span>{r[1]}</p><p className="rounded-xl border border-[var(--rule)] px-3 py-2 text-[var(--ink-2)]"><span className="block text-[11px] text-[var(--ink-3)]">{comparison.columns[alt]}</span>{r[alt + 1]}</p></div></li>)}</ul>
      </div>
      <p className="mt-6 text-[12.5px] text-[var(--ink-3)]">Describes planned capabilities, not measured performance. Availability depends on configuration and infrastructure.</p>
    </S>
  );
}

/* 16 — FAQs */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <S id="faq" label="Frequently asked questions" tone="white">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.6fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start"><Eyebrow n="13">{faq.eyebrow}</Eyebrow><Title className="mt-5">{faq.title}</Title></div>
        <div className="min-w-0 border-t border-[var(--ink)]">{faq.items.map((f, i) => { const on = open === i;
          return <div key={f.q} className="border-b border-[var(--rule)]"><h3><button type="button" aria-expanded={on} aria-controls={`v6-faq-${i}`} onClick={() => setOpen(on ? null : i)} data-testid={`v6-faq-q-${i}`} className="flex min-h-[64px] w-full items-center gap-4 py-4 text-left"><span className="v6-mono w-7 flex-none text-[var(--ink-3)]">{String(i + 1).padStart(2, '0')}</span><span className={`flex-1 text-[18px] font-medium tracking-[-0.015em] sm:text-[21px] ${on ? 'text-[var(--violet)]' : ''}`}>{f.q}</span><span className={`grid h-9 w-9 flex-none place-items-center rounded-full border transition-colors ${on ? 'border-[var(--violet)] bg-[var(--violet)] text-white' : 'border-[var(--rule)]'}`}>{on ? <Minus size={16} /> : <Plus size={16} />}</span></button></h3>
            <div id={`v6-faq-${i}`} role="region" hidden={!on} className="v6-rise pb-6 pl-11 pr-12"><p className="max-w-[620px] text-[16px] leading-relaxed text-[var(--ink-2)]" data-testid={`v6-faq-a-${i}`}>{f.a}</p></div></div>; })}</div>
      </div>
    </S>
  );
}

/* 17 — Final CTA: the voice motif returns */
export function FinalCta() {
  const { openDemo } = useApp(); const { ref, inView } = useInView<HTMLDivElement>(); const reduce = usePrefersReducedMotion(); const { i } = useLoop(40, 120, 0);
  const hear = () => { document.getElementById('voice-agents')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); };
  return (
    <section id="demo" data-v6-section="final-cta" aria-label="Book a demo" className="v6 relative overflow-hidden bg-[#0d0b18] text-white">
      <div ref={ref} className="relative mx-auto grid max-w-[1320px] grid-cols-[minmax(0,1fr)] items-center gap-8 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:py-28">
        <div className="relative z-10 min-w-0"><Eyebrow n="14" dark>{finalCta.eyebrow}</Eyebrow><h2 className="v6-serif v6-balance mt-6 text-[40px] sm:text-[60px] lg:text-[76px]">{finalCta.title}</h2><Lede dark className="mt-6 max-w-[520px]">{finalCta.description}</Lede>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row" style={{ ['--btn-bg' as string]: '#fff', ['--btn-fg' as string]: '#0d0b18', ['--btn-bg-h' as string]: '#c9bcff', ['--btn-line' as string]: 'rgba(255,255,255,.25)' }}>
            <button type="button" onClick={openDemo} className="v6-btn v6-btn-solid" data-testid="v6-final-demo">{finalCta.primaryCta}<ArrowRight size={16} /></button>
            <button type="button" onClick={hear} className="v6-btn v6-btn-line" data-testid="v6-final-hear"><Play size={14} fill="currentColor" />{finalCta.secondaryCta}</button>
          </div></div>
        <div className="relative mx-auto aspect-square w-full max-w-[420px] lg:max-w-none" aria-hidden="true"><VoiceSphere level={0.25 + 0.2 * Math.sin(i / 3)} speaker="ai" active={inView} reduced={reduce} className="absolute inset-0 h-full w-full" /></div>
      </div>
    </section>
  );
}

/* 18 — Footer */
export function SiteFooter({ onLegal }: { onLegal: (k: 'privacy' | 'terms') => void }) {
  const click = (href: string) => (e: React.MouseEvent) => { if (href === '#privacy' || href === '#terms') { e.preventDefault(); onLegal(href === '#privacy' ? 'privacy' : 'terms'); } };
  return (
    <footer data-v6-section="footer" className="v6 border-t border-white/10 bg-[#0d0b18] text-white/65">
      <div className="mx-auto max-w-[1320px] px-5 pb-10 pt-14 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2.4fr)]">
          <div><a href="#top" className="flex items-center gap-2.5 text-white"><LogoMark size={28} /><span className="v6-serif text-[24px] !tracking-[-0.02em]">{brand.productName}</span></a><p className="mt-4 max-w-[340px] text-[14.5px] leading-relaxed">{brand.shortDescription}</p></div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4">{footer.columns.map((c) => <div key={c.title}><p className="v6-mono text-white/40">{c.title}</p><ul className="mt-3 space-y-0.5 text-[14.5px]">{c.links.map((l) => <li key={l.label}><a href={l.href} onClick={click(l.href)} className="inline-flex min-h-[36px] items-center text-white/75 transition-colors hover:text-white">{l.label}</a></li>)}</ul></div>)}</nav>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-[12.5px]"><p>© {new Date().getFullYear()} {brand.companyName}. All rights reserved. Product preview; features described as planned are not yet generally available.</p><a href="/v6" className="inline-flex min-h-[32px] items-center text-white/80 underline underline-offset-4">Design options</a></div>
      </div>
    </footer>
  );
}
export const _ = Show;
