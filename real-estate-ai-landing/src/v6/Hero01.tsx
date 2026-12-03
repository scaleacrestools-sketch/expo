import { ArrowRight, Check, Pause, Play } from 'lucide-react';
import { useRef } from 'react';
import { story } from '../data/story';
import { useInView } from '../hooks/useInView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { LANGS, captured, fmtTime, useVoiceSample } from '../concepts/useVoiceSample';
import { CAPS, CTA, DESC, HEAD, ConceptStrip, LiveBars, V6Nav, Wave, useHeroActions } from './kit';

/**
 * CONCEPT 01 — Premium Editorial Voice AI.
 * Warm paper, a large left-aligned serif headline, and one thing to look at: the conversation itself.
 * The spoken line is set as editorial type; the qualification result is written beside it as the call proceeds.
 */
export function Hero01({ embedded = false }: { embedded?: boolean }) {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const v = useVoiceSample(inView, reduce);
  const { demo, video } = useHeroActions();
  const card = useRef<HTMLDivElement>(null);
  const fields = captured[v.conv.id] ?? [];
  const li = v.activeLine >= 0 ? v.activeLine : v.finished || reduce ? v.conv.lines.length - 1 : 0;
  const line = v.conv.lines[li];
  const first = story.buyer.name.split(' ')[0];
  const hear = () => { card.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); if (!v.playing) v.toggle(); };

  return (
    <div className="v6 v6-hero relative overflow-hidden bg-[var(--paper)]" data-testid="v6-01" style={{ ['--btn-r' as string]: '999px' }}>
      {!embedded && <V6Nav tone="paper" serif />}
      <div ref={ref} data-paused={!inView} className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-10 pb-10 pt-9 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:items-center lg:pb-8 lg:pt-10">
          {/* Left: editorial copy */}
          <div className="min-w-0 lg:pb-10">
            <p className="v6-mono flex items-center gap-3 text-[var(--ink-2)]"><span className="h-px w-8 bg-[var(--ink)]" />AI voice agents for real estate</p>
            <h1 className="v6-serif v6-balance mt-6 text-[46px] sm:text-[68px] lg:text-[76px] xl:text-[88px]">
              {HEAD.a} <em className="text-[var(--violet)]">{HEAD.b}</em>
            </h1>
            <p className="v6-pretty mt-6 max-w-[460px] text-[17px] leading-[1.55] text-[var(--ink-2)] sm:text-[19px]">{DESC}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button type="button" onClick={demo} className="v6-btn v6-btn-solid" data-testid="v6-demo">{CTA.demo}<ArrowRight size={16} /></button>
              <button type="button" onClick={video} className="v6-btn v6-btn-line" data-testid="v6-video">{CTA.video}</button>
              <button type="button" onClick={hear} className="v6-btn v6-btn-text sm:ml-2" data-testid="v6-sample"><span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--violet)] text-white"><Play size={10} fill="currentColor" className="translate-x-[0.5px]" /></span>{CTA.sample}</button>
            </div>
          </div>

          {/* Right: the conversation, set like a pull quote */}
          <div className="relative min-w-0 lg:pl-6">
            <div ref={card} className="relative rounded-[28px] border border-[var(--rule)] bg-[#fbf9f5] p-5 sm:p-7 lg:pb-14" data-testid="v6-01-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="v6-mono flex items-center gap-2 text-[var(--ink-2)]"><span className="v6-live-dot" style={{ animationPlayState: v.speaking ? 'running' : 'paused' }} />Sample call · {v.conv.tab}</p>
                <div className="v6-seg" role="radiogroup" aria-label="Call language">
                  {LANGS.map((l) => <button key={l.id} type="button" role="radio" aria-checked={v.lang === l.id} onClick={() => v.pickLang(l.id)} data-testid={`v6-01-lang-${l.id}`} lang={l.htmlLang}>{l.label}</button>)}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 text-[12.5px] text-[var(--ink-2)]">
                <span className={`inline-flex items-center gap-2 rounded-full border whitespace-nowrap px-3 py-1.5 transition-colors ${v.speaker === 'ai' ? 'border-[var(--violet)] text-[var(--violet)]' : 'border-[var(--rule)]'}`}><LiveBars level={v.speaker === 'ai' ? v.level : 0} active={v.speaker === 'ai'} h={14} />{story.agent.name} · AI<span className="-ml-1 max-[420px]:hidden">agent</span></span>
                <span className="h-px flex-1 bg-[var(--rule)]" />
                <span className={`inline-flex items-center gap-2 rounded-full border whitespace-nowrap px-3 py-1.5 transition-colors ${v.speaker === 'buyer' ? 'border-[var(--ink)] text-[var(--ink)]' : 'border-[var(--rule)]'}`}>{first} · buyer<LiveBars level={v.speaker === 'buyer' ? v.level : 0} active={v.speaker === 'buyer'} h={14} /></span>
              </div>

              <blockquote className="mt-5 min-h-[124px] sm:min-h-[128px]" aria-live="polite" data-testid="v6-01-line">
                <p className="v6-mono text-[var(--ink-3)]">{line.speaker === 'ai' ? `${story.agent.name} asks` : `${first} answers`} · {li + 1}/{v.conv.lines.length}</p>
                <p key={`${v.conv.id}-${v.lang}-${li}`} lang={LANGS.find((l) => l.id === v.lang)?.htmlLang} className={`v6-serif v6-rise mt-3 text-[26px] !leading-[1.14] !tracking-[-0.02em] sm:text-[32px] ${line.speaker === 'buyer' ? 'italic' : ''}`}>“{v.lineText(li)}”</p>
              </blockquote>

              <div className="mt-5 flex items-center gap-4">
                <button type="button" onClick={v.toggle} aria-label={v.playing ? 'Pause sample call' : 'Play sample call'} data-testid="v6-01-play" className="relative grid h-14 w-14 flex-none place-items-center rounded-full bg-[var(--violet)] text-white transition-transform duration-200 hover:scale-[1.05] active:scale-95">
                  {v.playing && <span className="absolute inset-0 rounded-full border border-[var(--violet)]" style={{ animation: 'v6-ring 1.6s ease-out infinite' }} />}
                  {v.playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" className="translate-x-[1px]" />}
                </button>
                <div className="relative min-w-0 flex-1">
                  <Wave peaks={v.peaks} progress={v.progress} className="h-11" />
                  <input type="range" min={0} max={v.duration || 1} step={0.05} value={v.time} onChange={(e) => v.seek(Number(e.target.value))} aria-label="Seek sample call" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" data-testid="v6-01-seek" />
                </div>
                <span className="v6-mono w-[74px] flex-none text-right !tracking-normal text-[var(--ink-2)]" data-testid="v6-01-time">{fmtTime(v.time)} / {fmtTime(v.duration)}</span>
              </div>
              <p className="mt-2 text-[12px] text-[var(--ink-3)]">{v.playing ? 'Playing a recorded sample call.' : v.preview ? 'Silent preview. Press play to hear the recording.' : 'Paused.'}</p>

              <div className="v6-scroll-x -mx-5 mt-4 border-t border-[var(--rule)] px-5 pt-3 sm:-mx-7 sm:px-7" role="tablist" aria-label="Sample calls">
                <div className="flex gap-6 whitespace-nowrap text-[13.5px]">
                  {v.conv && [0, 1, 2, 3].map((i) => <button key={i} type="button" role="tab" aria-selected={v.scenario === i} onClick={() => v.pick(i)} data-testid={`v6-01-scenario-${i}`} className={`min-h-[36px] border-b pb-1 transition-colors ${v.scenario === i ? 'border-[var(--ink)] font-medium text-[var(--ink)]' : 'border-transparent text-[var(--ink-3)] hover:text-[var(--ink)]'}`}>{['Lead Qualification', 'Site Visit Booking', 'Database Reactivation', 'Instant Follow-up'][i]}</button>)}
                </div>
              </div>
              <audio {...v.audioProps} data-testid="v6-audio" />
            </div>

            {/* Buyer qualification result: written as the call proceeds */}
            <div className="v6-surface relative mt-4 p-5 lg:mx-7 lg:-mt-9 lg:grid lg:grid-cols-[150px_minmax(0,1fr)] lg:gap-x-5 lg:px-5 lg:py-4" data-testid="v6-01-result">
              <div><p className="v6-mono text-[#667085]">Buyer qualification</p>
              <p className="mt-1 text-[15px] font-semibold tracking-[-0.01em] text-[#171923]">{story.buyer.name}</p>
              <p className="mt-0.5 text-[12px] text-[#667085]">{story.buyer.source} enquiry</p></div>
              <ul className="mt-3 grid gap-x-4 gap-y-2 text-[13px] lg:mt-0 lg:grid-cols-[1.35fr_1fr_1fr_1fr] lg:text-[12.5px]">
                {fields.map((f) => { const on = !!f.v && v.linesShown >= f.after;
                  return <li key={f.k} className="flex items-center justify-between gap-3 lg:flex-col lg:items-start lg:justify-start lg:gap-1"><span className="min-w-0 truncate text-[#667085]" title={f.k}>{f.k}</span>{on ? <span className="v6-pop inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-[#171923]"><Check size={13} className="text-[var(--ok)]" strokeWidth={3} />{f.v}</span> : <span className="whitespace-nowrap text-[#667085]">{f.v ? 'Listening…' : 'Pending'}</span>}</li>; })}
              </ul>
              <div className={`mt-3 flex items-baseline gap-3 border-t border-[#eceaf2] pt-3 text-[12.5px] transition-opacity duration-300 lg:col-span-2 opacity-100`}>
                <span className="text-[#667085]">Result</span>
                <p className="font-medium text-[#171923]">{v.finished ? v.conv.result.value : 'Written when the call ends'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Capabilities: an editorial index, not a row of icon chips */}
        <ol className="grid grid-cols-2 border-t border-[var(--ink)] pb-6 sm:grid-cols-5" aria-label="Capabilities">
          {CAPS.map((c, i) => <li key={c} className={`border-b border-[var(--rule)] py-4 pr-3 sm:border-b-0 ${i === 4 ? 'max-sm:col-span-2' : ''}`}><span className="v6-mono text-[var(--ink-3)]">0{i + 1}</span><p className="mt-1.5 text-[15px] font-medium tracking-[-0.01em]">{c}</p></li>)}
        </ol>
      </div>
      {!embedded && <ConceptStrip id="01" note="Voices are licensed stock voices." />}
    </div>
  );
}
