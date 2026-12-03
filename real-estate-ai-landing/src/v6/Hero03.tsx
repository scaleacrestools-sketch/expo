import { ArrowRight, CalendarCheck, Check, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { story } from '../data/story';
import { useInView } from '../hooks/useInView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { captured, fmtTime, useVoiceSample } from '../concepts/useVoiceSample';
import { CAPS, CTA, DESC, HEAD, ConceptStrip, LiveBars, V6Nav, useHeroActions } from './kit';
import { Skyline } from './Skyline';

const DAYS = [['Thu', 13], ['Fri', 14], ['Sat', 15], ['Sun', 16]] as const;
const SLOTS = ['10:00 AM', '11:00 AM', '4:30 PM'];

/**
 * CONCEPT 03 — Real Estate Meets Voice AI.
 * An original architectural artwork gives the page its real-estate identity; the product sits on it as three overlays:
 * the live call, the buyer's qualification and the site-visit booking. Windows light up as the call proceeds.
 * The artwork is an illustration and is labelled as such, so it cannot be read as a client's project.
 */
export function Hero03({ embedded = false }: { embedded?: boolean }) {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const v = useVoiceSample(inView, reduce);
  const { demo, video } = useHeroActions();
  const fields = captured[v.conv.id] ?? [];
  const first = story.buyer.name.split(' ')[0];
  // Site-visit card: day → slot → confirmed, on its own short loop.
  const [phase, setPhase] = useState(reduce ? 3 : 0);
  useEffect(() => { if (reduce) { setPhase(3); return; } if (!inView) return; const id = window.setInterval(() => setPhase((p) => (p + 1) % 5), 1900); return () => window.clearInterval(id); }, [inView, reduce]);
  const lit = reduce ? 0.55 : 0.22 + v.progress * 0.4;
  const li = v.activeLine >= 0 ? v.activeLine : v.conv.lines.length - 1;

  const callPill = (
    <div className="v6-surface flex items-center gap-3 !rounded-full py-2 pl-2 pr-4" data-testid="v6-03-call">
      <button type="button" onClick={v.toggle} aria-label={v.playing ? 'Pause sample call' : 'Play sample call'} data-testid="v6-03-play" className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[var(--violet)] text-white transition-transform hover:scale-105 active:scale-95">{v.playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="translate-x-[1px]" />}</button>
      <div className="min-w-0"><p className="truncate text-[13px] font-semibold text-[#171923]">{story.agent.name} is calling {story.buyer.name}</p><p className="truncate text-[11.5px] text-[#667085]" data-testid="v6-03-line">{v.speaker === 'buyer' ? `${first}: ` : ''}{v.lineText(li)}</p></div>
      <span className="ml-1 flex flex-none items-center gap-2 text-[var(--violet)]"><LiveBars level={v.level} active={v.speaking} h={18} /><span className="v6-mono !tracking-normal text-[#667085]">{fmtTime(v.time)}</span></span>
    </div>
  );
  const qualCard = (
    <div className="v6-surface w-full p-4" data-testid="v6-03-qual">
      <p className="v6-mono text-[#667085]">Buyer qualification</p>
      <ul className="mt-2.5 space-y-2 text-[13px]">
        {fields.map((f) => { const on = !!f.v && v.linesShown >= f.after; return <li key={f.k} className="flex items-center justify-between gap-4"><span className="text-[#667085]">{f.k}</span>{on ? <span className="v6-pop inline-flex items-center gap-1.5 font-medium text-[#171923]"><Check size={13} strokeWidth={3} className="text-[var(--ok)]" />{f.v}</span> : <span className="h-1.5 w-12 rounded-full bg-[#eceaf2]" />}</li>; })}
      </ul>
    </div>
  );
  const visitCard = (
    <div className="v6-surface w-full p-4" data-testid="v6-03-visit" data-phase={phase}>
      <div className="flex items-center justify-between"><p className="v6-mono text-[#667085]">Site visit</p>{phase >= 3 && <span className="v6-chip v6-pop bg-[#e7f6ec] text-[var(--ok)]"><CalendarCheck size={12} />Confirmed</span>}</div>
      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {DAYS.map(([d, n]) => { const on = n === 15 && phase >= 1; return <div key={n} className={`rounded-lg border py-1.5 text-center transition-colors duration-300 ${on ? 'border-[var(--violet)] bg-[var(--violet)] text-white' : 'border-[#eceaf2] text-[#475467]'}`}><p className="text-[10.5px] opacity-75">{d}</p><p className="text-[14px] font-semibold">{n}</p></div>; })}
      </div>
      <div className="mt-2 flex gap-1.5">{SLOTS.map((s) => { const on = s === '11:00 AM' && phase >= 2; return <span key={s} className={`flex-1 rounded-lg border py-1.5 text-center text-[11.5px] font-medium transition-colors duration-300 ${on ? 'border-[#171923] bg-[#171923] text-white' : 'border-[#eceaf2] text-[#475467]'}`}>{s}</span>; })}</div>
      <p className="mt-2.5 text-[11.5px] text-[#667085]">{phase >= 3 ? `WhatsApp confirmation sent to ${first}.` : 'Offered from the sales calendar.'}</p>
    </div>
  );
  const ctas = (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" style={{ ['--btn-r' as string]: '12px', ['--btn-bg' as string]: 'var(--violet)', ['--btn-bg-h' as string]: 'var(--violet-d)', ['--btn-line' as string]: 'rgba(21,18,31,.25)' }}>
      <button type="button" onClick={demo} className="v6-btn v6-btn-solid" data-testid="v6-demo">{CTA.demo}<ArrowRight size={16} /></button>
      <button type="button" onClick={video} className="v6-btn v6-btn-line" data-testid="v6-video">{CTA.video}</button>
      <button type="button" onClick={v.toggle} className="v6-btn v6-btn-text" data-testid="v6-sample">{CTA.sample}</button>
    </div>
  );

  return (
    <div className="v6 v6-hero relative overflow-hidden bg-[#eceae6]" data-testid="v6-03">
      <div ref={ref} data-paused={!inView} className="relative">
        {/* Desktop: the artwork is a full-height plate on the right, bleeding to the top and right edges */}
        <div className="absolute inset-y-0 right-0 hidden w-[50%] overflow-hidden rounded-bl-[56px] lg:block">
          <Skyline lit={lit} className="h-full w-full" />
          <p className="v6-mono absolute right-5 top-5 rounded bg-black/25 px-2 py-1 !text-[10px] text-white/90">Illustrative architecture · not an actual project</p>
        </div>
        {!embedded && <div className="relative z-30 [&_nav]:max-w-none lg:w-[50%]"><V6Nav tone="overlay" compact /></div>}
        <div className="relative mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] lg:min-h-[790px] lg:grid-cols-2">
          <div className="relative z-10 min-w-0 px-5 pb-8 pt-6 sm:px-8 lg:flex lg:flex-col lg:justify-center lg:pb-16 lg:pl-8 lg:pr-12 lg:pt-6">
            {/* Mobile: the artwork is a banner with the live call pinned to it */}
            <div className="relative -mx-5 -mt-6 mb-8 h-[340px] overflow-hidden sm:-mx-8 lg:hidden">
              <Skyline lit={lit} className="h-full w-full" />
              <div className="absolute inset-x-4 bottom-4">{callPill}</div>
              <p className="v6-mono absolute right-3 top-3 rounded bg-black/30 px-1.5 py-0.5 !text-[9px] text-white/90">Illustrative architecture</p>
            </div>
            <p className="v6-mono flex items-center gap-2.5 text-[var(--ink-2)]"><span className="h-2 w-2 bg-[var(--violet)]" />Voice AI for property sales teams</p>
            <h1 className="v6-balance mt-5 text-[42px] font-medium leading-[1.02] tracking-[-0.05em] sm:text-[60px] lg:text-[64px] xl:text-[74px]" style={{ fontFamily: "'Inter Display V2','Geist',sans-serif" }}>{HEAD.a} <span className="relative whitespace-nowrap">{HEAD.b}<span aria-hidden="true" className="absolute inset-x-0 -bottom-1 h-[5px] origin-left bg-[var(--violet)]" style={{ animation: 'v6-wipe 1s .5s cubic-bezier(.65,0,.35,1) both' }} /></span></h1>
            <p className="v6-pretty mt-6 max-w-[450px] text-[17px] leading-[1.55] text-[var(--ink-2)] sm:text-[18.5px]">{DESC}</p>
            {ctas}
            <ul className="mt-9 flex max-w-[470px] flex-wrap gap-x-4 gap-y-2 border-t border-[var(--rule)] pt-5 text-[13px] text-[var(--ink-2)]" aria-label="Capabilities">
              {CAPS.map((c) => <li key={c} className="flex items-center gap-2"><span className="h-1 w-1 bg-[var(--ink)]" />{c}</li>)}
            </ul>
            {/* Mobile: the two result cards follow as a pair */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:hidden">{qualCard}{visitCard}</div>
          </div>
          {/* Desktop overlays, tied to the highlighted home by a drawn leader */}
          <div className="relative hidden lg:block">
            <svg aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M24 18 L24 30 L44 30 L44 43" fill="none" stroke="#fff" strokeWidth="1.2" vectorEffect="non-scaling-stroke" className="v6-flow" opacity=".8" /><path d="M72 62 L60 62 L60 47" fill="none" stroke="#fff" strokeWidth="1.2" vectorEffect="non-scaling-stroke" className="v6-flow" opacity=".8" /></svg>
            <div className="absolute left-[-36px] top-[84px] w-[400px] max-w-[92%]">{callPill}</div>
            <div className="absolute right-6 top-[52%] w-[250px]">{qualCard}</div>
            <div className="absolute bottom-12 left-[-44px] w-[272px]">{visitCard}</div>
          </div>
        </div>
      </div>
      <audio {...v.audioProps} data-testid="v6-audio" />
      {!embedded && <ConceptStrip id="03" note="Artwork drawn for this prototype." />}
    </div>
  );
}
