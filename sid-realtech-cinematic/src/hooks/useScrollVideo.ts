"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { registerGsap } from "@/lib/animations";
import type { PlaybackMode } from "./useDeviceVideo";

interface Options {
  sectionRef: RefObject<HTMLElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
  mode: PlaybackMode;
  /** Changes whenever a different video file is attached. */
  sourceKey: string | null;
  /** Called with scroll progress 0..1 on every update. */
  onProgress?: (p: number) => void;
  /** Called with true once the scroll position reaches the scene's start, false when scrolled back above it. */
  onReached?: (reached: boolean) => void;
}

const SLOW_SEEK_MS = 220; // average seek latency above which scrubbing feels broken
const SEEK_SAMPLES = 6;

/**
 * Maps the scroll progress of `sectionRef` to `videoRef.currentTime`.
 *
 * - Uses one ScrollTrigger per scene (killed on unmount / source change).
 * - Smooths the target time with requestAnimationFrame, issuing a new seek only
 *   after the previous one completes, so forward and reverse scrolling stay fluid.
 * - Measures seek latency; on devices that cannot seek quickly it degrades to
 *   muted looped playback while the scene is on screen.
 */
export function useScrollVideo({ sectionRef, videoRef, mode, sourceKey, onProgress, onReached }: Options) {
  const [effectiveMode, setEffectiveMode] = useState<PlaybackMode>(mode);
  const progressCb = useRef(onProgress);
  progressCb.current = onProgress;
  const reachedCb = useRef(onReached);
  reachedCb.current = onReached;

  useEffect(() => setEffectiveMode(mode), [mode, sourceKey]);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section) return;
    const { ScrollTrigger } = registerGsap();

    let target = 0;
    let shown = 0;
    let raf = 0;
    let seekStart = 0;
    const latencies: number[] = [];
    let primed = false;

    const prime = () => {
      // iOS Safari only renders seeked frames after the element has played once.
      if (!video || primed) return;
      primed = true;
      const p = video.play();
      if (p) p.then(() => effectiveMode === "scrub" && video.pause()).catch(() => undefined);
    };

    const onSeeked = () => {
      if (!seekStart) return;
      latencies.push(performance.now() - seekStart);
      seekStart = 0;
      if (latencies.length > SEEK_SAMPLES) latencies.shift();
      if (latencies.length === SEEK_SAMPLES) {
        const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
        if (avg > SLOW_SEEK_MS) setEffectiveMode("autoplay");
      }
    };

    const tick = () => {
      raf = 0;
      if (!video || effectiveMode !== "scrub" || !video.duration) return;
      shown += (target - shown) * 0.22;
      if (Math.abs(target - shown) < 0.002) shown = target;
      const t = Math.min(video.duration - 0.05, Math.max(0, shown * video.duration));
      if (!video.seeking && Math.abs(video.currentTime - t) > 1 / 60) {
        seekStart = performance.now();
        video.currentTime = t;
      }
      if (shown !== target) raf = requestAnimationFrame(tick);
    };

    video?.addEventListener("seeked", onSeeked);
    video?.addEventListener("loadedmetadata", prime);
    if (video && video.readyState >= 1) prime();

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        target = self.progress;
        progressCb.current?.(self.progress);
        if (!raf) raf = requestAnimationFrame(tick);
      },
      onEnter: () => reachedCb.current?.(true),
      onLeaveBack: () => reachedCb.current?.(false),
      onToggle: (self) => {
        if (!video || effectiveMode !== "autoplay") return;
        if (self.isActive) video.play().catch(() => undefined);
        else video.pause();
      },
    });
    // Sync initial state when the page loads mid-scroll (e.g. via an anchor link).
    target = shown = trigger.progress;
    reachedCb.current?.(trigger.progress > 0 || trigger.isActive);
    progressCb.current?.(trigger.progress);

    if (video && effectiveMode === "autoplay") {
      video.loop = true;
      if (trigger.isActive) video.play().catch(() => undefined);
    }

    return () => {
      cancelAnimationFrame(raf);
      trigger.kill();
      video?.removeEventListener("seeked", onSeeked);
      video?.removeEventListener("loadedmetadata", prime);
    };
  }, [sectionRef, videoRef, effectiveMode, sourceKey]);

  return effectiveMode;
}
