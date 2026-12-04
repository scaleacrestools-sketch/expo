"use client";

import { ChevronDown, Pause, Play, SkipForward } from "lucide-react";
import { Wordmark } from "@/components/common/Wordmark";
import { project } from "@/data/project";
import { logos } from "@/lib/assets";
import { useScene } from "@/scene/store";

/** Scene 01: the brand over the sky. Dark type on the bright sky keeps AA contrast on every frame. */
export function IntroOverlay() {
  const start = useScene((s) => s.start);
  const skip = useScene((s) => s.skipIntro);
  const mode = useScene((s) => s.mode);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-[#1f1812] [@media(max-height:500px)]:pt-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_50%,rgb(250_246_240/.72),transparent_75%)]" />
      <div className="relative flex flex-col items-center">
        <img src={logos.dark} alt="SID Realtech" className="h-14 w-auto sm:h-16 [@media(max-height:500px)]:hidden" />
        <p className="mt-5 text-[0.8125rem] font-medium uppercase tracking-[0.28em] text-[#3a2c20] [@media(max-height:500px)]:mt-0">presents</p>
        <h1 className="mt-3 [@media(max-height:500px)]:mt-1">
          <Wordmark className="text-[clamp(2.4rem,min(9vw,11vh),5rem)] text-[#1f1812]" />
        </h1>
        <span aria-hidden className="mt-5 block h-px w-16 bg-[#7a5c24] [@media(max-height:500px)]:hidden" />
        <p className="mt-4 text-sm font-medium uppercase tracking-[0.2em] text-[#3a2c20]">{project.location}</p>
        <p className="mt-2 max-w-[22rem] text-base text-[#3a2c20]">{project.tagline}</p>
        <button type="button" onClick={start} className="btn-ink mt-8 [@media(max-height:500px)]:mt-4">
          Explore Experience
        </button>
      </div>
      <button type="button" onClick={start} aria-label="Begin the journey" className="scroll-cue [@media(max-height:500px)]:hidden absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 flex min-h-12 -translate-x-1/2 flex-col items-center justify-center gap-1 text-xs font-medium uppercase tracking-[0.2em] text-[#3a2c20]">
        {mode === "poster" ? "Enter" : "Scroll"}
        <ChevronDown size={18} strokeWidth={1.5} />
      </button>
      <button type="button" onClick={skip} className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 flex min-h-12 items-center gap-2 rounded-full border border-[#1f1812]/40 bg-white/50 px-4 text-sm font-medium text-[#1f1812] backdrop-blur hover:bg-white/80 sm:right-8">
        Skip Intro <SkipForward size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}

const LINES = {
  CLOUD_FLIGHT: { eyebrow: "En route", title: "Above the city" },
  CITY_APPROACH: { eyebrow: "Approaching", title: project.locationFull },
  TOWER_REVEAL: { eyebrow: `${project.architecture} · ${project.residences} residences`, title: "A single landmark tower" },
} as const;

/** Scenes 02 to 04: the flight. One caption on a scrim, and a way out. */
export function FlightOverlay({ scene }: { scene: keyof typeof LINES }) {
  const skip = useScene((s) => s.skipIntro);
  const paused = useScene((s) => s.paused);
  const togglePaused = useScene((s) => s.togglePaused);
  const mode = useScene((s) => s.mode);
  const l = LINES[scene];
  return (
    <div className="absolute inset-0">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-ink/85 via-ink/45 to-transparent" />
      <div className="absolute bottom-[calc(max(1.5rem,env(safe-area-inset-bottom))+4rem)] left-5 right-5 sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:left-9 sm:right-52 [@media(max-height:500px)]:bottom-[max(1.5rem,env(safe-area-inset-bottom))] [@media(max-height:500px)]:right-52">
        <p className="eyebrow">{l.eyebrow}</p>
        <p className="scene-title mt-2">{l.title}</p>
      </div>
      {mode === "video" && (
        <button type="button" onClick={togglePaused} aria-pressed={paused} aria-label={paused ? "Play the flight" : "Pause the flight"} className="glass absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-[9.6rem] flex h-12 w-12 items-center justify-center rounded-full text-white sm:right-[11rem]">
          {paused ? <Play size={18} strokeWidth={1.6} /> : <Pause size={18} strokeWidth={1.6} />}
        </button>
      )}
      <button type="button" onClick={skip} className="glass absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-4 flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-medium text-white sm:right-9">
        Skip Intro <SkipForward size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}
