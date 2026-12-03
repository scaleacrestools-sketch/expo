import { CalendarCheck, Check, CheckCheck, FileText, Mail, MessageSquare, Pause, Phone, Play, UserRound } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { features, omnichannel, qualification, useCases, voice } from '../../data/content';
import { story } from '../../data/story';
import { AgencyDash, CallCentreDash, DeveloperDash, PartnerDash } from '../../components/dashboards/UseCaseDashboards';
import { useInView } from '../../hooks/useInView';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { LANGS, captured, fmtTime, useVoiceSample } from '../../concepts/useVoiceSample';
import { Wave } from '../kit';
import { VoiceSphere } from '../VoiceSphere';
import { Eyebrow, Lede, S, Show, Title, useLoop } from './base';

/* 8 — AI voice agents: the centrepiece. The sphere is the player; the transcript and the record sit beside it. */
export function VoiceAgents() {
  const reduce = usePrefersReducedMotion(); const { ref, inView } = useInView<HTMLDivElement>(); const v = useVoiceSample(inView, reduce);
  const fields = captured[v.conv.id] ?? []; const first = story.buyer.name.split(' ')[0];
  return (
    <S id="voice-agents" label="AI voice agents" tone="ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_20%_30%,rgba(88,62,200,.2),transparent_60%)]" />
      <div ref={ref} data-paused={!inView} className="relative grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
        <div className="min-w-0">
          <Eyebrow n="05" dark>{voice.eyebrow}</Eyebrow>
          <Title className="mt-5 lg:!text-[60px]">{voice.title}</Title>
          <Lede dark className="mt-5 max-w-[520px]">{voice.description}</Lede>
          <div className="relative mx-auto mt-6 aspect-square w-full max-w-[340px] lg:mx-0 lg:max-w-[400px]">
            <VoiceSphere level={v.level} speaker={v.speaker} active={inView} reduced={reduce} className="absolute inset-0 h-full w-full" />
            <button type="button" onClick={v.toggle} data-testid="v6-voice-play" aria-label={v.playing ? 'Pause sample call' : 'Play sample call'} className="absolute left-1/2 top-1/2 grid h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#0d0b18] shadow-[0_0_0_10px_rgba(255,255,255,.08)] transition-transform hover:scale-105 active:scale-95">{v.playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="translate-x-[2px]" />}</button>
          </div>
        </div>
        <div className="min-w-0 rounded-[28px] border border-white/12 bg-white/[0.04] p-5 sm:p-7" data-testid="v6-voice-panel">
          <div className="v6-scroll-x"><div className="flex w-max gap-1.5" role="tablist" aria-label="Sample calls">{voice.conversations.map((c, i) => <button key={c.id} type="button" role="tab" aria-selected={v.scenario === i} onClick={() => v.pick(i)} data-testid={`v6-voice-tab-${i}`} className={`min-h-[38px] whitespace-nowrap rounded-full border px-3.5 text-[13px] transition-colors ${v.scenario === i ? 'border-white bg-white text-[#0d0b18]' : 'border-white/15 text-white/70 hover:border-white/40 hover:text-white'}`}>{c.tab}</button>)}</div></div>
          <div className="mt-4 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex gap-4 text-[13px] text-white/50" role="radiogroup" aria-label="Call language">{LANGS.map((l) => <button key={l.id} type="button" role="radio" aria-checked={v.lang === l.id} onClick={() => v.pickLang(l.id)} lang={l.htmlLang} data-testid={`v6-voice-lang-${l.id}`} className={`min-h-[32px] ${v.lang === l.id ? 'text-white underline underline-offset-[6px]' : 'hover:text-white'}`}>{l.label}</button>)}</div>
            <span className="v6-mono !tracking-normal text-white/50" data-testid="v6-voice-time">{fmtTime(v.time)} / {fmtTime(v.duration)}</span>
          </div>
          <div className="relative mt-4"><Wave peaks={v.peaks} progress={v.progress} on="#c9bcff" off="rgba(255,255,255,.16)" className="h-10" bars={84} /><input type="range" min={0} max={v.duration || 1} step={0.05} value={v.time} onChange={(e) => v.seek(Number(e.target.value))} aria-label="Seek sample call" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" /></div>
          <ol className="mt-5 min-h-[212px] space-y-3" aria-live="polite" data-testid="v6-voice-transcript">
            {v.conv.lines.map((l, i) => <li key={`${v.conv.id}-${i}`} className={`grid grid-cols-[64px_minmax(0,1fr)] gap-3 transition-opacity duration-300 ${i < Math.max(1, v.linesShown) ? 'opacity-100' : 'opacity-25'}`}><span className={`v6-mono pt-1 ${l.speaker === 'ai' ? 'text-[var(--lilac)]' : 'text-[#ffd0a0]'}`}>{l.speaker === 'ai' ? story.agent.name : first}</span><span lang={LANGS.find((x) => x.id === v.lang)?.htmlLang} className={`text-[16px] leading-snug sm:text-[17.5px] ${v.activeLine === i ? 'text-white' : 'text-white/75'}`}>{v.lineText(i)}</span></li>)}
          </ol>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-4 sm:grid-cols-4" data-testid="v6-voice-fields">{fields.map((f) => { const on = !!f.v && v.linesShown >= f.after; return <div key={f.k} className="min-w-0 rounded-xl bg-white/[0.06] px-3 py-2"><p className="truncate text-[11.5px] text-white/60">{f.k}</p><p className={`truncate text-[13.5px] font-medium ${on ? 'text-white' : 'text-white/30'}`}>{on ? f.v : '—'}</p></div>; })}</div>
          <p className={`mt-3 text-[13px] transition-opacity ${v.finished ? 'text-white/80' : 'text-white/40'}`} data-testid="v6-voice-outcome">{v.finished ? `Outcome: ${v.conv.outcome}` : v.playing ? 'Playing a recorded sample call.' : 'Silent preview. Press play to hear the recording.'}</p>
          <audio {...v.audioProps} data-testid="v6-site-audio" />
        </div>
      </div>
      <p className="relative mt-8 text-[12.5px] text-white/40">Sample calls are scripted demonstrations recorded with licensed stock voices.</p>
    </S>
  );
}

/* 9 — Omnichannel: one line through seven moments, with three readable interfaces underneath */
const CHANNEL = [0, 0, 0, 1, 1, 2, 2];
export function Omnichannel() {
  const { ref, i, set, release } = useLoop(7, 2100, 6); const ch = CHANNEL[i]; const first = story.buyer.name.split(' ')[0];
  const panel = (k: number, icon: ReactNode, name: string, body: ReactNode) => <div className={`min-w-0 rounded-[22px] border p-5 transition-all duration-500 ${ch === k ? 'border-[var(--violet)] bg-white shadow-[0_24px_50px_-30px_rgba(91,61,245,.55)]' : 'border-[var(--rule)] bg-white/60'}`} data-active={ch === k}><p className="flex items-center gap-2 text-[13px] font-semibold"><span className={`grid h-8 w-8 place-items-center rounded-full ${ch === k ? 'bg-[var(--violet)] text-white' : 'bg-[rgba(21,18,31,.06)] text-[var(--ink-2)]'}`}>{icon}</span>{name}</p><div className="mt-4">{body}</div></div>;
  return (
    <S id="omnichannel" label="Omnichannel automation" tone="white">
      <div className="max-w-[860px]"><Eyebrow n="06">{omnichannel.eyebrow}</Eyebrow><Title className="mt-5">{omnichannel.title}</Title><Lede className="mt-4 max-w-[600px]">{omnichannel.description}</Lede></div>
      <div ref={ref} className="mt-12" onMouseLeave={release} data-testid="v6-omni" data-step={i}>
        <div className="v6-scroll-x -mx-5 px-5 sm:mx-0 sm:px-0"><div className="relative min-w-[760px]">
          <svg aria-hidden="true" viewBox="0 0 700 24" preserveAspectRatio="none" className="absolute inset-x-[7.14%] top-[9px] h-6 w-[85.72%]"><path d="M0 4 H700" stroke="rgba(21,18,31,.16)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" fill="none" /><path d="M0 4 H700" stroke="var(--violet)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" pathLength={6} strokeDasharray="6" strokeDashoffset={6 - i} style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)' }} /></svg>
          <ol className="relative grid grid-cols-7">{omnichannel.sequence.map((s, k) => <li key={s} className="text-center"><button type="button" onClick={() => set(k)} data-testid={`v6-omni-${k}`} aria-current={i === k} className="flex min-h-[44px] w-full flex-col items-center gap-2.5"><span className={`grid h-[27px] w-[27px] place-items-center rounded-full border text-[11px] font-semibold transition-colors duration-300 ${k < i ? 'border-[var(--violet)] bg-[var(--violet)] text-white' : k === i ? 'border-[var(--ink)] bg-[var(--ink)] text-white' : 'border-[var(--rule)] bg-white text-[var(--ink-3)]'}`}>{k < i ? <Check size={13} strokeWidth={3} /> : k + 1}</span><span className={`px-1 text-[12.5px] leading-tight ${k === i ? 'font-semibold' : 'text-[var(--ink-2)]'}`}>{s}</span></button></li>)}</ol>
        </div></div>
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
          {panel(0, <Phone size={15} />, 'AI voice call', <div className="space-y-2 text-[14px]"><p className="max-w-[90%] rounded-2xl bg-[#f1eeff] px-3.5 py-2 text-[#2a1f6b]">What is your preferred budget range?</p><p className="ml-auto max-w-[80%] rounded-2xl bg-[#f4f4f6] px-3.5 py-2">Around ₹2 crore.</p><p className="pt-1 text-[12.5px] text-[var(--ink-3)]">{i >= 2 ? `Qualified · score ${story.score}` : i >= 1 ? 'On call with the buyer' : 'New lead received · calling'}</p></div>)}
          {panel(1, <MessageSquare size={15} />, 'WhatsApp', <div className="space-y-2 text-[14px]"><div className="ml-auto flex max-w-[92%] items-center gap-3 rounded-2xl bg-[#e7f8ee] p-2.5"><span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white text-[#dc2626]"><FileText size={18} /></span><span className="min-w-0"><span className="block truncate text-[13px] font-medium text-[#12372a]">Skyline-Residences-Brochure.pdf</span><span className="text-[11px] text-[#3f6b58]">Demonstration file</span></span></div><p className="flex items-center justify-end gap-1 text-[12px] text-[var(--ink-3)]"><CheckCheck size={14} className={i >= 4 ? 'text-[#3b82f6]' : ''} />{i >= 4 ? 'Delivered' : i >= 3 ? 'Brochure requested on the call' : 'Waiting for the call outcome'}</p></div>)}
          {panel(2, <CalendarCheck size={15} />, 'Calendar and CRM', <div className="space-y-2.5 text-[14px]"><div className="flex items-center justify-between rounded-xl bg-[#f6f5fa] px-3 py-2.5"><span className="font-medium">{story.visit.label} · {story.visit.time}</span><span className={`v6-chip ${i >= 5 ? 'bg-[#e7f6ec] text-[#166534]' : 'bg-[#f2f2f5] text-[#475467]'}`}>{i >= 5 ? 'Scheduled' : 'Open slot'}</span></div><div className="flex items-center gap-2.5 text-[13px] text-[var(--ink-2)]"><UserRound size={15} />{i >= 6 ? <span><b className="font-semibold text-[var(--ink)]">{story.executive.name}</b> assigned and notified</span> : 'Sales team not yet assigned'}</div><div className="flex items-center gap-2.5 text-[13px] text-[var(--ink-2)]"><Mail size={15} />Email and SMS reminders queued for {first}</div></div>)}
        </div>
      </div>
    </S>
  );
}

/* 10 — Features: an asymmetric bento; each tile has its own small drawing */
function Art({ i }: { i: number }) {
  const v = 'var(--violet)';
  const arts: ReactNode[] = [
    <div className="flex h-12 items-center gap-[3px]">{Array.from({ length: 30 }, (_, k) => <span key={k} className="w-[3px] rounded-full" style={{ background: v, height: `${22 + Math.abs(Math.sin(k * 0.9)) * 78}%`, opacity: 0.35 + (k % 3) * 0.3 }} />)}</div>,
    <ul className="space-y-1.5 text-[12.5px]">{['Budget', 'Configuration', 'Intent'].map((x, k) => <li key={x} className="flex items-center gap-2"><span className={`grid h-4 w-4 place-items-center rounded-full ${k < 2 ? 'bg-[var(--violet)] text-white' : 'border border-[var(--rule)]'}`}>{k < 2 && <Check size={10} strokeWidth={3.5} />}</span>{x}</li>)}</ul>,
    <div className="space-y-1.5"><span className="block w-[70%] rounded-2xl rounded-bl-md bg-[#e7f8ee] px-3 py-1.5 text-[12px] text-[#12372a]">Brochure attached</span><span className="ml-auto block w-[46%] rounded-2xl rounded-br-md bg-[rgba(21,18,31,.06)] px-3 py-1.5 text-[12px]">Thank you</span></div>,
    <p className="v6-serif flex items-baseline gap-3 text-[40px] text-[var(--violet)]"><span>A</span><span lang="hi">अ</span><span className="!italic">Aa</span></p>,
    <div className="grid grid-cols-7 gap-1">{Array.from({ length: 14 }, (_, k) => <span key={k} className={`grid h-6 place-items-center rounded-md text-[10.5px] ${k === 9 ? 'bg-[var(--violet)] font-semibold text-white' : 'bg-[rgba(21,18,31,.05)] text-[var(--ink-3)]'}`}>{k + 6}</span>)}</div>,
    <svg viewBox="0 0 120 48" className="h-12 w-[120px]"><path d="M8 40 C 30 40, 34 12, 58 12 S 88 34, 112 8" fill="none" stroke={v} strokeWidth="2.5" strokeLinecap="round" /><circle cx="112" cy="8" r="4" fill={v} /><path d="M8 40 h104" stroke="rgba(21,18,31,.14)" strokeDasharray="3 5" /></svg>,
    <svg viewBox="0 0 48 48" className="h-14 w-14"><circle cx="24" cy="24" r="21" fill="none" stroke="rgba(21,18,31,.14)" strokeWidth="2" /><path d="M24 3 A21 21 0 0 1 45 24" fill="none" stroke={v} strokeWidth="3" strokeLinecap="round" /><path d="M24 12 V24 L32 29" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" /></svg>,
    <div className="flex items-center gap-2 text-[12px] font-medium"><span className="rounded-lg border border-[var(--rule)] px-2.5 py-1.5">Calls</span><svg viewBox="0 0 40 16" className="h-4 w-10"><path d="M2 5 H34 M30 1 L34 5 L30 9 M38 11 H6 M10 7 L6 11 L10 15" fill="none" stroke={v} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg><span className="rounded-lg border border-[var(--rule)] px-2.5 py-1.5">CRM</span></div>,
    <div><div className="flex items-baseline gap-1"><span className="text-[38px] font-semibold leading-none tracking-[-0.04em]">{story.score}</span><span className="text-[12px] text-[var(--ink-3)]">score</span></div><div className="mt-2 flex gap-1">{Array.from({ length: 10 }, (_, k) => <span key={k} className="h-1.5 flex-1 rounded-full" style={{ background: k < 8 ? v : 'rgba(21,18,31,.1)' }} />)}</div></div>,
    <div className="space-y-1.5">{[92, 78, 60].map((w) => <span key={w} className="block h-2 rounded-full bg-[rgba(21,18,31,.1)]" style={{ width: `${w}%` }} />)}<span className="block pt-1 text-[11.5px] text-[var(--ink-3)]">Call summary</span></div>,
  ];
  return <div aria-hidden="true">{arts[i]}</div>;
}
const SPAN = ['lg:col-span-6', 'lg:col-span-6', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-7', 'lg:col-span-5', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4'];
export function Features() {
  return (
    <S id="features" label="Platform features" tone="paper">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end"><div><Eyebrow n="07">{features.eyebrow}</Eyebrow><Title className="mt-5">{features.title}</Title></div><p className="v6-mono text-[var(--ink-3)] lg:text-right">Ten capabilities · one workflow</p></div>
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {features.items.map((f, i) => { const big = i < 2 || i === 5; const dark = i === 0;
          return <Show key={f.title} kind={i % 3 === 0 ? 'rise' : i % 3 === 1 ? 'slide' : 'pop'} delay={(i % 3) * 0.06} className={`min-w-0 ${SPAN[i]}`}><article className={`flex h-full flex-col justify-between gap-8 rounded-[24px] border p-6 ${dark ? 'border-transparent bg-[#15121f] text-white [--ink:#fff] [--rule:rgba(255,255,255,.25)] [--violet:#c9bcff] [--ink-3:rgba(255,255,255,.55)]' : 'border-[var(--rule)] bg-white'} ${big ? 'min-h-[230px]' : 'min-h-[200px]'}`} data-testid={`v6-feature-${i}`}>
            <div className="flex items-start justify-between gap-6"><div className={big ? 'origin-top-left scale-[1.35]' : ''}><Art i={i} /></div><span className="v6-mono text-[var(--ink-3)]">{String(i + 1).padStart(2, '0')}</span></div>
            <div><h3 className={`${big ? 'v6-serif text-[28px]' : 'text-[18px] font-semibold tracking-[-0.02em]'}`}>{f.title}</h3><p className={`mt-1.5 text-[14.5px] leading-relaxed ${dark ? 'text-white/70' : 'text-[var(--ink-2)]'}`}>{f.body}</p></div>
          </article></Show>; })}
      </div>
    </S>
  );
}

/* 11 — Use cases: a vertical index on the left selects a large, readable demo on the right */
const DASH = [DeveloperDash, PartnerDash, AgencyDash, CallCentreDash];
export function UseCases() {
  const [t, setT] = useState(0); const tab = useCases.tabs[t]; const D = DASH[t];
  return (
    <S id="use-cases" label="Use cases" tone="white">
      <Eyebrow n="08">{useCases.eyebrow}</Eyebrow><Title className="mt-5 max-w-[760px]">{useCases.title}</Title>
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,.72fr)_minmax(0,1.6fr)]">
        <div className="min-w-0"><div className="v6-scroll-x -mx-5 px-5 lg:mx-0 lg:px-0"><div className="flex w-max gap-2 lg:w-auto lg:flex-col lg:gap-0 lg:border-t lg:border-[var(--ink)]" role="tablist" aria-label="Team type">
          {useCases.tabs.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={t === i} onClick={() => setT(i)} data-testid={`v6-usecase-${x.id}`} className={`min-h-[44px] whitespace-nowrap rounded-full border px-4 text-left text-[14px] transition-colors lg:flex lg:min-h-[64px] lg:items-center lg:justify-between lg:whitespace-normal lg:rounded-none lg:border-0 lg:border-b lg:border-[var(--rule)] lg:px-0 ${t === i ? 'border-[var(--ink)] bg-[var(--ink)] text-white lg:bg-transparent lg:text-[var(--ink)]' : 'border-[var(--rule)] text-[var(--ink-2)] lg:text-[var(--ink-3)] lg:hover:text-[var(--ink)]'}`}><span className="lg:v6-serif lg:text-[24px]">{x.label}</span><span className={`v6-mono hidden lg:inline ${t === i ? 'text-[var(--violet)]' : ''}`}>{t === i ? 'Viewing' : `0${i + 1}`}</span></button>)}
        </div></div>
        </div>
        <div className="min-w-0"><p className="v6-serif max-w-[640px] text-[24px] !leading-[1.2] sm:text-[28px]">{tab.intro}</p>
          <div key={tab.id} className="product v6-slide-l mt-6 min-w-0" data-testid="v6-usecase-demo"><D /></div>
          <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-[var(--rule)] pt-5 text-[14px] sm:grid-cols-2 xl:grid-cols-3" data-testid="v6-usecase-items">{tab.items.map((x) => <li key={x} className="flex items-start gap-2"><Check size={15} strokeWidth={2.6} className="mt-[3px] flex-none text-[var(--violet)]" />{x}</li>)}</ul>
        </div>
      </div>
    </S>
  );
}

/* 12 — Qualification: questions on the left become a structured record on the right */
export function Qualification() {
  const { ref, i } = useLoop(8, 1500, 7); const prof = qualification.profile; const asked = Math.min(i + 1, 6);
  return (
    <S id="qualification" label="Real estate intelligence" tone="mist">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end"><div><Eyebrow n="09">{qualification.eyebrow}</Eyebrow><Title className="mt-5">{qualification.title}</Title></div><Lede>{qualification.description}</Lede></div>
      <div ref={ref} className="mt-10 grid grid-cols-[minmax(0,1fr)] items-stretch gap-y-4 lg:grid-cols-[minmax(0,1fr)_88px_minmax(0,1fr)]" data-testid="v6-qual" data-step={i}>
        <div className="min-w-0 rounded-[24px] bg-[var(--ink)] p-5 text-white sm:p-7"><p className="v6-mono text-white/50">The conversation</p>
          <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">{qualification.questions.map((q, k) => <li key={q} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[14px] transition-colors duration-500 ${k < asked ? 'border-white/25 bg-white/[0.08] text-white' : 'border-white/10 text-white/60'}`}><span className={`grid h-5 w-5 flex-none place-items-center rounded-full text-[10px] font-semibold ${k < asked ? 'bg-[var(--lilac)] text-[var(--ink)]' : 'bg-white/10'}`}>{k < asked ? <Check size={11} strokeWidth={3.5} /> : k + 1}</span>{q}</li>)}</ol></div>
        <div className="grid place-items-center" aria-hidden="true"><svg viewBox="0 0 88 40" className="h-10 w-[88px] rotate-90 lg:rotate-0"><path d="M4 20 H76 M66 10 L78 20 L66 30" fill="none" stroke="var(--violet)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="v6-flow" /></svg></div>
        <div className="v6-surface min-w-0 !rounded-[24px] p-5 sm:p-7"><div className="flex items-center justify-between"><p className="v6-mono text-[#667085]">The record</p><span className="text-[12px] text-[#667085]">Demonstration data</span></div><p className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-[#171923]">{story.buyer.name}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4">{prof.map((p, k) => { const on = k < asked; return <div key={p.k} className="border-t border-[#eceaf2] pt-3"><dt className="text-[12.5px] text-[#667085]">{p.k}</dt><dd className={`mt-0.5 text-[18px] font-semibold tracking-[-0.02em] transition-colors duration-500 ${on ? 'text-[#171923]' : 'text-[#d0d5dd]'}`}>{on ? p.v : '—'}</dd></div>; })}</dl></div>
      </div>
    </S>
  );
}
