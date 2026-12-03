"use client";
import * as React from "react";

/**
 * Runs a looping timeline and reports the elapsed time (in seconds) while the host element is on
 * screen. Pauses off-screen and when the tab is hidden. With prefers-reduced-motion the timeline
 * is frozen at `reducedAt` so the final state is shown statically.
 */
export function useStoryTimeline(ref: React.RefObject<HTMLElement | null>, { duration, reducedAt, paused = false }: { duration: number; reducedAt: number; paused?: boolean }) {
  const [t, setT] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setT(reducedAt); return; }
    let visible = false;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      if (!visible || paused || document.hidden) { last = now; raf = requestAnimationFrame(tick); return; }
      acc += (now - last) / 1000;
      last = now;
      if (acc >= duration) acc = 0;
      setT(acc);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.15 });
    io.observe(el);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [ref, duration, reducedAt, paused]);
  return t;
}
