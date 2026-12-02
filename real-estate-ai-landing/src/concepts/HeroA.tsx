import { CheckCircle2, Languages, Pause, Play, Sparkles } from 'lucide-react';
import { hero } from '../data/content';
import { brand } from '../config/brand';
import { story } from '../data/story';
import { useInView } from '../hooks/useInView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { Avatar, StatusBadge } from '../components/product';
import { ConceptFooter, ConceptNav, HeroCtas, Peaks, VoiceOrb, VoiceRibbon } from './shared';
import { LANGS, captured, fmtTime, useVoiceSample } from './useVoiceSample';

/**
 * CONCEPT A — Voice-First Experience.
 * Asymmetric split: approved copy on the left, a working white calling interface on the right.
 * The four supporting features on the left are also the sample-call selector, so the hero itself is the product demo.
 */
export function HeroA() {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const v = useVoiceSample(inView, reduce);
  const fields = captured[v.conv.id] ?? [];
  const got = fields.filter((f) => v.linesShown >= f.after).length;
  const first = story.buyer.name.split(' ')[0];

  return (
    <div className="cx cx-hero relative min-h-screen overflow-hidden bg-[linear-gradient(160deg,#1b1147_0%,#120a33_42%,#0a0620_100%)] text-white" data-testid="concept-a">
      <ConceptNav dark id="a" />
      {/* Background: fine grid + the voice ribbon crossing behind the call interface. No glow blobs. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 opacity-[0.5] [background-image:linear-gradient(to_right,rgba(255,255,255,.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.045)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_80%_70%_at_70%_40%,#000_10%,transparent_75%)]" />
        <div className="absolute right-[-10%] top-[4%] h-[760px] w-[760px] rounded-full bg-[radial-gradient(closest-side,rgba(128,87,255,.26),transparent)]" />
        <VoiceRibbon className="absolute left-[30%] top-[38%] h-[340px] w-[80%]" lines={9} amp={60} opacity={0.55} />
      </div>

      <div ref={ref} data-paused={!inView} className="relative mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-12 pt-[92px] sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:items-start lg:gap-14 lg:pb-16 lg:pt-[124px]">
        {/* Left: approved content */}
        <div className="lg:pr-2 lg:pt-10">
          <p className="cx-label flex items-center gap-2 text-[#cbbdff] max-sm:text-[9.5px] max-sm:tracking-[0.1em]"><span className="h-px w-5 flex-none bg-[#8f6bff]" />{brand.tagline}</p>
          <h1 className="cx-display mt-4 text-[38px] sm:text-[56px] lg:text-[66px] xl:text-[70px]">From property enquiries to <span className="bg-gradient-to-r from-[#cbbdff] to-[#9f85ff] bg-clip-text text-transparent">qualified buyers.</span></h1>
          <p className="mt-5 max-w-[470px] text-[16.5px] leading-relaxed text-white/70 sm:text-[18px]">{hero.description}</p>
          <HeroCtas dark className="mt-7" />

          {/* Supporting features double as the sample-call selector (inside the player on phones) */}
          <div className="mt-9 hidden lg:block">
            <p className="cx-label text-white/45">Hear Aria handle</p>
            <div role="tablist" aria-label="Sample calls" className="mt-3 grid grid-cols-2 gap-2 sm:max-w-[470px]">
              {hero.features.map((f, i) => (
                <button key={f} type="button" role="tab" aria-selected={v.scenario === i} onClick={() => v.pick(i)} data-testid={`cx-a-scenario-${i}`}
                  className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3 text-left text-[13.5px] font-medium transition-[background-color,border-color,color] duration-200 ${v.scenario === i ? 'border-[#8f6bff] bg-[#6a3ff0]/20 text-white' : 'border-white/10 text-white/65 hover:border-white/25 hover:text-white'}`}>
                  <span className={`grid h-5 w-5 flex-none place-items-center rounded-full text-[10px] tabular-nums ${v.scenario === i ? 'bg-[#8f6bff] text-white' : 'bg-white/10 text-white/60'}`}>{i + 1}</span>{f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: the calling interface */}
        <div className="relative">
          {/* Voice rings behind the interface: they swell with the live audio level */}
          <div aria-hidden="true" className="pointer-events-none absolute right-[-120px] top-[-120px] hidden h-[420px] w-[420px] lg:block">
            {[1, 0.72, 0.46].map((k, i) => <span key={i} className="absolute rounded-full border border-[#8f6bff]" style={{ inset: `${(1 - k) * 50}%`, opacity: 0.16 + i * 0.1 + v.level * 0.35, transform: `scale(${1 + v.level * 0.05 * (i + 1)})`, transition: 'transform .14s linear, opacity .14s linear' }} />)}
          </div>
          <div className="cx-card product relative p-4 sm:p-6" data-testid="cx-a-player">
            <div role="tablist" aria-label="Sample calls" className="mb-4 grid grid-cols-2 gap-1.5 lg:hidden">
              {hero.features.map((f, i) => (
                <button key={f} type="button" role="tab" aria-selected={v.scenario === i} onClick={() => v.pick(i)} data-testid={`cx-a-scenario-m-${i}`}
                  className={`min-h-[40px] rounded-lg border px-2 text-[12.5px] font-medium leading-tight transition-colors duration-200 ${v.scenario === i ? 'border-[#6a3ff0] bg-[#f3efff] text-[#4c2bc0]' : 'border-[#e5e7eb] text-[#475467]'}`}>{f}</button>
              ))}
            </div>
            {/* Header */}
            <div className="flex flex-wrap items-center gap-3">
              <VoiceOrb size={44} level={v.level} live={v.speaking && v.speaker === 'ai'} />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-[#171923]">{story.agent.name} · AI voice agent</p>
                <p className="truncate text-[12.5px] text-[#667085]">{v.conv.tab} · {story.project.name}</p>
              </div>
              <span className="rounded-md border border-dashed border-[#d0d5dd] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#667085]">Sample call</span>
            </div>

            {/* Transport */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#e5e7eb] bg-[#f7f8fc] p-3">
              <button type="button" onClick={v.toggle} aria-label={v.playing ? 'Pause sample call' : 'Play sample call with sound'} data-testid="cx-a-play"
                className="grid h-12 w-12 flex-none place-items-center rounded-full bg-[#6a3ff0] text-white shadow-[0_8px_18px_-8px_rgba(106,63,240,.9)] transition-transform duration-200 hover:scale-105">
                {v.playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" className="translate-x-0.5" />}
              </button>
              <div className="relative min-w-0 flex-1">
                <Peaks peaks={v.peaks} progress={v.progress} className="h-10" bars={72} />
                <input type="range" min={0} max={v.duration || 1} step={0.05} value={v.time} onChange={(e) => v.seek(+e.target.value)} aria-label="Seek within the sample call" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" data-testid="cx-a-seek" />
              </div>
              <span className="w-[74px] flex-none text-right text-[12px] tabular-nums text-[#667085] max-sm:hidden">{fmtTime(v.time)} / {fmtTime(v.duration)}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11.5px] text-[#667085]" aria-live="polite">{v.playing ? 'Playing with sound' : v.preview ? 'Silent preview · press play to hear the call' : v.finished ? 'Call ended' : 'Paused'}</p>
              <div role="radiogroup" aria-label="Call language" className="cx-seg">
                <span className="grid w-7 place-items-center text-[#667085]" aria-hidden="true"><Languages size={13} /></span>
                {LANGS.map((l) => <button key={l.id} type="button" role="radio" aria-checked={v.lang === l.id} onClick={() => v.pickLang(l.id)} data-testid={`cx-a-lang-${l.id}`}>{l.label}</button>)}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              {/* Live transcript */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="cx-label text-[#667085]">Live transcript</p>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium">
                    <span className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 transition-colors duration-200 ${v.speaker === 'ai' ? 'bg-[#f3efff] text-[#5b34d6]' : 'text-[#98a2b3]'}`}><span className={`h-1.5 w-1.5 rounded-full ${v.speaker === 'ai' ? 'bg-[#6a3ff0]' : 'bg-[#d0d5dd]'}`} />{story.agent.name}</span>
                    <span className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 transition-colors duration-200 ${v.speaker === 'buyer' ? 'bg-[#e0f2fe] text-[#0369a1]' : 'text-[#98a2b3]'}`}><span className={`h-1.5 w-1.5 rounded-full ${v.speaker === 'buyer' ? 'bg-[#0284c7]' : 'bg-[#d0d5dd]'}`} />{first}</span>
                  </div>
                </div>
                <ol className="mt-2.5 min-h-[136px] space-y-2 md:min-h-[268px]" lang={LANGS.find((l) => l.id === v.lang)!.htmlLang} data-testid="cx-a-transcript">
                  {v.conv.lines.slice(0, Math.max(1, v.linesShown)).map((l, i) => {
                    const on = i === v.activeLine;
                    return (
                      <li key={`${v.conv.id}-${v.lang}-${i}`} aria-current={on ? 'true' : undefined} className={`cx-in flex gap-2.5 rounded-xl border p-2.5 transition-[border-color,box-shadow] duration-300 ${i < Math.max(1, v.linesShown) - 2 ? 'max-md:hidden' : ''} ${on ? 'border-[#6a3ff0] shadow-[0_0_0_3px_#f3efff]' : 'border-[#e5e7eb]'} ${v.linesShown === 0 ? 'opacity-40' : ''}`}>
                        {l.speaker === 'ai' ? <VoiceOrb size={24} level={on ? v.level : 0} live={on} /> : <Avatar name={story.buyer.name} size={24} hue={195} />}
                        <div className="min-w-0"><p className="text-[10.5px] font-medium text-[#667085]">{l.speaker === 'ai' ? `${story.agent.name} · AI agent` : `${first} · Buyer`}</p><p className="text-[14px] leading-snug text-[#171923]">{v.lineText(i)}</p></div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Qualification progress + outcome */}
              <div className="flex flex-col gap-3">
                <div className="rounded-2xl border border-[#e5e7eb] p-3">
                  <div className="flex items-center justify-between"><p className="cx-label text-[#667085]">Captured in CRM</p><span className="text-[11.5px] font-semibold tabular-nums text-[#171923]">{got}/{fields.length}</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eaecf0]"><div className="h-full origin-left rounded-full bg-[#6a3ff0] transition-transform duration-500" style={{ transform: `scaleX(${fields.length ? got / fields.length : 0})` }} /></div>
                  <dl className="mt-3 space-y-2" data-testid="cx-a-fields">
                    {fields.map((f) => { const on = v.linesShown >= f.after; return (
                      <div key={f.k} className="flex items-center justify-between gap-2 text-[12.5px]">
                        <dt className="text-[#667085]">{f.k}</dt>
                        <dd className="flex items-center gap-1.5 font-semibold text-[#171923]">{on ? <><span className="cx-in">{f.v}</span><CheckCircle2 size={13} className="cx-tick text-[#16a34a]" /></> : <span className="font-normal text-[#98a2b3]">{f.after > 50 ? 'Not asked yet' : 'Listening…'}</span>}</dd>
                      </div>); })}
                  </dl>
                </div>
                <div className={`min-h-[112px] rounded-2xl border p-3 transition-colors duration-500 ${v.finished ? 'border-[#86efac] bg-[#f0fdf4]' : 'border-[#e5e7eb] bg-[#f7f8fc]'}`} data-testid="cx-a-outcome">
                  <p className="cx-label flex items-center gap-1.5 text-[#667085]"><Sparkles size={12} />Call outcome</p>
                  {v.finished ? <div className="cx-in"><p className="mt-1.5 text-[13px] font-medium leading-snug text-[#171923]">{v.conv.outcome}</p><div className="mt-2"><StatusBadge tone={v.conv.result.tone}>{v.conv.result.value}</StatusBadge></div></div>
                    : <p className="mt-1.5 text-[12.5px] text-[#98a2b3]">Written when the call ends</p>}
                </div>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#98a2b3]">Simulated conversation voiced with licensed text-to-speech voices. Not a real customer call.</p>
            <audio {...v.audioProps} data-testid="cx-a-audio" />
          </div>
        </div>
      </div>
      <ConceptFooter dark id="a" />
    </div>
  );
}
