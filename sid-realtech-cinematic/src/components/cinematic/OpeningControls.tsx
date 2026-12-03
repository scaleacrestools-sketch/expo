"use client";

import { ArrowDown } from "lucide-react";
import { scrollToAnchor } from "@/lib/animations";

/** Explore control, scroll cue and Skip Intro for the opening scene. */
export function OpeningControls() {
  return (
    <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between px-5 pb-14 sm:px-10 sm:pb-6 lg:px-20">
      <button type="button" className="btn-outline" onClick={() => scrollToAnchor("explore")}>
        Explore
      </button>
      <span className="scroll-cue hidden flex-col items-center gap-2 text-[0.65rem] uppercase tracking-[0.3em] text-cream/70 sm:flex" aria-hidden>
        Scroll
        <ArrowDown size={16} strokeWidth={1.25} />
      </span>
      <button
        type="button"
        className="mb-6 text-[0.7rem] uppercase tracking-[0.3em] text-cream/80 underline-offset-8 hover:text-cream hover:underline sm:mb-8"
        onClick={() => scrollToAnchor("architecture")}
      >
        Skip intro
      </button>
    </div>
  );
}
