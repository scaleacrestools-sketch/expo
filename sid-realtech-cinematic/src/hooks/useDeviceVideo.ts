"use client";

import { useEffect, useState } from "react";
import { MOBILE_QUERY, type VideoVariant } from "@/lib/assets";
import { isLowBandwidth, prefersReducedMotion } from "@/lib/animations";

/**
 * scrub    – video time follows scroll (default)
 * autoplay – video plays muted in a loop while visible (fallback for slow seeking)
 * poster   – still poster only (reduced motion, data saver, or video failure)
 */
export type PlaybackMode = "scrub" | "autoplay" | "poster";

export interface DeviceVideo {
  /** null until mounted, so the server never chooses (and the browser never downloads) a variant. */
  variant: VideoVariant | null;
  mode: PlaybackMode;
}

function read(): DeviceVideo {
  const variant: VideoVariant = window.matchMedia(MOBILE_QUERY).matches ? "mobile" : "desktop";
  const mode: PlaybackMode = prefersReducedMotion() || isLowBandwidth() ? "poster" : "scrub";
  return { variant, mode };
}

export function useDeviceVideo(): DeviceVideo {
  const [state, setState] = useState<DeviceVideo>({ variant: null, mode: "scrub" });

  useEffect(() => {
    setState(read());
    const mq = window.matchMedia(MOBILE_QUERY);
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Only switch variant on a real layout change (rotation / window resize across the breakpoint).
    const onChange = () => setState(read());
    mq.addEventListener("change", onChange);
    rm.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      rm.removeEventListener("change", onChange);
    };
  }, []);

  return state;
}
