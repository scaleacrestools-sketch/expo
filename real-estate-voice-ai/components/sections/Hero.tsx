"use client";
import * as React from "react";
import { Play, Headphones, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Tower } from "@/components/architecture/Tower";
import { CallCard, QualificationCard, SiteVisitCard, NotificationCard } from "@/components/product/cards";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";
import { useModals } from "@/components/animations/Providers";
import { hero } from "@/data/content";

const transcript = [
  { speaker: "ai" as const, text: "Hi Rohan, this is Aria from Skyline Residences about your enquiry. Which configuration are you looking for?" },
  { speaker: "buyer" as const, text: "A 3 BHK, around two crore, in North Bengaluru." },
  { speaker: "ai" as const, text: "Perfect. Is this for self-use, and what is your timeline?" },
  { speaker: "buyer" as const, text: "Self-use, within six months." },
];

const LOOP = 27; // seconds

function stateAt(t: number) {
  return {
    notify: t >= 0.6 && t < 6,
    call: t >= 2.4,
    callStatus: (t < 4.2 ? "dialing" : t < 24.5 ? "connected" : "ended") as "dialing" | "connected" | "ended",
    lines: t < 5 ? 0 : t < 8 ? 1 : t < 11 ? 2 : t < 13.5 ? 3 : 4,
    highlight: t >= 6.5 && t < 25.5,
    qual: t >= 13.6,
    filled: t < 14.2 ? 0 : t < 15.1 ? 1 : t < 16 ? 2 : t < 16.9 ? 3 : t < 17.8 ? 4 : 5,
    visit: t >= 18.6,
    visitStage: (t < 20 ? 0 : t < 21.6 ? 1 : t < 23.2 ? 2 : 3) as 0 | 1 | 2 | 3,
    fadeOut: t >= 26.2,
  };
}

export function Hero() {
  const { openDemo, openVideo, openSampleCall } = useModals();
  const ref = React.useRef<HTMLDivElement>(null);
  const [paused, setPaused] = React.useState(false);
  const t = useStoryTimeline(ref, { duration: LOOP, reducedAt: 24, paused });
  const s = stateAt(t);
  const hl = s.highlight ? { floor: 13, col: 2 } : null;
  const fade = s.fadeOut ? "opacity-0" : "opacity-100";
  const dusk = 0.45 + Math.min(1, t / 8) * 0.25;

  return (
    <section id="hero" className="relative overflow-hidden bg-cream" data-testid="hero">
      <div className="container-x">
        <div className="grid min-h-[calc(100vh-64px)] items-center gap-10 py-10 lg:grid-cols-12 lg:gap-6 lg:py-0">
          {/* Left */}
          <div className="relative z-10 lg:col-span-5 lg:py-16">
            <p className="t-eyebrow">{hero.eyebrow}</p>
            <h1 className="t-display mt-4 max-w-[560px]">{hero.headline}</h1>
            <p className="t-lead mt-5 max-w-[460px]">{hero.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={openDemo} data-testid="hero-demo">{hero.primaryCta}</Button>
              <Button size="lg" variant="secondary" onClick={openVideo} data-testid="hero-video"><Play size={15} /> {hero.secondaryCta}</Button>
            </div>
            <button type="button" onClick={openSampleCall} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink-2 transition-colors hover:text-ink" data-testid="hero-sample-call">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lavender-light text-purple"><Headphones size={14} /></span>
              {hero.supportCta} <ArrowRight size={14} />
            </button>
            <ul className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5" aria-label="Capabilities">
              {hero.capabilities.map((c) => (
                <li key={c} className="flex items-center gap-2 text-[13px] text-ink-2"><span className="h-1.5 w-1.5 rounded-full bg-purple" />{c}</li>
              ))}
            </ul>
          </div>

          {/* Right — architectural visual */}
          <div ref={ref} className="relative lg:col-span-7" data-testid="hero-visual">
            {/* Desktop composition */}
            <div className="relative hidden lg:block" style={{ height: "min(760px, calc(100vh - 64px))" }}>
              <div className="absolute inset-x-0 bottom-0 top-0 overflow-hidden rounded-t-[22px] border border-b-0 border-line/80 bg-cream">
                <Tower highlight={hl} dusk={dusk} className="absolute bottom-0 left-1/2 h-full w-auto -translate-x-1/2 min-w-[640px]" />
                {/* ambient purple lift */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_30%,rgba(101,66,245,0.08),transparent)]" />
              </div>

              {/* overlays — fixed slots, never overlapping each other */}
              <div className={`absolute left-6 top-8 transition-all duration-500 ${s.notify ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}>
                <NotificationCard />
              </div>
              <div className={`absolute left-6 top-[104px] transition-all duration-500 ${s.call && !s.fadeOut ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
                <CallCard status={s.callStatus} lines={s.lines} transcript={transcript} playing={!paused} onToggle={() => setPaused((p) => !p)} />
              </div>
              <div className={`absolute right-6 top-[150px] transition-all duration-500 ${s.qual && !s.fadeOut ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
                <QualificationCard filled={s.filled} />
              </div>
              <div className={`absolute bottom-10 right-6 transition-all duration-500 ${s.visit && !s.fadeOut ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
                <SiteVisitCard stage={s.visitStage} />
              </div>
              {/* floor callout */}
              {hl && (
                <div className={`absolute left-[47%] top-[41%] flex items-center gap-2 transition-opacity duration-500 ${fade}`} aria-hidden>
                  <span className="h-px w-10 bg-purple/60" />
                  <span className="app-chip purple">Tower B · 14th floor · 3 BHK</span>
                </div>
              )}
            </div>

            {/* Mobile composition */}
            <div className="relative lg:hidden" data-testid="hero-mobile">
              <div className="relative h-[340px] overflow-hidden rounded-[18px] border border-line/80 bg-cream sm:h-[420px]">
                <Tower highlight={hl} dusk={dusk} compact className="absolute bottom-0 left-1/2 h-[128%] w-auto -translate-x-1/2" />
                <div className={`absolute left-3 top-3 transition-all duration-500 ${s.notify ? "opacity-100" : "opacity-0"}`}>
                  <NotificationCard className="!w-[240px]" />
                </div>
                {hl && (
                  <div className={`absolute right-3 top-3 ${fade}`} aria-hidden>
                    <span className="app-chip purple">14th floor · 3 BHK</span>
                  </div>
                )}
              </div>
              <div className="relative z-10 -mt-10 flex flex-col items-center gap-3 px-2">
                <CallCard status={s.callStatus} lines={s.lines} transcript={transcript} playing={!paused} onToggle={() => setPaused((p) => !p)} className="!w-full max-w-[360px]" />
                <div className={`w-full max-w-[360px] transition-all duration-500 ${s.qual ? "opacity-100" : "opacity-0"}`}>
                  {s.visit && s.visitStage >= 2 ? <SiteVisitCard stage={s.visitStage} className="!w-full" /> : <QualificationCard filled={s.filled} className="!w-full" />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
