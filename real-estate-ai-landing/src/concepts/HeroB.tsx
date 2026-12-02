import { CalendarCheck2, Check, CheckCheck, FileText, MessageCircle, PhoneCall, RefreshCw, Target, UserCheck, UserPlus, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { hero } from '../data/content';
import { brand } from '../config/brand';
import { story } from '../data/story';
import { useInView } from '../hooks/useInView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { Avatar } from '../components/product';
import { ConceptFooter, ConceptNav, HeroCtas, VoiceOrb } from './shared';

type Step = { key: string; title: string; icon: LucideIcon; tint: string; caption: string };
const steps: Step[] = [
  { key: 'enquiry', title: 'New Enquiry', icon: UserPlus, tint: '#0284c7', caption: `${story.buyer.name} enquires about ${story.project.name} through ${story.buyer.source}.` },
  { key: 'agent', title: 'AI Calling', icon: PhoneCall, tint: '#6a3ff0', caption: `${story.agent.name} calls back within permitted hours and holds a natural conversation.` },
  { key: 'qualify', title: 'Buyer Qualification', icon: Target, tint: '#16a34a', caption: 'Answers become structured CRM fields and a lead score.' },
  { key: 'whatsapp', title: 'WhatsApp Follow-up', icon: MessageCircle, tint: '#128c7e', caption: 'The project brochure follows on WhatsApp without anyone lifting a finger.' },
  { key: 'visit', title: 'Site Visit Booking', icon: CalendarCheck2, tint: '#d97706', caption: `${story.buyer.name.split(' ')[0]} picks ${story.visit.label} at ${story.visit.time}.` },
  { key: 'handover', title: 'CRM Sync', icon: UserCheck, tint: '#16a34a', caption: `Every field syncs to the CRM and the buyer is assigned to ${story.executive.name} with the full summary.` },
];
const STEP_MS = 2800;
// Node centres on the desktop canvas, as % of its width/height (a gentle serpentine).
const pos = steps.map((_, i) => ({ x: 9 + i * 16.4, y: i % 2 ? 68 : 32 }));

function Visual({ k, on }: { k: string; on: boolean }) {
  const f = `transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-35'}`;
  if (k === 'enquiry') return <div className={f}><p className="text-[12.5px] font-semibold text-[#171923]">{story.buyer.name}</p><p className="text-[11.5px] text-[#667085]">{story.buyer.source} lead form</p><p className="mt-1.5 inline-flex rounded-md bg-[#e0f2fe] px-1.5 py-0.5 text-[11px] font-medium text-[#0369a1]">{story.requirement.configuration} · {story.requirement.budgetShort}</p></div>;
  if (k === 'agent') return <div className={`flex items-center gap-2 ${f}`}><VoiceOrb size={30} level={on ? 0.6 : 0} live={on} /><div className="min-w-0"><p className="text-[12.5px] font-semibold text-[#171923]">{story.agent.name} → {story.buyer.short}</p><div className="mt-1 flex h-4 items-center gap-[2px]">{Array.from({ length: 18 }).map((_, i) => <span key={i} className={on ? 'wave-bar' : ''} style={{ width: 2.5, borderRadius: 2, background: '#6a3ff0', height: `${30 + 70 * Math.abs(Math.sin(i * 1.3))}%`, opacity: on ? 0.9 : 0.3, animationDelay: `${(i % 6) * -0.14}s`, animationDuration: `${0.8 + (i % 4) * 0.13}s` }} />)}</div></div></div>;
  if (k === 'qualify') return <div className={f}><div className="flex items-baseline justify-between"><p className="text-[11.5px] text-[#667085]">Lead score</p><p className="text-[15px] font-semibold tabular-nums text-[#171923]">{on ? story.score : 0}<span className="text-[11px] font-normal text-[#667085]">/100</span></p></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eaecf0]"><div className="h-full origin-left rounded-full bg-[#16a34a] transition-transform duration-1000" style={{ transform: `scaleX(${on ? story.score / 100 : 0})` }} /></div><div className="mt-2 flex flex-wrap gap-1">{[story.requirement.configuration, story.requirement.budgetShort, story.requirement.timeline].map((t) => <span key={t} className="rounded bg-[#f3efff] px-1.5 py-0.5 text-[10.5px] font-medium text-[#5b34d6]">{t}</span>)}</div></div>;
  if (k === 'whatsapp') return <div className={f}><p className="ml-auto flex w-fit items-center gap-1.5 rounded-lg rounded-tr-sm bg-[#d9fdd3] px-2 py-1.5 text-[11.5px] text-[#111b21]"><FileText size={13} className="text-red-500" />Skyline brochure.pdf</p><p className="mt-1 flex items-center justify-end gap-1 text-[10.5px] text-[#667085]">Delivered <CheckCheck size={12} className="text-sky-500" /></p></div>;
  if (k === 'visit') return <div className={f}><p className="text-[12.5px] font-semibold text-[#171923]">{story.visit.label}</p><div className="mt-1.5 flex gap-1">{['10:00', '11:00', '2:30'].map((s) => <span key={s} className={`rounded-md border px-1.5 py-0.5 text-[10.5px] tabular-nums transition-colors duration-500 ${s === '11:00' && on ? 'border-[#6a3ff0] bg-[#6a3ff0] font-semibold text-white' : 'border-[#e5e7eb] text-[#667085]'}`}>{s}</span>)}</div></div>;
  return (
    <div className={f}>
      <div className="flex items-center gap-2"><Avatar name={story.executive.name} size={26} hue={150} /><div className="min-w-0"><p className="truncate text-[12.5px] font-semibold text-[#171923]">{story.executive.name}</p><p className="text-[11px] font-medium text-[#15803d]">{on ? 'Assigned · summary attached' : 'Awaiting buyer'}</p></div></div>
      <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-[#667085]"><RefreshCw size={11} className={on ? 'text-[#6a3ff0]' : ''} style={on ? { animation: 'cx-spin 2.4s linear infinite' } : undefined} />{on ? '6 fields synced to CRM' : 'Sync pending'}</p>
    </div>
  );
}

/**
 * CONCEPT B — Intelligent Sales Journey.
 * Editorial two-column heading on a dark page, then one light "canvas" where a single lead travels
 * Enquiry → AI Agent → Qualification → WhatsApp → Site Visit → CRM Handover along an original SVG path.
 */
export function HeroB() {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const [step, setStep] = useState(reduce ? steps.length - 1 : 0);
  const [hold, setHold] = useState(0); // a manual pick pauses the tour briefly
  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setTimeout(() => { setHold(0); setStep((s) => (s + 1) % steps.length); }, hold || (step === steps.length - 1 ? STEP_MS + 1600 : STEP_MS));
    return () => window.clearTimeout(id);
  }, [inView, reduce, step, hold]);
  const pick = (i: number) => { setStep(i); setHold(7000); };
  const d = pos.map((p, i) => { const x = p.x * 10, y = p.y * 3.6; if (i === 0) return `M${x} ${y}`; const q = pos[i - 1]; const mx = ((q.x + p.x) / 2) * 10; return `C${mx} ${q.y * 3.6}, ${mx} ${y}, ${x} ${y}`; }).join(' ');
  const cur = steps[step];

  return (
    <div className="cx cx-hero relative min-h-screen overflow-hidden bg-[#0c0a1d] text-white" data-testid="concept-b">
      <ConceptNav dark id="b" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[linear-gradient(180deg,#1a1245_0%,#0c0a1d_100%)]" />

      <div className="relative mx-auto max-w-[1240px] px-5 pb-10 pt-[92px] sm:px-8 lg:pt-[100px]">
        {/* Heading: headline left, description and CTAs right */}
        <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <p className="cx-label flex items-center gap-2 text-[#cbbdff] max-sm:text-[9.5px] max-sm:tracking-[0.1em]"><span className="h-px w-5 flex-none bg-[#8f6bff]" />{brand.tagline}</p>
            <h1 className="cx-display mt-4 text-[38px] sm:text-[52px] lg:text-[60px]">From property enquiries to qualified buyers.</h1>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-[440px] text-[16.5px] leading-relaxed text-white/70 sm:text-[18px]">{hero.description}</p>
            <HeroCtas dark className="mt-6" />
          </div>
        </div>

        {/* The journey canvas */}
        <div ref={ref} data-paused={!inView} className="relative mt-9 rounded-[28px] bg-[#f4f3ef] p-3 text-[#475467] shadow-[0_40px_90px_-40px_rgba(0,0,0,.8)] sm:p-5 lg:mt-8" data-testid="cx-b-canvas" data-step={step}>
          <div aria-hidden="true" className="absolute inset-0 rounded-[28px] opacity-70 [background-image:radial-gradient(rgba(12,10,29,.13)_1px,transparent_1.2px)] [background-size:20px_20px] [mask-image:linear-gradient(180deg,#000,transparent_85%)]" />
          <div className="relative flex flex-wrap items-center justify-between gap-2 px-1 pb-3 sm:px-2">
            <p className="flex items-center gap-2 text-[12.5px] font-semibold text-[#171923]"><span className="h-2 w-2 rounded-full bg-[#16a34a]" style={{ animation: 'cx-breathe 1.8s ease-in-out infinite' }} />One lead, end to end</p>
            <p key={step === 0 ? 'n' : 'x'} className={`flex items-center gap-2 rounded-full border bg-white px-2.5 py-1 text-[11.5px] font-medium shadow-[0_8px_20px_-12px_rgba(12,10,29,.5)] transition-[opacity,transform,border-color] duration-500 ${step === 0 ? 'cx-in border-[#7dd3fc] text-[#0369a1] opacity-100' : 'border-[#e5e2da] text-[#667085] opacity-100'}`} data-testid="cx-b-toast"><span className={`h-1.5 w-1.5 rounded-full ${step === 0 ? 'bg-[#0284c7]' : 'bg-[#16a34a]'}`} style={step === 0 ? { animation: 'cx-breathe 1s ease-in-out infinite' } : undefined} />{step === 0 ? `Incoming lead · ${story.buyer.source}` : step === steps.length - 1 ? 'Synced to CRM' : `In progress · ${steps[step].title}`}</p>
            <p className="hidden text-[11.5px] text-[#667085] sm:block">{story.buyer.name} · {story.project.name} <span className="ml-1 rounded border border-dashed border-[#c9c7c0] px-1 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em]">Demo data</span></p>
          </div>

          {/* Desktop: serpentine path */}
          <div className="relative hidden h-[330px] lg:block">
            <svg viewBox="0 0 1000 360" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path d={d} fill="none" stroke="#d6d3cb" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path d={d} fill="none" stroke="#6a3ff0" strokeWidth="2.5" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - step / (steps.length - 1)} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)' }} />
              <path d={d} fill="none" stroke="#fff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" className="cx-flow" opacity=".55" />
            </svg>
            {steps.map((s, i) => { const on = i === step; const done = i < step; const I = s.icon; return (
              <button key={s.key} type="button" onClick={() => pick(i)} aria-pressed={on} aria-label={`${s.title}: ${s.caption}`} data-testid={`cx-b-step-${i}`}
                className={`absolute w-[178px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-white p-3 text-left transition-[box-shadow,border-color,transform] duration-500 ${on ? 'z-10 scale-[1.06] border-[#6a3ff0] shadow-[0_0_0_4px_rgba(106,63,240,.14),0_24px_50px_-20px_rgba(60,30,160,.55)]' : 'border-[#e5e7eb] shadow-[0_10px_24px_-16px_rgba(12,10,29,.35)] hover:border-[#c8bcff]'}`}
                style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%` }}>
                <span className="mb-2 flex items-center gap-2">
                  <span className="grid h-6 w-6 flex-none place-items-center rounded-lg text-white transition-colors duration-500" style={{ background: on || done ? s.tint : '#c9c7c0' }}>{done ? <Check size={13} strokeWidth={3} className="cx-tick" /> : <I size={13} />}</span>
                  <span className="text-[12px] font-semibold text-[#171923]">{s.title}</span>
                  <span className="ml-auto text-[10px] tabular-nums text-[#98a2b3]">0{i + 1}</span>
                </span>
                <Visual k={s.key} on={on || done} />
              </button>
            ); })}
          </div>

          {/* Mobile and tablet: vertical connected stages, one expanded at a time */}
          <ol className="relative lg:hidden">
            <span aria-hidden="true" className="absolute bottom-6 left-[19px] top-6 w-[2px] bg-[#d6d3cb]" />
            <span aria-hidden="true" className="absolute left-[19px] top-6 w-[2px] bg-[#6a3ff0] transition-[height] duration-700" style={{ height: `calc((100% - 48px) * ${step / (steps.length - 1)})` }} />
            {steps.map((s, i) => { const on = i === step; const done = i < step; const I = s.icon; return (
              <li key={s.key} className="relative flex gap-3 py-1.5">
                <span className="relative z-[1] grid h-10 w-10 flex-none place-items-center rounded-xl border-2 border-[#f4f3ef] text-white transition-colors duration-500" style={{ background: on || done ? s.tint : '#c9c7c0' }}>{done ? <Check size={16} strokeWidth={3} /> : <I size={16} />}</span>
                <button type="button" onClick={() => pick(i)} aria-expanded={on} data-testid={`cx-b-step-m-${i}`} className={`min-w-0 flex-1 rounded-2xl border px-3 py-2.5 text-left transition-[background-color,border-color,box-shadow] duration-300 ${on ? 'border-[#6a3ff0] bg-white shadow-[0_14px_30px_-18px_rgba(60,30,160,.6)]' : 'border-transparent'}`}>
                  <span className="flex items-center justify-between gap-2"><span className={`text-[14px] font-semibold ${on || done ? 'text-[#171923]' : 'text-[#98a2b3]'}`}>{s.title}</span><span className="text-[10.5px] tabular-nums text-[#98a2b3]">0{i + 1}</span></span>
                  {on && <span className="cx-in mt-2 block"><Visual k={s.key} on /><span className="mt-2 block text-[12px] leading-snug text-[#667085]">{s.caption}</span></span>}
                </button>
              </li>
            ); })}
          </ol>

          {/* Caption + step rail (desktop) */}
          <div className="relative mt-1 hidden items-center gap-4 rounded-2xl border border-[#e5e2da] bg-white/70 px-4 py-3 lg:flex">
            <span className="text-[12px] font-semibold tabular-nums text-[#6a3ff0]">0{step + 1} / 06</span>
            <p key={step} className="cx-in flex-1 text-[14px] text-[#171923]" aria-live="polite">{cur.caption}</p>
            <div className="flex gap-1.5" aria-hidden="true">{steps.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === step ? 'w-7 bg-[#6a3ff0]' : i < step ? 'w-3 bg-[#b9a5ff]' : 'w-3 bg-[#d6d3cb]'}`} />)}</div>
          </div>
        </div>

        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-white/60">
          {hero.features.map((f) => <li key={f} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#8f6bff]" />{f}</li>)}
        </ul>
      </div>
      <ConceptFooter dark id="b" />
    </div>
  );
}
