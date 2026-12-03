"use client";

import { ChevronDown, SkipForward } from "lucide-react";
import { Wordmark } from "@/components/common/Wordmark";
import { project } from "@/data/project";
import { useScene } from "@/scene/store";

/** Scene 01: the brand over the sky. No headline, no page layout. */
export function IntroOverlay() {
  const start = useScene((s) => s.start);
  const skip = useScene((s) => s.skipIntro);
  const mode = useScene((s) => s.mode);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-[#2b2118]">
      <p className="text-[0.62rem] uppercase tracking-[0.42em] text-[#2b2118]/70">SID Realtech presents</p>
      <h1 className="mt-5">
        <Wordmark className="text-[clamp(2.1rem,6.2vw,4.6rem)]" />
      </h1>
      <span aria-hidden className="mt-6 block h-px w-16 bg-gold" />
      <p className="mt-5 text-[0.66rem] uppercase tracking-[0.38em] text-[#2b2118]/75">{project.location}</p>
      <button type="button" onClick={start} className="btn-ink mt-10">
        Explore Experience
      </button>
      <button type="button" onClick={start} aria-label="Begin" className="scroll-cue absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-2 text-[0.56rem] uppercase tracking-[0.34em] text-[#2b2118]/70">
        {mode === "poster" ? "Enter" : "Scroll"}
        <ChevronDown size={16} strokeWidth={1.25} />
      </button>
      <button type="button" onClick={skip} className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-5 flex items-center gap-2 text-[0.58rem] uppercase tracking-[0.28em] text-[#2b2118]/70 hover:text-[#2b2118] sm:right-9">
        Skip intro <SkipForward size={13} strokeWidth={1.25} />
      </button>
    </div>
  );
}

const LINES = {
  CLOUD_FLIGHT: { eyebrow: "En route", title: "Above the city" },
  CITY_APPROACH: { eyebrow: "Approaching", title: project.locationFull },
  TOWER_REVEAL: { eyebrow: `${project.architecture} · ${project.residences} residences`, title: "A single landmark tower" },
} as const;

/** Scenes 02 to 04: the flight. One small caption and a way out. */
export function FlightOverlay({ scene }: { scene: keyof typeof LINES }) {
  const skip = useScene((s) => s.skipIntro);
  const l = LINES[scene];
  return (
    <div className="absolute inset-0">
      <div className="absolute bottom-[max(2.2rem,env(safe-area-inset-bottom))] left-5 max-w-[16rem] sm:left-9 sm:max-w-none">
        <p className="eyebrow text-shadow">{l.eyebrow}</p>
        <p className="text-shadow mt-2 font-display text-xl uppercase tracking-[0.1em] sm:text-2xl">{l.title}</p>
      </div>
      <button type="button" onClick={skip} className="glass absolute bottom-[max(2rem,env(safe-area-inset-bottom))] right-5 flex h-10 items-center gap-2 rounded-full px-4 text-[0.58rem] uppercase tracking-[0.28em] sm:right-9">
        Skip <SkipForward size={13} strokeWidth={1.25} />
      </button>
    </div>
  );
}
