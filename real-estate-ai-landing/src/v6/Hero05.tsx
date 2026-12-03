import { ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { campaigns, heroLeads } from '../data/demo-data';
import { story } from '../data/story';
import { useInView } from '../hooks/useInView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { LANGS, fmtTime, useVoiceSample } from '../concepts/useVoiceSample';
import { CAPS, CTA, DESC, HEAD, ConceptStrip, V6Nav, Wave, useHeroActions } from './kit';

const FLOW = ['New', 'Calling', 'Qualified', 'Visit booked'] as const;
const TONE: Record<string, string> = { New: 'bg-[#f2f2f5] text-[#475467]', Calling: 'bg-[#efeaff] text-[#4527d6]', Qualified: 'bg-[#e8f1ff] text-[#1d4ed8]', 'Visit booked': 'bg-[#e7f6ec] text-[#166534]', Warm: 'bg-[#fff4e0] text-[#b45309]', Callback: 'bg-[#f2f2f5] text-[#475467]' };
const WEEK = [['Mon', 3], ['Tue', 5], ['Wed', 4], ['Thu', 6], ['Fri', 5], ['Sat', 9], ['Sun', 7]] as const;
/** Which tile each capability points at. */
const CAP_TILE = ['call', 'inbox', 'visits', 'react', 'inbox'];

/**
 * CONCEPT 05 — Premium Enterprise SaaS.
 * Neutral page, hairline structure, one typeface. The headline sits left with the description and actions on its
 * baseline at the right; below, an asymmetric bento of four product fragments large enough to read.
 * Motion is minimal and means something: one lead's status advances, one call plays.
 */
export function Hero05({ embedded = false }: { embedded?: boolean }) {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const v = useVoiceSample(inView, reduce);
  const { demo, video } = useHeroActions();
  const [stage, setStage] = useState(reduce ? 3 : 0);
  const [filter, setFilter] = useState<'All' | 'Active' | 'Booked'>('All');
  const [hot, setHot] = useState<string | null>(null);
  useEffect(() => { if (reduce) { setStage(3); return; } if (!inView) return; const id = window.setInterval(() => setStage((s) => (s + 1) % 5), 2400); return () => window.clearInterval(id); }, [inView, reduce]);
  const rows = heroLeads.map((l, i) => (i === 0 ? { ...l, status: FLOW[Math.min(3, stage)] as string } : { ...l, status: l.status as string }))
    .filter((r) => filter === 'All' || (filter === 'Booked' ? r.status === 'Visit booked' : r.status !== 'Visit booked'));
  const li = v.activeLine >= 0 ? v.activeLine : v.finished || reduce ? v.conv.lines.length - 1 : 0;
  const line = v.conv.lines[li]; const first = story.buyer.name.split(' ')[0];
  const react = campaigns[2]; const pct = Math.round((react.qualified / react.leads) * 100);
  const tile = (id: string) => `rounded-2xl border bg-white transition-[border-color,box-shadow] duration-300 ${hot === id ? 'border-[var(--violet)] shadow-[0_0_0_3px_rgba(91,61,245,.12)]' : 'border-[#e6e6ea]'}`;

  return (
    <div className="v6 v6-hero v6-hero-dense relative overflow-hidden bg-[#fafafa]" data-testid="v6-05" style={{ ['--btn-r' as string]: '10px', ['--ink' as string]: '#0f0f12', ['--ink-2' as string]: '#52525b', ['--rule' as string]: '#e6e6ea' }}>
      {!embedded && <V6Nav tone="line" />}
      <div ref={ref} data-paused={!inView} className="mx-auto max-w-[1320px] px-5 pb-10 pt-8 sm:px-8 lg:pb-8 lg:pt-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-md border border-[var(--rule)] bg-white px-2.5 py-1 text-[12.5px] text-[var(--ink-2)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--violet)]" />AI sales platform for real estate teams</p>
            <h1 className="v6-balance mt-5 text-[40px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[56px] lg:text-[58px] xl:text-[60px]">{HEAD.a} {HEAD.b}</h1>
          </div>
          <div className="min-w-0 lg:pb-2">
            <p className="v6-pretty max-w-[460px] text-[16.5px] leading-[1.55] text-[var(--ink-2)] sm:text-[17.5px]">{DESC}</p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <button type="button" onClick={demo} className="v6-btn v6-btn-solid !min-h-[46px]" data-testid="v6-demo">{CTA.demo}<ArrowRight size={16} /></button>
              <button type="button" onClick={video} className="v6-btn v6-btn-line !min-h-[46px] bg-white" data-testid="v6-video">{CTA.video}</button>
              <button type="button" onClick={v.toggle} className="v6-btn v6-btn-text" data-testid="v6-sample">{CTA.sample}</button>
            </div>
          </div>
        </div>

        {/* Capabilities index: hovering one outlines the tile that shows it */}
        <ul className="v6-scroll-x mt-6 flex gap-x-7 whitespace-nowrap border-y border-[var(--rule)] py-2 text-[13.5px] text-[var(--ink-2)]" aria-label="Capabilities">
          {CAPS.map((c, i) => <li key={c}><button type="button" onMouseEnter={() => setHot(CAP_TILE[i])} onMouseLeave={() => setHot(null)} onFocus={() => setHot(CAP_TILE[i])} onBlur={() => setHot(null)} className="flex min-h-[32px] items-center gap-2 transition-colors hover:text-[var(--ink)]" data-testid={`v6-05-cap-${i}`}><span className="v6-mono !text-[10.5px] text-[#71717a]">0{i + 1}</span>{c}</button></li>)}
        </ul>

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
          {/* Lead inbox */}
          <section className={`${tile('inbox')} order-2 flex min-w-0 flex-col lg:order-none lg:col-span-7 lg:row-span-2`} aria-label="Lead inbox" data-testid="v6-05-inbox">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efeff2] px-5 py-3.5">
              <div><h2 className="text-[15px] font-semibold tracking-[-0.01em]">Lead inbox</h2><p className="text-[12.5px] text-[#71717a]">{story.project.campaign} · demonstration data</p></div>
              <div className="flex rounded-lg border border-[#e6e6ea] p-0.5 text-[12.5px]" role="radiogroup" aria-label="Filter leads">{(['All', 'Active', 'Booked'] as const).map((f) => <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)} data-testid={`v6-05-filter-${f}`} className={`min-h-[30px] rounded-md px-3 font-medium transition-colors ${filter === f ? 'bg-[#0f0f12] text-white' : 'text-[#52525b] hover:text-[#0f0f12]'}`}>{f}</button>)}</div>
            </header>
            <div className="px-2 py-1 sm:px-3" role="table" aria-label="Leads">
              <div className="hidden grid-cols-[1.3fr_1fr_1.2fr_auto] gap-3 px-3 py-2 text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#71717a] sm:grid" role="row"><span role="columnheader">Buyer</span><span role="columnheader">Source</span><span role="columnheader">Requirement</span><span role="columnheader" className="w-[104px] text-right">Status</span></div>
              {rows.map((r) => <div key={r.name} role="row" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-xl px-3 py-2.5 text-[14px] lg:py-2 transition-colors hover:bg-[#f6f6f8] sm:grid-cols-[1.3fr_1fr_1.2fr_auto]" data-testid="v6-05-row">
                <span role="cell" className="flex min-w-0 items-center gap-2.5 font-medium"><span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-[#f0f0f3] text-[11px] font-semibold text-[#3f3f46]">{r.name.split(' ').map((w) => w[0]).join('')}</span><span className="truncate">{r.name}</span></span>
                <span role="cell" className="hidden text-[#52525b] sm:block">{r.source}</span><span role="cell" className="col-start-1 row-start-2 pl-[38px] text-[13px] text-[#52525b] sm:col-auto sm:row-auto sm:pl-0 sm:text-[14px]">{r.need}</span>
                <span role="cell" className="row-span-2 flex w-[104px] justify-end sm:row-auto"><span key={r.status} className={`v6-chip v6-pop ${TONE[r.status] ?? TONE.New}`}>{r.status === 'Calling' && <span className="h-1.5 w-1.5 rounded-full bg-current" style={{ animation: 'v6-blink 1s infinite' }} />}{r.status}</span></span>
              </div>)}
              {rows.length === 0 && <p className="px-3 py-8 text-center text-[13.5px] text-[#71717a]">No leads in this view yet.</p>}
            </div>
            <footer className="mt-auto flex items-center justify-between border-t border-[#efeff2] px-5 py-3 text-[12.5px] text-[#71717a]"><span>{story.buyer.short}'s status advances as the agent works the lead.</span><span className="hidden items-center gap-1 sm:inline-flex">Pipeline<ArrowUpRight size={13} /></span></footer>
          </section>

          {/* Live call */}
          <section className={`${tile('call')} order-1 min-w-0 p-5 lg:order-none lg:col-span-5`} aria-label="Sample call" data-testid="v6-05-call">
            <div className="flex items-center justify-between gap-3"><h2 className="text-[15px] font-semibold tracking-[-0.01em]">Sample call</h2>
              <div className="flex gap-3 text-[12.5px] text-[#71717a]" role="radiogroup" aria-label="Call language">{LANGS.map((l) => <button key={l.id} type="button" role="radio" aria-checked={v.lang === l.id} onClick={() => v.pickLang(l.id)} lang={l.htmlLang} data-testid={`v6-05-lang-${l.id}`} className={`min-h-[30px] ${v.lang === l.id ? 'font-medium text-[#0f0f12] underline underline-offset-4' : 'hover:text-[#0f0f12]'}`}>{l.label}</button>)}</div></div>
            <p className="mt-3 text-[12.5px] text-[#71717a]">{line.speaker === 'ai' ? `${story.agent.name} · AI agent` : `${first} · buyer`}</p>
            <p key={`${v.lang}-${li}`} lang={LANGS.find((l) => l.id === v.lang)?.htmlLang} className="v6-rise mt-1 min-h-[56px] text-[20px] font-medium leading-[1.3] tracking-[-0.02em]" aria-live="polite" data-testid="v6-05-line">{v.lineText(li)}</p>
            <div className="mt-3 flex items-center gap-3">
              <button type="button" onClick={v.toggle} aria-label={v.playing ? 'Pause sample call' : 'Play sample call'} data-testid="v6-05-play" className="grid h-11 w-11 flex-none place-items-center rounded-full bg-[#0f0f12] text-white transition-colors hover:bg-[var(--violet)]">{v.playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="translate-x-[1px]" />}</button>
              <Wave peaks={v.peaks} progress={v.progress} className="h-9 flex-1" off="#d4d4d8" bars={56} /><span className="v6-mono !tracking-normal text-[#71717a]">{fmtTime(v.time)}</span>
            </div>
          </section>

          {/* Site visits */}
          <section className={`${tile('visits')} order-3 min-w-0 p-5 lg:order-none lg:col-span-3`} aria-label="Site visits this week" data-testid="v6-05-visits">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Site visits</h2><p className="text-[12.5px] text-[#71717a]">This week · demo data</p>
            <div className="mt-4 flex h-[84px] items-end gap-1.5">{WEEK.map(([d, n]) => <div key={d} className="flex flex-1 flex-col items-center gap-1.5"><span className="w-full origin-bottom rounded-[5px]" style={{ height: `${n * 7}px`, background: d === 'Sat' ? 'var(--violet)' : '#e4e4e9', animation: 'v6-bar-in .7s cubic-bezier(.22,1,.36,1) both' }} /><span className="text-[10.5px] text-[#71717a]">{d[0]}</span></div>)}</div>
            <p className="mt-3 border-t border-[#efeff2] pt-3 text-[12.5px] text-[#52525b]">Next: <b className="font-semibold text-[#0f0f12]">{story.visit.short}</b></p>
          </section>

          {/* Reactivation */}
          <section className={`${tile('react')} order-4 min-w-0 p-5 lg:order-none lg:col-span-2`} aria-label="Database reactivation" data-testid="v6-05-react">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Reactivation</h2><p className="text-[12.5px] text-[#71717a]">Older leads · demo</p>
            <p className="mt-4 text-[40px] font-semibold leading-none tracking-[-0.04em]">{react.qualified}<span className="ml-1 text-[13px] font-medium tracking-normal text-[#71717a]">of {react.leads}</span></p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#ececf0]"><div className="h-full rounded-full bg-[var(--violet)]" style={{ width: `${pct}%` }} /></div>
            <p className="mt-2 text-[12.5px] text-[#52525b]">re-engaged</p>
          </section>
        </div>
      </div>
      <audio {...v.audioProps} data-testid="v6-audio" />
      {!embedded && <ConceptStrip id="05" />}
    </div>
  );
}
