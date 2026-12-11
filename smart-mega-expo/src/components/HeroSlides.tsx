"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { images } from "@/data/images";
import type { ImageKey } from "@/lib/types";

/** Cross-fading hero backdrop with a slow zoom, as in the reference. First slide is the LCP image. */
export function HeroSlides({ slides }: { slides: ImageKey[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);
  return (
    <>
      <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden={slides.length > 1 ? undefined : true}>
        {slides.map((k, idx) => (
          <Image key={k} src={images[k].src} alt={idx === i ? images[k].alt : ""} fill sizes="100vw" priority={idx === 0} loading={idx === 0 ? undefined : "lazy"}
            className="object-cover transition-opacity duration-700" style={{ opacity: idx === i ? 1 : 0, animation: idx === i ? "hero-zoom 7s ease-out both" : undefined }} />
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute bottom-24 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 md:flex">
          {slides.map((k, idx) => (
            <button key={k} type="button" aria-label={`Show image ${idx + 1} of ${slides.length}`} aria-current={idx === i} onClick={() => { setI(idx); setPaused(true); }}
              className={`h-1 w-9 rounded-sm transition-colors ${idx === i ? "bg-yellow" : "bg-white/45 hover:bg-white/80"}`} />
          ))}
        </div>
      )}
    </>
  );
}
