"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { images } from "@/data/images";
import type { ImageKey } from "@/lib/types";

const INTERVAL = 2000; // as on the reference: 2s per slide, 0.7s cross-fade, 2.7s alternating zoom

/** Cross-fading hero backdrop with alternating slow zoom and progress-bar dots. First slide is the LCP image. */
export function HeroSlides({ slides }: { slides: ImageKey[] }) {
  const [i, setI] = useState(0);
  const [motion, setMotion] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMotion(true);
    let t: ReturnType<typeof setInterval> | undefined;
    const start = () => { clearInterval(t); t = setInterval(() => setI((x) => (x + 1) % slides.length), INTERVAL); };
    const onVis = () => (document.hidden ? clearInterval(t) : start());
    start(); document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", onVis); };
  }, [slides.length, tick]);
  return (
    <>
      <div className="hero-media absolute inset-0 -z-20 overflow-hidden">
        {slides.map((k, idx) => (
          <Image key={k} src={images[k].src} alt={idx === i ? images[k].alt : ""} fill sizes="100vw" priority={idx === 0} loading={idx === 0 ? undefined : "lazy"}
            className={`hero-slide object-cover ${idx === i ? `is-active ${motion ? (idx % 2 ? "zoom-out" : "zoom-in") : ""}` : ""}`} />
        ))}
      </div>
      {slides.length > 1 && (
        <div className="hero-dots" role="tablist" aria-label="Hero images">
          {slides.map((k, idx) => (
            <button key={`${k}-${idx === i ? i : "x"}`} type="button" role="tab" aria-label={`Show image ${idx + 1} of ${slides.length}`} aria-selected={idx === i} onClick={() => { setI(idx); setTick((x) => x + 1); }} />
          ))}
        </div>
      )}
    </>
  );
}
