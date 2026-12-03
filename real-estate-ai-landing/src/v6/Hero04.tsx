import { ArrowRight, CalendarCheck, Check, CheckCheck, FileText, Pause, Phone, Play, UserRound } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { story } from '../data/story';
import { useInView } from '../hooks/useInView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useVoiceSample } from '../concepts/useVoiceSample';
import { CAPS, CTA, DESC, HEAD, ConceptStrip, LiveBars, V6Nav, useHeroActions } from './kit';

const STEPS = [
  { k: 'Enquiry', line: 'A buyer fills in a lead form.', rec: ['Source', story.buyer.source] },
  { k: 'AI call', line: `${story.agent.name} calls and holds the conversation.`, rec: ['Call', 'Connected'] },
  { k: 'Qualification', line: 'Answers become structured fields and a score.', rec: ['Requirement', `${story.requirement.configuration} · ${story.requirement.budgetShort}`] },
  { k: 'WhatsApp', line: 'The brochure follows on WhatsApp.', rec: ['Brochure', 'Sent on WhatsApp'] },
  { k: 'Site visit', line: 'A visit is booked from the sales calendar.', rec: ['Site visit', story.visit.short] },
  { k: 'CRM update', line: 'The record is updated and a person takes over.', rec: ['Owner', story.executive.name] },
] as const;
const HOLD = 3600;

/**
 * CONCEPT 04 — Interactive Product Story.
 * One enquiry is followed through six scenes on a single stage. Each scene is a large, readable product component;
 * a persistent CRM record on the right gains one line per scene, joined to the scene by a drawn thread.
 * Scenes change like frames of a film strip (in from the right, out to the left), not as scattered floating cards.
 */
export function Hero04({ embedded = false }: { embedded?: boolean }) {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const [step, setStep] = useState(reduce ? 5 : 0);
  const [held, setHeld] = useState(false);
  const v = useVoiceSample(inView && step === 1, reduce);
  const { demo, video } = useHeroActions();
  const resume = useRef(0);
  useEffect(() => { if (reduce) setStep(5); }, [reduce]);
  useEffect(() => {
    if (reduce || !inView || held || v.playing) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % STEPS.length), HOLD);
    return () => window.clearTimeout(id);
  }, [step, inView, held, reduce, v.playing]);
  const go = (i: number) => { setStep(i); setHeld(true); window.clearTimeout(resume.current); resume.current = window.setTimeout(() => setHeld(false), 9000); };
  useEffect(() => () => window.clearTimeout(resume.current), []);
  const hear = () => { go(1); if (!v.playing) window.setTimeout(v.toggle, 80); };
  const first = story.buyer.name.split(' ')[0];

  const Row = ({ a, b }: { a: string; b: ReactNode }) => <div className="flex items-center justify-between gap-4 border-b border-[#f0eef5] py-2.5 text-[13.5px] last:border-0"><span className="text-[#667085]">{a}</span><span className="font-medium text-[#171923]">{b}</span></div>;
  const scenes: ReactNode[] = [
    <div key="0"><p className="v6-mono text-[#667085]">New enquiry · lead form</p><p className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-[#171923]">{story.buyer.name}</p><div className="mt-2"><Row a="Phone" b={story.buyer.phone} /><Row a="Project" b={story.project.name} /><Row a="Interested in" b={story.requirement.configuration} /><Row a="Received" b="Just now" /></div></div>,
    <div key="1"><div className="flex items-center gap-3"><button type="button" onClick={v.toggle} data-testid="v6-04-play" aria-label={v.playing ? 'Pause sample call' : 'Play sample call'} className="grid h-11 w-11 flex-none place-items-center rounded-full bg-[var(--violet)] text-white transition-transform hover:scale-105 active:scale-95">{v.playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="translate-x-[1px]" />}</button><div className="min-w-0 flex-1"><p className="text-[15px] font-semibold text-[#171923]">{story.agent.name} · AI agent</p><p className="text-[12.5px] text-[#667085]">On a call with {story.buyer.name}</p></div><span className="text-[var(--violet)]"><LiveBars n={7} h={26} level={v.level} active={v.speaking} /></span></div>
      <div className="mt-4 space-y-2" data-testid="v6-04-lines">{v.conv.lines.slice(0, 4).map((l, i) => <p key={i} className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-[13.5px] leading-snug transition-opacity duration-300 ${l.speaker === 'ai' ? 'bg-[#f1eeff] text-[#2a1f6b]' : 'ml-auto bg-[#f4f4f6] text-[#171923]'} ${i < Math.max(1, v.linesShown) ? 'opacity-100' : 'opacity-25'}`}>{v.lineText(i)}</p>)}</div></div>,
    <div key="2"><div className="flex items-end justify-between"><div><p className="v6-mono text-[#667085]">Buyer qualification</p><p className="mt-1 text-[15px] font-semibold text-[#171923]">{story.buyer.name}</p></div><p className="text-[44px] font-semibold leading-none tracking-[-0.04em] text-[#171923]">{story.score}<span className="ml-1 text-[13px] font-medium tracking-normal text-[#667085]">/ 100</span></p></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#eeecf4]"><div className="h-full rounded-full bg-[var(--violet)]" style={{ width: `${story.score}%`, animation: 'v6-type 1.1s cubic-bezier(.22,1,.36,1) both' }} /></div>
      <div className="mt-3">{[['Configuration', story.requirement.configuration], ['Budget', story.requirement.budget], ['Purpose', story.requirement.purpose], ['Timeline', story.requirement.timeline]].map(([a, b], i) => <div key={a} className="v6-rise" style={{ animationDelay: `${0.15 + i * 0.16}s` }}><Row a={a} b={<span className="inline-flex items-center gap-1.5"><Check size={13} strokeWidth={3} className="text-[var(--ok)]" />{b}</span>} /></div>)}</div></div>,
    <div key="3"><div className="flex items-center gap-2.5 border-b border-[#f0eef5] pb-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#e7f6ec] text-[var(--wa)]"><UserRound size={16} /></span><div><p className="text-[14px] font-semibold text-[#171923]">{story.buyer.name}</p><p className="text-[11.5px] text-[#667085]">WhatsApp · template message</p></div></div>
      <div className="mt-3 space-y-2"><div className="v6-rise ml-auto max-w-[86%] rounded-2xl rounded-tr-md bg-[#e7f8ee] px-3.5 py-2 text-[13.5px] leading-snug text-[#12372a]">Hi {first}, thank you for speaking with us. Here is the brochure for {story.project.name}.</div>
        <div className="v6-rise ml-auto flex max-w-[86%] items-center gap-3 rounded-2xl rounded-tr-md bg-[#e7f8ee] p-2.5" style={{ animationDelay: '.5s' }}><span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-white text-[#dc2626]"><FileText size={19} /></span><div className="min-w-0"><p className="truncate text-[13px] font-medium text-[#12372a]">Skyline-Residences-Brochure.pdf</p><p className="text-[11px] text-[#3f6b58]">PDF · demonstration file</p></div></div>
        <p className="v6-rise flex items-center justify-end gap-1 text-[11.5px] text-[#667085]" style={{ animationDelay: '.9s' }}><CheckCheck size={14} className="text-[#3b82f6]" />Delivered</p></div></div>,
    <div key="4"><div className="flex items-center justify-between"><p className="v6-mono text-[#667085]">Site visit · {story.project.name}</p><span className="v6-chip v6-pop bg-[#e7f6ec] text-[var(--ok)]" style={{ animationDelay: '1.3s' }}><CalendarCheck size={12} />Booked</span></div>
      <div className="mt-3 grid grid-cols-5 gap-2">{[['Wed', 12], ['Thu', 13], ['Fri', 14], ['Sat', 15], ['Sun', 16]].map(([d, n]) => <div key={n} className={`rounded-xl border py-2.5 text-center ${n === 15 ? 'border-[var(--violet)] bg-[var(--violet)] text-white' : 'border-[#eceaf2] text-[#475467]'}`} style={n === 15 ? { animation: 'v6-pop .45s .35s both' } : undefined}><p className="text-[11px] opacity-75">{d}</p><p className="text-[17px] font-semibold">{n}</p></div>)}</div>
      <div className="mt-2 grid grid-cols-3 gap-2">{['10:00 AM', '11:00 AM', '4:30 PM'].map((s) => <span key={s} className={`rounded-xl border py-2 text-center text-[13px] font-medium ${s === '11:00 AM' ? 'border-[#171923] bg-[#171923] text-white' : 'border-[#eceaf2] text-[#475467]'}`} style={s === '11:00 AM' ? { animation: 'v6-pop .45s .8s both' } : undefined}>{s}</span>)}</div>
      <p className="mt-3 text-[12.5px] text-[#667085]">Confirmation and a reminder are sent to {first}.</p></div>,
    <div key="5"><p className="v6-mono text-[#667085]">Pipeline</p><div className="mt-2.5 grid grid-cols-3 gap-2 text-[11.5px]">{['New', 'Qualified', 'Visit scheduled'].map((c, i) => <div key={c} className="min-h-[136px] rounded-xl bg-[#f6f5fa] p-2"><p className="font-medium text-[#667085]">{c}</p>{i === 2 && <div className="v6-slide-l mt-2 rounded-lg border border-[#e7e5ee] bg-white p-2.5 shadow-sm" style={{ animationDelay: '.3s' }}><p className="text-[13px] font-semibold text-[#171923]">{story.buyer.short}</p><p className="mt-0.5 text-[#667085]">{story.requirement.configuration} · {story.requirement.budgetShort}</p><p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#f1eeff] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--violet)]">Score {story.score}</p></div>}{i < 2 && <div className="mt-2 h-10 rounded-lg border border-dashed border-[#dcd9e6]" />}</div>)}</div>
      <div className="v6-rise mt-3 flex items-center gap-2.5 rounded-xl bg-[#f6f5fa] p-2.5" style={{ animationDelay: '.8s' }}><span className="grid h-8 w-8 place-items-center rounded-full bg-[#171923] text-[11px] font-semibold text-white">KR</span><p className="text-[13px] text-[#475467]"><b className="font-semibold text-[#171923]">{story.executive.name}</b> has been assigned and notified.</p></div></div>,
  ];

  return (
    <div className="v6 v6-hero relative overflow-hidden bg-[#f4f2f9]" data-testid="v6-04" style={{ ['--btn-r' as string]: '14px' }}>
      {!embedded && <V6Nav tone="paper" />}
      <div ref={ref} data-paused={!inView} className="mx-auto grid max-w-[1320px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-10 pt-8 sm:px-8 lg:grid-cols-[minmax(0,.78fr)_minmax(0,1.22fr)] lg:items-center lg:gap-12 lg:pb-12 lg:pt-10 min-[1800px]:pb-20 min-[1800px]:pt-16">
        <div className="min-w-0">
          <p className="v6-mono text-[var(--ink-2)]">One enquiry, followed from start to finish</p>
          <h1 className="v6-sans v6-balance mt-5 text-[40px] sm:text-[54px] lg:text-[52px] xl:text-[62px]">{HEAD.a} {HEAD.b}</h1>
          <p className="v6-pretty mt-5 max-w-[430px] text-[17px] leading-[1.55] text-[var(--ink-2)]">{DESC}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" style={{ ['--btn-bg' as string]: 'var(--violet)', ['--btn-bg-h' as string]: 'var(--violet-d)' }}>
            <button type="button" onClick={demo} className="v6-btn v6-btn-solid" data-testid="v6-demo">{CTA.demo}<ArrowRight size={16} /></button>
            <button type="button" onClick={video} className="v6-btn v6-btn-line bg-white" data-testid="v6-video">{CTA.video}</button>
          </div>
          <button type="button" onClick={hear} className="v6-btn v6-btn-text mt-2" data-testid="v6-sample"><Phone size={15} />{CTA.sample}</button>
          <p className="mt-6 max-w-[440px] border-t border-[var(--rule)] pt-4 text-[13.5px] leading-relaxed text-[var(--ink-2)]" aria-label="Capabilities">{CAPS.map((c, i) => <span key={c}>{c}{i < 4 && <span className="mx-2 text-[var(--ink-3)]">/</span>}</span>)}</p>
        </div>

        {/* The stage */}
        <div className="relative min-w-0 rounded-[28px] bg-[#120f26] p-4 text-white sm:p-6 lg:p-7" data-testid="v6-04-stage" data-step={step} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[28px] opacity-60 [background-image:radial-gradient(rgba(255,255,255,.09)_1px,transparent_1px)] [background-size:22px_22px]" />
          {/* Rail */}
          <div className="relative" role="tablist" aria-label="Lead journey">
            <div className="absolute left-[8.33%] right-[8.33%] top-[13px] h-px bg-white/15"><div className="h-px bg-[var(--lilac)] transition-[width] duration-700 ease-out" style={{ width: `${(step / 5) * 100}%` }} /></div>
            <div className="relative grid grid-cols-6">
              {STEPS.map((s, i) => <button key={s.k} type="button" role="tab" aria-selected={step === i} onClick={() => go(i)} data-testid={`v6-04-step-${i}`} className="group flex min-h-[44px] flex-col items-center gap-2 text-center">
                <span className={`grid h-[27px] w-[27px] place-items-center rounded-full border text-[11px] font-semibold transition-colors duration-300 ${i < step ? 'border-[var(--lilac)] bg-[var(--lilac)] text-[#120f26]' : i === step ? 'border-white bg-white text-[#120f26]' : 'border-white/25 bg-[#120f26] text-white/60'}`}>{i < step ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
                <span className={`whitespace-nowrap text-[11.5px] leading-tight transition-colors sm:text-[12.5px] ${i === step ? 'text-white' : 'text-white/50 group-hover:text-white/80 max-sm:invisible'}`}>{s.k}</span>
              </button>)}
            </div>
          </div>
          <p className="relative mt-5 text-[15px] text-white/80 sm:text-[17px]" aria-live="polite" data-testid="v6-04-caption"><span className="v6-mono mr-3 text-[var(--lilac)]">Scene {step + 1} of 6</span>{STEPS[step].line}</p>

          <div className="relative mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,.85fr)] md:gap-0">
            <div key={step} className="v6-surface v6-slide-l relative z-10 min-h-[300px] p-5 lg:min-h-[336px] lg:p-6 min-[1800px]:min-h-[372px]" data-testid="v6-04-scene">{scenes[step]}</div>
            {/* Thread from the scene to the record */}
            <div className="relative md:pl-10">
              <svg aria-hidden="true" className="absolute left-0 top-0 hidden h-full w-10 md:block" viewBox="0 0 40 100" preserveAspectRatio="none"><path d="M0 50 C 20 50, 20 50, 40 50" fill="none" stroke="var(--lilac)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" className="v6-flow" /></svg>
              <div className="h-full rounded-[18px] border border-white/12 bg-white/[0.05] p-4" data-testid="v6-04-record">
                <p className="v6-mono text-white/50">CRM record</p>
                <p className="mt-1 text-[15px] font-semibold">{story.buyer.name}</p>
                <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12.5px] md:grid-cols-1">
                  {STEPS.map((s, i) => <li key={s.k} className={`transition-opacity duration-500 ${i <= step ? 'opacity-100' : 'opacity-25'}`}><span className="block text-white/45">{s.rec[0]}</span><span className={`font-medium ${i === step ? 'text-[var(--lilac)]' : 'text-white'}`}>{i <= step ? s.rec[1] : '—'}</span></li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <audio {...v.audioProps} data-testid="v6-audio" />
      {!embedded && <ConceptStrip id="04" />}
    </div>
  );
}
