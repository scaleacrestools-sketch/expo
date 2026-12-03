import { ArrowUpRight, Menu, MoonStar, PhoneMissed, X } from 'lucide-react';
import { useState } from 'react';
import { brand } from '../../config/brand';
import { LogoMark } from '../../components/ui/Logo';
import { useApp } from '../../components/ui/AppContext';
import { funnelCopy, howItWorks, performanceCopy, problem, trusted } from '../../data/content';
import { callVolume, campaigns, funnel, outcomeDistribution, performanceMetrics, qualificationBars } from '../../data/demo-data';
import { leadSources } from '../../data/integrations';
import { story } from '../../data/story';
import { LineChart } from '../../components/charts/LineChart';
import { DonutChart } from '../../components/charts/DonutChart';
import { IntegrationIcon } from '../../components/ui/IntegrationIcon';
import { useInView } from '../../hooks/useInView';
import { Eyebrow, Lede, S, Show, Title, useLoop } from './base';

const LINKS = [['Voice agents', '#voice-agents'], ['How it works', '#how-it-works'], ['Platform', '#features'], ['Integrations', '#integrations'], ['For teams', '#use-cases'], ['FAQs', '#faq']];

/* 1 — Navigation */
export function SiteNav() {
  const { openDemo } = useApp(); const [open, setOpen] = useState(false);
  return (
    <header className="v6 sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--paper)]/90 backdrop-blur" data-v6-section="nav">
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="flex flex-none items-center gap-2.5" aria-label={`${brand.productName} home`}><LogoMark size={26} /><span className="v6-serif whitespace-nowrap text-[19px] !tracking-[-0.02em] sm:text-[21px]">{brand.productName}</span></a>
        <ul className="ml-6 hidden items-center gap-6 whitespace-nowrap text-[14px] lg:flex">{LINKS.map(([l, h]) => <li key={l}><a href={h} className="text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]">{l}</a></li>)}</ul>
        <button type="button" onClick={openDemo} data-testid="v6-site-nav-demo" className="ml-auto hidden h-10 items-center gap-2 whitespace-nowrap rounded-full bg-[var(--ink)] px-4 text-[13.5px] font-medium text-white transition-colors hover:bg-[var(--violet)] sm:inline-flex">Book a Demo<ArrowUpRight size={14} /></button>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="v6-menu" aria-label={open ? 'Close menu' : 'Open menu'} data-testid="v6-site-menu" className="ml-auto grid h-11 w-11 place-items-center rounded-full border border-[var(--rule)] sm:ml-0 lg:hidden">{open ? <X size={18} /> : <Menu size={18} />}</button>
      </nav>
      {open && <div id="v6-menu" className="border-t border-[var(--rule)] bg-[var(--paper)] px-5 pb-6 pt-2 lg:hidden" data-testid="v6-site-menu-panel">
        <ul>{LINKS.map(([l, h], i) => <li key={l} className="border-b border-[var(--rule)]"><a href={h} onClick={() => setOpen(false)} className="flex min-h-[52px] items-center justify-between text-[18px]"><span className="v6-serif !tracking-[-0.01em]">{l}</span><span className="v6-mono text-[var(--ink-3)]">0{i + 1}</span></a></li>)}</ul>
        <button type="button" onClick={() => { setOpen(false); openDemo(); }} className="v6-btn v6-btn-solid mt-5 w-full">Book a Demo</button>
      </div>}
    </header>
  );
}

/* 3 — Trusted by: a statement and a ruled list, no logo chips */
export function Trusted() {
  return (
    <section id="trusted" data-v6-section="trusted" aria-label="Who it is for" className="v6 border-y border-[var(--rule)] bg-[var(--paper)]">
      <div className="mx-auto grid max-w-[1320px] grid-cols-[minmax(0,1fr)] items-center gap-6 px-5 py-9 sm:px-8 lg:grid-cols-[minmax(0,.9fr)_minmax(0,2fr)] lg:py-8">
        <p className="v6-serif text-[24px] sm:text-[28px]">{trusted.heading}</p>
        <ul className="grid grid-cols-2 text-[14.5px] sm:grid-cols-5">{trusted.items.map((t, i) => <li key={t.name} className={`flex items-baseline gap-2 border-[var(--rule)] py-2.5 sm:border-l sm:pl-4 ${i % 2 ? 'max-sm:pl-4' : ''} ${i < 4 ? 'max-sm:border-b' : 'max-sm:col-span-2'}`}><span className="v6-mono !text-[10px] text-[var(--ink-3)]">0{i + 1}</span><span className="font-medium">{t.name}</span></li>)}</ul>
      </div>
    </section>
  );
}

/* 4 — Problem: three large, different illustrations in an asymmetric grid */
function NightScene() {
  const { ref, i } = useLoop(4, 1500, 3);
  return (
    <div ref={ref} className="relative mt-6 overflow-hidden rounded-2xl bg-[#0d0b18] p-5 text-white sm:p-7" aria-hidden="true">
      <div className="flex items-start justify-between"><div><p className="v6-mono text-white/45">Saturday night</p><p className="mt-1 text-[64px] font-light leading-none tracking-[-0.05em] sm:text-[88px]">11:47<span className="ml-2 text-[18px] tracking-normal text-white/45">PM</span></p></div><MoonStar size={26} className="text-[var(--lilac)]" /></div>
      <div className="mt-6 space-y-2">{[['Website form', 'Is the 3 BHK still available?'], ['Meta Ads', 'Please call me about pricing.'], ['Property portal', 'Can I visit this weekend?']].map(([a, b], k) => <div key={a} className={`flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 transition-all duration-500 ${k <= i - 1 || i === 3 ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}><span className="h-2 w-2 flex-none rounded-full bg-[#f59e0b]" /><div className="min-w-0"><p className="text-[12px] text-white/50">{a} · unanswered</p><p className="truncate text-[14px]">{b}</p></div></div>)}</div>
      <p className="mt-5 text-[12.5px] text-white/45">Office opens at 10:00 AM · illustration</p>
    </div>
  );
}
function DelayScene() {
  return (
    <div className="mt-5 rounded-2xl border border-[var(--rule)] bg-white p-5" aria-hidden="true">
      <div className="relative ml-2 border-l border-dashed border-[#cfcbdc] pl-6">
        {[['10:02 AM', 'Enquiry received', '#5b3df5'], ['', 'No response', '#cfcbdc'], ['Next day', 'First call attempt', '#f59e0b']].map(([t, l, c], k) => <div key={l} className={k === 1 ? 'py-5' : 'py-1'}><span className="absolute -left-[5px] mt-1.5 h-[9px] w-[9px] rounded-full" style={{ background: c }} /><p className="text-[12px] text-[#667085]">{t || '—'}</p><p className={`text-[15px] ${k === 1 ? 'text-[#98a2b3]' : 'font-medium text-[#171923]'}`}>{l}</p></div>)}
      </div>
      <div className="mt-4"><div className="flex justify-between text-[12px] text-[#667085]"><span>Buyer interest</span><span>fading</span></div><div className="mt-1.5 h-2 rounded-full bg-[linear-gradient(90deg,#5b3df5,#c9bcff_45%,#ecebf2)]" /></div>
    </div>
  );
}
function SheetScene() {
  const rows = [['R. Mehta', '3 BHK', '8 months ago'], ['A. Shah', '2 BHK', '11 months ago'], ['V. Kumar', 'Plot', '1 year ago'], ['P. Desai', '4 BHK', '1 year ago']];
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--rule)] bg-white text-[13px]" aria-hidden="true">
      <div className="grid grid-cols-[1.1fr_.8fr_1.1fr] border-b border-[#eceaf2] bg-[#f7f6fa] px-4 py-2 text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#667085]"><span>Lead</span><span>Need</span><span>Last contacted</span></div>
      {rows.map((r, k) => <div key={r[0]} className="grid grid-cols-[1.1fr_.8fr_1.1fr] border-b border-[#f1eff6] px-4 py-2.5 last:border-0" style={{ opacity: 1 - k * 0.2 }}><span className="font-medium text-[#171923]">{r[0]}</span><span className="text-[#475467]">{r[1]}</span><span className="text-[#b45309]">{r[2]}</span></div>)}
      <p className="bg-[#f7f6fa] px-4 py-2 text-[12px] text-[#667085]">leads_old_final_v3.xlsx · illustration</p>
    </div>
  );
}
export function Problem() {
  const c = problem.cards;
  return (
    <S id="problem" label="The problem" tone="white">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end">
        <div><Eyebrow n="01">{problem.eyebrow}</Eyebrow><Title className="mt-5">{problem.title}</Title></div>
        <Lede>{problem.description}</Lede>
      </div>
      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Show className="min-w-0 rounded-[28px] border border-[var(--rule)] bg-[var(--paper)] p-5 sm:p-8 lg:row-span-2"><p className="v6-mono text-[var(--ink-3)]">A</p><h3 className="v6-serif mt-2 text-[28px] sm:text-[34px]">{c[0].title}</h3><p className="mt-2 max-w-[440px] text-[15.5px] leading-relaxed text-[var(--ink-2)]">{c[0].body}</p><NightScene /></Show>
        <Show kind="slide" delay={0.1} className="min-w-0 rounded-[28px] border border-[var(--rule)] bg-[var(--paper)] p-5 sm:p-7"><p className="v6-mono text-[var(--ink-3)]">B</p><h3 className="v6-serif mt-2 text-[26px]">{c[1].title}</h3><p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-2)]">{c[1].body}</p><DelayScene /></Show>
        <Show kind="slide" delay={0.2} className="min-w-0 rounded-[28px] border border-[var(--rule)] bg-[var(--paper)] p-5 sm:p-7"><p className="v6-mono text-[var(--ink-3)]">C</p><h3 className="v6-serif mt-2 text-[26px]">{c[2].title}</h3><p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-2)]">{c[2].body}</p><SheetScene /></Show>
      </div>
    </S>
  );
}

/* 5 — Lead funnel: one full-width tapering figure with a manual / AI-assisted switch */
export function Funnel() {
  const [mode, setMode] = useState<'manual' | 'ai'>('ai'); const vals = funnel[mode]; const max = vals[0];
  // Half-heights at the four stage centres (125, 375, 625, 875), joined by smooth curves, mirrored around y = 110.
  const hh = vals.map((x) => 8 + (x / max) * 96); const xs = [0, 125, 375, 625, 875, 1000]; const ys = [hh[0], hh[0], hh[1], hh[2], hh[3], hh[3]];
  const edge = (sign: number) => xs.map((x, k) => { const y = 110 + sign * ys[k]; if (k === 0) return `${x} ${y}`; const px = xs[k - 1], py = 110 + sign * ys[k - 1], mx = (px + x) / 2; return `C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`; });
  const top = edge(-1); const bot = xs.map((_, k) => k).reverse().map((k, j, arr) => { const x = xs[k], y = 110 + ys[k]; if (j === 0) return `L ${x} ${y}`; const px = xs[arr[j - 1]], py = 110 + ys[arr[j - 1]], mx = (px + x) / 2; return `C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`; });
  const shape = `M ${top.join(' ')} ${bot.join(' ')} Z`; void edge;
  return (
    <S id="funnel" label="Lead to site visit" tone="paper">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[720px]"><Eyebrow n="02">{funnelCopy.eyebrow}</Eyebrow><Title className="mt-5">{funnelCopy.title}</Title><Lede className="mt-4 max-w-[560px]">{funnelCopy.description}</Lede></div>
        <div className="v6-seg" role="radiogroup" aria-label="Workflow"><button type="button" role="radio" aria-checked={mode === 'manual'} onClick={() => setMode('manual')} data-testid="v6-funnel-manual">Manual follow-up</button><button type="button" role="radio" aria-checked={mode === 'ai'} onClick={() => setMode('ai')} data-testid="v6-funnel-ai">AI-assisted</button></div>
      </div>
      <div className="relative mt-10" data-testid="v6-funnel" data-mode={mode}>
        {/* One continuous silhouette: it narrows as enquiries move through the stages */}
        <svg viewBox="0 0 1000 220" preserveAspectRatio="none" className="hidden h-[220px] w-full sm:block" aria-hidden="true">
          <defs><linearGradient id="v6-fun" x1="0" x2="1"><stop offset="0" stopColor="#c9bcff" stopOpacity=".55" /><stop offset="1" stopColor="#5b3df5" /></linearGradient></defs>
          <path fill="url(#v6-fun)" style={{ d: `path("${shape}")`, transition: 'd .9s cubic-bezier(.22,1,.36,1)' }} d={shape} />
          {[250, 500, 750].map((x) => <line key={x} x1={x} x2={x} y1="0" y2="220" stroke="rgba(21,18,31,.18)" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />)}
        </svg>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:mt-5 sm:grid-cols-4 sm:gap-0">
          {funnel.stages.map((st, i) => { const pct = Math.round((vals[i] / max) * 100);
            return <div key={st} className="min-w-0 sm:px-5 sm:first:pl-0">
              <p className="v6-mono text-[var(--ink-3)]">Stage {i + 1}</p><p className="mt-1 text-[15px] font-medium">{st}</p>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[rgba(21,18,31,.08)] sm:hidden"><div className="h-full rounded-full bg-[var(--violet)]" style={{ width: `${pct}%`, transition: 'width .8s cubic-bezier(.22,1,.36,1)' }} /></div>
              <p className="mt-2 text-[40px] font-medium leading-none tracking-[-0.04em] sm:text-[52px]" data-testid={`v6-funnel-${i}`}>{vals[i].toLocaleString('en-IN')}</p>
              <p className="mt-1 text-[12.5px] text-[var(--ink-3)]">{i === 0 ? 'starting enquiries' : `${pct}% of enquiries`}</p>
            </div>; })}
        </div>
      </div>
      <p className="mt-8 border-t border-[var(--rule)] pt-4 text-[12.5px] text-[var(--ink-3)]">Conceptual illustration with demonstration figures. Not a measured result or a forecast.</p>
    </S>
  );
}

/* 6 — Performance: the one full CRM showcase on the page */
export function Performance() {
  const { ref, seen } = useInView<HTMLDivElement>(); const [range, setRange] = useState<'7' | '30'>('7'); const k = range === '7' ? 1 : 4.2;
  const fmt = (m: (typeof performanceMetrics)[number]) => m.format === 'sec' ? `${m.value}s` : m.format === 'inr' ? `₹${m.value}` : Math.round(m.value * k).toLocaleString('en-IN');
  return (
    <S id="performance" label="Performance and results" tone="mist">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end"><div><Eyebrow n="03">{performanceCopy.eyebrow}</Eyebrow><Title className="mt-5">{performanceCopy.title}</Title></div><Lede>{performanceCopy.description}</Lede></div>
      <div ref={ref} className="product v6-surface mt-10 overflow-hidden !rounded-[24px]" data-testid="v6-performance">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceaf2] px-5 py-4 sm:px-7"><div className="min-w-0"><p className="text-[16px] font-semibold text-[#171923]">Campaign performance</p><p className="text-[12.5px] text-[#667085]">{story.project.campaign} · demonstration data</p></div>
          <div className="flex rounded-lg border border-[#e5e7eb] p-0.5 text-[12.5px]" role="radiogroup" aria-label="Date range">{(['7', '30'] as const).map((r) => <button key={r} type="button" role="radio" aria-checked={range === r} onClick={() => setRange(r)} data-testid={`v6-range-${r}`} className={`min-h-[32px] rounded-md px-3 font-medium ${range === r ? 'bg-[#171923] text-white' : 'text-[#475467]'}`}>Last {r} days</button>)}</div></div>
        <div className="grid grid-cols-2 border-b border-[#eceaf2] lg:grid-cols-6">{performanceMetrics.map((m, i) => <div key={m.label} className={`min-w-0 border-[#eceaf2] px-5 py-4 sm:px-6 ${i % 2 ? 'border-l' : ''} ${i > 1 ? 'max-lg:border-t' : ''} lg:border-l lg:first:border-l-0`}><p className="truncate text-[12.5px] text-[#667085]">{m.label}</p><p className="mt-1 text-[26px] font-semibold tracking-[-0.03em] text-[#171923] sm:text-[30px]">{fmt(m)}</p><p className="text-[12px] font-medium text-[#15803d]">{m.delta}</p></div>)}</div>
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="min-w-0 border-[#eceaf2] p-5 sm:p-7 lg:border-r"><p className="text-[14px] font-semibold text-[#171923]">Call volume</p><p className="text-[12.5px] text-[#667085]">Calls placed and connected, by day</p><div className="mt-4"><LineChart ariaLabel="Calls placed and connected by day (demonstration data)" labels={callVolume.map((d) => d.day)} fixedHeight={230} series={[{ key: 'calls', label: 'Calls', color: '#5b3df5', values: callVolume.map((d) => Math.round(d.calls * k)) }, { key: 'conn', label: 'Connected', color: '#a48bff', values: callVolume.map((d) => Math.round(d.connected * k)) }]} /></div></div>
          <div className="min-w-0 border-t border-[#eceaf2] p-5 sm:p-7 lg:border-t-0"><p className="text-[14px] font-semibold text-[#171923]">Call outcomes</p><div className="mt-3"><DonutChart ariaLabel="Share of call outcomes (demonstration data)" data={outcomeDistribution} run={seen} /></div><p className="mt-5 border-t border-[#eceaf2] pt-4 text-[14px] font-semibold text-[#171923]">Details captured on calls</p><ul className="mt-2 space-y-2 text-[12.5px]">{qualificationBars.map((b) => <li key={b.label} className="grid grid-cols-[76px_minmax(0,1fr)_34px] items-center gap-2 text-[#475467]"><span>{b.label}</span><span className="h-1.5 overflow-hidden rounded-full bg-[#eeecf4]"><span className="block h-full rounded-full bg-[#5b3df5]" style={{ width: seen ? `${b.value}%` : 0, transition: 'width 1s cubic-bezier(.22,1,.36,1)' }} /></span><span className="text-right font-medium text-[#171923]">{b.value}%</span></li>)}</ul></div>
        </div>
        <div className="border-t border-[#eceaf2] px-5 py-4 sm:px-7"><p className="text-[14px] font-semibold text-[#171923]">Campaigns</p>
          <div className="mt-2 divide-y divide-[#f1eff6] text-[13.5px]">{campaigns.map((c) => <div key={c.name} className="grid grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,.6fr))] items-center gap-3 py-2.5 sm:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,.6fr))_auto]"><span className="truncate font-medium text-[#171923]">{c.name}</span><span className="hidden text-[#475467] sm:block">{c.leads} leads</span><span className="hidden text-[#475467] sm:block">{c.connected} connected</span><span className="text-[#475467]">{c.qualified} qualified</span><span className="text-[#475467]">{c.visits} visits</span><span className={`v6-chip !hidden sm:!inline-flex ${c.status === 'Active' ? 'bg-[#e7f6ec] text-[#15803d]' : 'bg-[#f2f2f5] text-[#475467]'}`}>{c.status}</span></div>)}</div></div>
      </div>
    </S>
  );
}

/* 7 — How it works: a five-row ledger; every step has its own kind of visual */
function StepVisual({ i }: { i: number }) {
  if (i === 0) return <div className="grid grid-cols-2 gap-2">{leadSources.map((s) => <div key={s.name} className="flex items-center gap-2 rounded-xl border border-[#eceaf2] bg-white px-2.5 py-2 text-[12px] font-medium text-[#171923]"><IntegrationIcon it={s} size={26} /><span className="truncate">{s.name}</span></div>)}</div>;
  if (i === 1) return <div className="space-y-2 rounded-2xl border border-[#eceaf2] bg-white p-4 text-[13px]">{[['Project', story.project.name], ['Qualifying questions', '10 selected'], ['Calling hours', '10:00 AM – 7:00 PM']].map(([a, b]) => <div key={a} className="flex items-center justify-between gap-3"><span className="text-[#667085]">{a}</span><span className="rounded-md bg-[#f6f5fa] px-2 py-1 font-medium text-[#171923]">{b}</span></div>)}<div className="flex items-center justify-between pt-1"><span className="text-[#667085]">Agent tone</span><span className="flex gap-1">{['Warm', 'Formal', 'Brisk'].map((t, k) => <span key={t} className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${k === 0 ? 'bg-[var(--violet)] text-white' : 'bg-[#f6f5fa] text-[#475467]'}`}>{t}</span>)}</span></div></div>;
  if (i === 2) return <div className="rounded-2xl bg-[#0d0b18] p-4 text-white"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--violet)] text-[12px] font-semibold">AI</span><div className="flex h-9 flex-1 items-center gap-[3px]">{Array.from({ length: 34 }, (_, k) => <span key={k} className="flex-1 origin-center rounded-full bg-[var(--lilac)]" style={{ height: `${28 + Math.abs(Math.sin(k * 1.7)) * 72}%`, animation: `v6-bar ${0.7 + (k % 5) * 0.13}s ease-in-out ${k * 0.04}s infinite` }} />)}</div></div><p className="mt-3 text-[13.5px] text-white/75">“Which property configuration are you looking for?”</p></div>;
  if (i === 3) return <div className="flex items-center gap-5 rounded-2xl border border-[#eceaf2] bg-white p-4"><div className="relative grid h-[92px] w-[92px] flex-none place-items-center"><svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90"><circle cx="18" cy="18" r="15.5" fill="none" stroke="#eeecf4" strokeWidth="3" /><circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--violet)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${story.score * 0.974} 100`} /></svg><span className="text-[26px] font-semibold tracking-[-0.03em] text-[#171923]">{story.score}</span></div><ul className="min-w-0 flex-1 space-y-1.5 text-[13px]">{[['Budget', story.requirement.budgetShort], ['Timeline', story.requirement.timeline], ['Intent', 'High']].map(([a, b]) => <li key={a} className="flex justify-between gap-3"><span className="text-[#667085]">{a}</span><span className="font-medium text-[#171923]">{b}</span></li>)}</ul></div>;
  return <div className="rounded-2xl border border-[#eceaf2] bg-white p-4 text-[13px]"><div className="flex items-center justify-between"><span className="font-semibold text-[#171923]">{story.visit.label} · {story.visit.time}</span><span className="v6-chip bg-[#e7f6ec] text-[#15803d]">Confirmed</span></div><div className="mt-3 flex items-center gap-2.5 rounded-xl bg-[#f6f5fa] p-2.5"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#171923] text-[11px] font-semibold text-white">KR</span><span className="text-[#475467]">Assigned to <b className="font-semibold text-[#171923]">{story.executive.name}</b></span></div></div>;
}
export function HowItWorks() {
  return (
    <S id="how-it-works" label="How it works" tone="paper">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.6fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start"><Eyebrow n="04">{howItWorks.eyebrow}</Eyebrow><Title className="mt-5">{howItWorks.title}</Title><p className="mt-5 text-[13.5px] text-[var(--ink-3)]">Visuals are illustrations of the planned workflow.</p></div>
        <ol className="min-w-0 border-t border-[var(--ink)]">
          {howItWorks.steps.map((s, i) => <li key={s.n} data-testid={`v6-step-${i}`}><Show kind={i % 2 ? 'slide' : 'rise'} className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-4 border-b border-[var(--rule)] py-7 sm:grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
            <span className="v6-serif text-[44px] text-[var(--violet)] sm:text-[56px]">{s.n}</span>
            <div className="min-w-0"><h3 className="text-[19px] font-semibold tracking-[-0.02em]">{s.title}</h3><p className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--ink-2)]">{s.body}</p></div>
            <div className="min-w-0" aria-hidden="true"><StepVisual i={i} /></div>
          </Show></li>)}
        </ol>
      </div>
    </S>
  );
}
export const _icons = { PhoneMissed };
