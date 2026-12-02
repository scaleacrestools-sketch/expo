import { CalendarCheck2, CheckCircle2, MessageCircle, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { hero } from '../data/content';
import { brand } from '../config/brand';
import { story } from '../data/story';
import { useInView } from '../hooks/useInView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { Avatar, StatusBadge } from '../components/product';
import { ConceptFooter, ConceptNav, HeroCtas, Peaks, VoiceOrb } from './shared';
import { LANGS, captured, fmtTime, useVoiceSample } from './useVoiceSample';

/**
 * CONCEPT C — Enterprise Editorial.
 * Off-white page, very large type with one serif-italic accent, hairline rules, and an asymmetric bento:
 * a violet voice tile (working sample call), a white qualification tile and an ink appointment tile.
 */
export function HeroC() {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const v = useVoiceSample(inView, reduce);
  const fields = captured[v.conv.id] ?? [];
  const got = fields.filter((f) => v.linesShown >= f.after).length;
  // Appointment tile: day → slot → confirmed, on its own readable loop.
  const [appt, setAppt] = useState(reduce ? 3 : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setTimeout(() => setAppt((a) => (a + 1) % 4), appt === 3 ? 4200 : 2400);
    return () => window.clearTimeout(id);
  }, [inView, reduce, appt]);
  const line = Math.max(0, Math.min(v.conv.lines.length - 1, v.activeLine >= 0 ? v.activeLine : v.linesShown - 1));
  const days = [['Thu', 13], ['Fri', 14], ['Sat', 15], ['Sun', 16]] as const;

  const featureList = (
            <ol className="border-t border-[#0c0a1d]/15">
              {hero.features.map((f, i) => (
                <li key={f}>
                  <button type="button" onClick={() => v.pick(i)} aria-pressed={v.scenario === i} data-testid={`cx-c-scenario-${i}`}
                    className="group flex w-full items-center gap-4 border-b border-[#0c0a1d]/15 py-3 text-left">
                    <span className={`text-[12px] tabular-nums transition-colors duration-200 ${v.scenario === i ? 'text-[#6a3ff0]' : 'text-[#0c0a1d]/40'}`}>0{i + 1}</span>
                    <span className={`text-[16px] font-medium tracking-[-0.01em] transition-colors duration-200 ${v.scenario === i ? 'text-[#0c0a1d]' : 'text-[#0c0a1d]/55 group-hover:text-[#0c0a1d]'}`}>{f}</span>
                    <span className={`ml-auto text-[12px] transition-opacity duration-200 ${v.scenario === i ? 'text-[#6a3ff0] opacity-100' : 'opacity-0 group-hover:opacity-60'}`}>{v.scenario === i ? 'Selected' : 'Hear sample'}</span>
                  </button>
                </li>
              ))}
            </ol>
  );

  return (
    <div className="cx cx-hero relative min-h-screen overflow-hidden bg-[#f6f5f1] text-[#0c0a1d]" data-testid="concept-c">
      <ConceptNav dark={false} id="c" />
      <div ref={ref} data-paused={!inView} className="relative mx-auto max-w-[1240px] px-5 pb-8 pt-[92px] sm:px-8 lg:pt-[96px]">
        {/* Masthead */}
        <div className="flex items-center justify-between border-b border-[#0c0a1d]/15 pb-3">
          <p className="cx-label text-[#0c0a1d]/70 max-sm:text-[9.5px] max-sm:tracking-[0.1em]">{brand.tagline}</p>
          <p className="cx-label hidden text-[#0c0a1d]/45 sm:block">Voice AI · English · हिन्दी · Hinglish</p>
        </div>
        <h1 className="cx-display mt-5 text-[42px] leading-[0.98] sm:text-[68px] lg:text-[80px]">From property enquiries<br className="hidden lg:block" /> to <span className="cx-serif text-[#6a3ff0]">qualified buyers.</span></h1>

        <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-8 lg:mt-7 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.6fr)] lg:gap-10 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.9fr)]">
          {/* Editorial column */}
          <div className="flex flex-col">
            <p className="max-w-[400px] text-[17px] leading-relaxed text-[#0c0a1d]/75 sm:text-[19px]">{hero.description}</p>
            <HeroCtas dark={false} className="mt-6 flex-wrap" />
            <div className="mt-8 hidden lg:mt-auto lg:block">{featureList}</div>
          </div>

          {/* Bento */}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.92fr)]">
            {/* Voice tile */}
            <div className="relative flex min-h-[320px] flex-col overflow-hidden rounded-[28px] bg-[#6a3ff0] lg:min-h-[290px] p-5 text-white md:row-span-2 sm:p-6" data-testid="cx-c-voice">
              <svg aria-hidden="true" viewBox="0 0 400 400" className="pointer-events-none absolute -right-24 -top-24 h-[360px] w-[360px] opacity-30">{[60, 105, 150, 195].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="#fff" strokeWidth="1" strokeDasharray={r > 120 ? '2 7' : undefined} />)}</svg>
              <div className="relative flex items-center gap-3">
                <VoiceOrb size={44} tone="white" level={v.level} live={v.speaking} />
                <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">{story.agent.name}</p><p className="truncate text-[12.5px] text-white/70">AI voice agent · sample call</p></div>
                <div role="radiogroup" aria-label="Call language" className="flex rounded-lg bg-white/15 p-0.5 text-[12px]">
                  {LANGS.map((l) => <button key={l.id} type="button" role="radio" aria-checked={v.lang === l.id} onClick={() => v.pickLang(l.id)} data-testid={`cx-c-lang-${l.id}`} className={`min-h-[30px] rounded-md px-2 font-medium transition-colors duration-200 ${v.lang === l.id ? 'bg-white text-[#4c2bc0]' : 'text-white/80 hover:text-white'}`}>{l.id === 'en' ? 'EN' : l.id === 'hi' ? 'हि' : 'HIN'}</button>)}
                </div>
              </div>
              <div className="relative mt-auto pt-6">
                <p className="cx-label text-white/60">{v.conv.tab} · {v.conv.lines[line].speaker === 'ai' ? `${story.agent.name} (AI agent)` : `${story.buyer.name.split(' ')[0]} (buyer)`}</p>
                <p key={`${v.conv.id}-${v.lang}-${line}`} className="cx-in cx-display mt-2 min-h-[2.2em] text-[24px] leading-[1.15] sm:text-[30px]" lang={LANGS.find((l) => l.id === v.lang)!.htmlLang} data-testid="cx-c-line">“{v.lineText(line)}”</p>
                <div className="mt-5 flex items-center gap-3">
                  <button type="button" onClick={v.toggle} aria-label={v.playing ? 'Pause sample call' : 'Play sample call with sound'} data-testid="cx-c-play" className="grid h-14 w-14 flex-none place-items-center rounded-full bg-white text-[#6a3ff0] transition-transform duration-200 hover:scale-105">{v.playing ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" className="translate-x-0.5" />}</button>
                  <div className="relative min-w-0 flex-1">
                    <Peaks peaks={v.peaks} progress={v.progress} played="#ffffff" rest="rgba(255,255,255,.32)" className="h-11" bars={56} />
                    <input type="range" min={0} max={v.duration || 1} step={0.05} value={v.time} onChange={(e) => v.seek(+e.target.value)} aria-label="Seek within the sample call" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                  </div>
                </div>
                <p className="mt-2 flex justify-between text-[11.5px] text-white/70"><span aria-live="polite">{v.playing ? 'Playing with sound' : v.preview ? 'Silent preview' : v.finished ? 'Call ended' : 'Paused'}</span><span className="tabular-nums">{fmtTime(v.time)} / {fmtTime(v.duration)}</span></p>
              </div>
              <audio {...v.audioProps} data-testid="cx-c-audio" />
            </div>

            {/* Qualification tile */}
            <div className="rounded-[28px] border border-[#0c0a1d]/10 bg-white p-4" data-testid="cx-c-qualification">
              <div className="flex items-center justify-between"><p className="cx-label text-[#0c0a1d]/55">Qualification</p><span className="text-[12px] font-semibold tabular-nums">{got} / {fields.length}</span></div>
              <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-[#0c0a1d]/10"><div className="h-full origin-left rounded-full bg-[#6a3ff0] transition-transform duration-500" style={{ transform: `scaleX(${fields.length ? got / fields.length : 0})` }} /></div>
              <dl className="mt-3">
                {fields.map((f) => { const on = v.linesShown >= f.after; return (
                  <div key={f.k} className="flex items-center justify-between gap-2 border-b border-[#0c0a1d]/[0.08] py-1.5 text-[13px] last:border-0">
                    <dt className="text-[#0c0a1d]/55">{f.k}</dt>
                    <dd className="flex items-center gap-1.5 font-semibold">{on ? <><span className="cx-in">{f.v}</span><CheckCircle2 size={14} className="cx-tick text-[#16a34a]" /></> : <span className="font-normal text-[#0c0a1d]/35">{f.after > 50 ? 'Not asked yet' : 'Listening…'}</span>}</dd>
                  </div>); })}
              </dl>
            </div>

            {/* Appointment tile */}
            <div className="relative overflow-hidden rounded-[28px] bg-[#0c0a1d] p-4 text-white" data-testid="cx-c-appointment" data-state={appt}>
              <div className="flex items-center justify-between"><p className="cx-label text-white/55">Site visit</p><CalendarCheck2 size={16} className="text-[#cbbdff]" /></div>
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {days.map(([d, n]) => { const on = appt >= 1 && n === story.visit.day; return <span key={n} className={`rounded-xl border py-2 text-center transition-colors duration-300 ${on ? 'border-[#8f6bff] bg-[#6a3ff0]' : 'border-white/12'}`}><span className="block text-[10.5px] text-white/60">{d}</span><span className="block text-[16px] font-semibold tabular-nums">{n}</span></span>; })}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {['10:00 AM', '11:00 AM', '2:30 PM'].map((s) => { const on = appt >= 2 && s === story.visit.time; return <span key={s} className={`rounded-lg border py-1.5 text-center text-[12px] tabular-nums transition-colors duration-300 ${on ? 'border-white bg-white font-semibold text-[#0c0a1d]' : 'border-white/12 text-white/70'}`}>{s}</span>; })}
              </div>
              <p className={`mt-3 flex items-center gap-2 text-[12.5px] transition-opacity duration-500 ${appt >= 3 ? 'opacity-100' : 'opacity-0'}`}><MessageCircle size={14} className="text-[#4ade80]" />Confirmed · WhatsApp sent to {story.buyer.name.split(' ')[0]}</p>
            </div>

            {/* White CRM component: today's pipeline, updated by the call and the booking */}
            <div className="product flex flex-col rounded-[28px] border border-[#0c0a1d]/10 bg-white p-4 md:col-span-2 xl:col-span-1 xl:col-start-3 xl:row-span-2 xl:row-start-1" data-testid="cx-c-pipeline">
              <div className="flex items-center justify-between"><p className="cx-label text-[#0c0a1d]/55">Pipeline · today</p><span className="rounded border border-dashed border-[#d0d5dd] px-1 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#667085]">Demo</span></div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3 xl:flex xl:flex-1 xl:flex-col">
                {[
                  { n: story.buyer.name, d: `${story.requirement.configuration} · ${story.requirement.budgetShort}`, s: v.finished ? v.conv.result.value.split(' · ')[0] : 'AI calling', t: v.finished ? v.conv.result.tone : 'brand', h: 200 },
                  { n: 'Ananya S.', d: '2 BHK · ₹1.2 Cr', s: 'Callback set', t: 'cold', h: 230 },
                  { n: 'Vikram K.', d: 'Plot · ₹85 L', s: 'Warm', t: 'warm', h: 260 },
                ].map((r, i) => (
                  <div key={r.n} className={`rounded-2xl border p-2.5 xl:flex-1 ${i === 0 ? 'border-[#d9cdff] bg-[#f8f5ff]' : 'border-[#0c0a1d]/[0.08]'}`}>
                    <div className="flex items-center gap-2"><Avatar name={r.n} size={24} hue={r.h} /><span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#171923]">{r.n}</span></div>
                    <p className="mt-1.5 text-[12px] text-[#667085]">{r.d}</p>
                    <span key={r.s} className="cx-in mt-1.5 inline-block"><StatusBadge tone={r.t}>{r.s}</StatusBadge></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 lg:hidden">{featureList}</div>
        <p className="mt-3 text-[11.5px] text-[#0c0a1d]/45">Simulated conversation voiced with licensed text-to-speech voices; all names and figures are demonstration data.</p>
      </div>
      <ConceptFooter dark={false} id="c" />
    </div>
  );
}
