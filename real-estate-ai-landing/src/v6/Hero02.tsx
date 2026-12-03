import { ArrowRight, Pause, Play } from 'lucide-react';
import { story } from '../data/story';
import { useInView } from '../hooks/useInView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { LANGS, fmtTime, useVoiceSample } from '../concepts/useVoiceSample';
import { CAPS, CTA, DESC, HEAD, ConceptStrip, V6Nav, useHeroActions } from './kit';
import { VoiceSphere } from './VoiceSphere';

const TABS = ['Lead Qualification', 'Site Visit Booking', 'Database Reactivation', 'Instant Follow-up'];

/**
 * CONCEPT 02 — Immersive Voice Experience.
 * A dark stage and one object: a living voice sphere that is also the play button. No dashboard, no cards.
 * The call appears as subtitles under the sphere, the way a film captions a voice.
 */
export function Hero02({ embedded = false }: { embedded?: boolean }) {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const v = useVoiceSample(inView, reduce);
  const { demo, video } = useHeroActions();
  const li = v.activeLine >= 0 ? v.activeLine : v.finished || reduce ? v.conv.lines.length - 1 : 0;
  const line = v.conv.lines[li]; const first = story.buyer.name.split(' ')[0];

  const stage = (
    <div className="relative mx-auto aspect-square w-full max-w-[380px] lg:max-w-[500px]" data-testid="v6-02-stage">
      <div aria-hidden="true" className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(110,80,255,.20),rgba(110,80,255,.05)_62%,transparent)]" />
      <VoiceSphere level={v.level} speaker={v.speaker} active={inView} reduced={reduce} className="absolute inset-0 h-full w-full" />
      <button type="button" onClick={v.toggle} data-testid="v6-02-play" aria-label={v.playing ? 'Pause sample call' : 'Hear a sample call'}
        className="absolute left-1/2 top-1/2 grid h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#0b0a14] shadow-[0_0_0_10px_rgba(255,255,255,.08)] transition-transform duration-300 hover:scale-105 active:scale-95">
        {v.playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="translate-x-[2px]" />}
      </button>
    </div>
  );
  const caption = (
    <div className="mx-auto max-w-[620px] text-center" aria-live="polite" data-testid="v6-02-line">
      <p className="v6-mono flex items-center justify-center gap-2 text-white/55"><span className="h-1.5 w-1.5 rounded-full" style={{ background: line.speaker === 'ai' ? '#9f85ff' : '#ffd0a0' }} />{line.speaker === 'ai' ? `${story.agent.name} · AI agent` : `${first} · buyer`}<span className="text-white/30">{fmtTime(v.time)} / {fmtTime(v.duration)}</span></p>
      <p key={`${v.conv.id}-${v.lang}-${li}`} lang={LANGS.find((l) => l.id === v.lang)?.htmlLang} className="v6-balance mt-2.5 min-h-[58px] text-[19px] leading-[1.35] tracking-[-0.015em] text-white sm:text-[22px]" style={{ animation: 'v6-word .5s cubic-bezier(.22,1,.36,1) both' }}>{v.lineText(li)}</p>
      <div className="mx-auto mt-3 h-px w-full max-w-[360px] bg-white/10"><div className="h-px bg-white" style={{ width: `${v.progress * 100}%`, transition: 'width .15s linear' }} /></div>
      <div className="v6-scroll-x mt-4"><div className="mx-auto flex w-max gap-1.5 whitespace-nowrap" role="tablist" aria-label="Sample calls">
        {TABS.map((t, i) => <button key={t} type="button" role="tab" aria-selected={v.scenario === i} onClick={() => v.pick(i)} data-testid={`v6-02-scenario-${i}`} className={`min-h-[34px] rounded-full border px-2.5 text-[12px] transition-colors ${v.scenario === i ? 'border-white bg-white text-[#0b0a14]' : 'border-white/15 text-white/65 hover:border-white/40 hover:text-white'}`}>{t}</button>)}
      </div></div>
      <div className="mt-3 flex items-center justify-center gap-4 text-[12.5px] text-white/50" role="radiogroup" aria-label="Call language">
        {LANGS.map((l) => <button key={l.id} type="button" role="radio" aria-checked={v.lang === l.id} onClick={() => v.pickLang(l.id)} data-testid={`v6-02-lang-${l.id}`} lang={l.htmlLang} className={`min-h-[32px] transition-colors ${v.lang === l.id ? 'text-white underline underline-offset-[6px]' : 'hover:text-white'}`}>{l.label}</button>)}
      </div>
    </div>
  );

  return (
    <div className="v6 v6-hero relative overflow-hidden bg-[#07060d] text-white" data-testid="v6-02" style={{ ['--violet' as string]: '#9f85ff' }}>
      {/* Lighting: one soft key light from the upper right and a floor line. No glow blobs. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_78%_20%,rgba(88,62,200,.22),transparent_55%)]" />
        <div className="absolute inset-x-0 bottom-[92px] hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent lg:block" />
      </div>
      {!embedded && <V6Nav tone="dark" />}
      <div ref={ref} data-paused={!inView} className="relative mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 pb-8 pt-8 lg:min-h-[600px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-4 lg:pb-6 lg:pt-4">
          <div className="min-w-0 lg:self-end lg:pb-10">
            <p className="v6-mono text-white/55">Voice AI for real estate sales</p>
            <h1 className="v6-sans v6-balance mt-5 text-[44px] sm:text-[66px] lg:text-[72px] xl:text-[84px]">{HEAD.a} <span className="text-[#b9a6ff]">{HEAD.b}</span></h1>
            <p className="v6-pretty mt-6 max-w-[440px] text-[17px] leading-[1.55] text-white/65 sm:text-[18.5px]">{DESC}</p>
            <div className="mt-8 hidden flex-wrap items-center gap-3 lg:flex" style={{ ['--btn-bg' as string]: '#fff', ['--btn-fg' as string]: '#0b0a14', ['--btn-bg-h' as string]: '#c9bcff', ['--btn-line' as string]: 'rgba(255,255,255,.22)' }}>
              <button type="button" onClick={demo} className="v6-btn v6-btn-solid" data-testid="v6-demo">{CTA.demo}<ArrowRight size={16} /></button>
              <button type="button" onClick={video} className="v6-btn v6-btn-line" data-testid="v6-video">{CTA.video}</button>
              <button type="button" onClick={v.toggle} className="v6-btn v6-btn-text text-white/85" data-testid="v6-sample">{CTA.sample}</button>
            </div>
          </div>
          <div className="min-w-0">
            <div className="lg:-my-6">{stage}</div>
            <div className="relative lg:-mt-2">{caption}</div>
          </div>
          {/* Mobile actions sit after the sphere so the voice is met first */}
          <div className="flex flex-col gap-3 lg:hidden" style={{ ['--btn-bg' as string]: '#fff', ['--btn-fg' as string]: '#0b0a14', ['--btn-bg-h' as string]: '#c9bcff', ['--btn-line' as string]: 'rgba(255,255,255,.22)' }}>
            <button type="button" onClick={demo} className="v6-btn v6-btn-solid" data-testid="v6-demo-m">{CTA.demo}<ArrowRight size={16} /></button>
            <button type="button" onClick={video} className="v6-btn v6-btn-line" data-testid="v6-video-m">{CTA.video}</button>
            <button type="button" onClick={v.toggle} className="v6-btn v6-btn-text text-white/85" data-testid="v6-sample-m">{CTA.sample}</button>
          </div>
        </div>
        <ul className="grid grid-cols-1 border-t border-white/10 text-[14px] text-white/75 sm:grid-cols-5 sm:border-t-0" aria-label="Capabilities">
          {CAPS.map((c, i) => <li key={c} className="flex items-center gap-3 border-b border-white/10 py-3.5 sm:border-b-0 sm:py-5"><span className="v6-mono text-white/35">0{i + 1}</span>{c}</li>)}
        </ul>
      </div>
      <audio {...v.audioProps} data-testid="v6-audio" />
      {!embedded && <ConceptStrip id="02" dark />}
    </div>
  );
}
