"use client";
import * as React from "react";
import { Headphones } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { finalCta } from "@/data/content";
import { useModals } from "@/components/animations/Providers";

function SkylineLineArt() {
  return (
    <svg viewBox="0 0 1200 260" className="absolute inset-x-0 bottom-0 w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.22" /></linearGradient></defs>
      <g fill="none" stroke="url(#fade)" strokeWidth="1">
        {[[60, 120, 90, 140], [170, 60, 70, 200], [260, 150, 110, 110], [400, 30, 80, 230], [500, 100, 60, 160], [640, 70, 120, 190], [790, 140, 70, 120], [880, 50, 90, 210], [1000, 110, 80, 150], [1100, 90, 60, 170]].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} />
            {Array.from({ length: Math.floor(h / 18) }).map((_, r) => <line key={r} x1={x} x2={x + w} y1={y + 18 * (r + 1)} y2={y + 18 * (r + 1)} opacity="0.6" />)}
            {Array.from({ length: Math.floor(w / 22) }).map((_, c) => <line key={c} x1={x + 22 * (c + 1)} x2={x + 22 * (c + 1)} y1={y} y2={y + h} opacity="0.35" />)}
          </g>
        ))}
        <line x1="0" x2="1200" y1="259" y2="259" />
      </g>
    </svg>
  );
}

function VoiceWave() {
  const bars = 56;
  return (
    <div className="flex h-24 items-center justify-center gap-[5px]" aria-hidden>
      {Array.from({ length: bars }).map((_, i) => {
        const d = Math.abs(i - bars / 2) / (bars / 2);
        return <span key={i} className="wavebar w-[3px] rounded-full bg-[#9d84ff]" style={{ height: `${18 + (1 - d) * 70}%`, animationDelay: `${(i % 7) * 0.12}s`, opacity: 0.35 + (1 - d) * 0.6 }} />;
      })}
    </div>
  );
}

export function FinalCTA() {
  const { openDemo, openSampleCall } = useModals();
  return (
    <section id="cta" className="relative overflow-hidden bg-dark on-dark" data-testid="final-cta">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_100%,rgba(101,66,245,0.22),transparent)]" aria-hidden />
      <SkylineLineArt />
      <div className="container-x relative py-24 sm:py-32">
        <div className="mx-auto max-w-[720px] text-center">
          <VoiceWave />
          <p className="t-eyebrow mt-6">{finalCta.eyebrow}</p>
          <h2 className="t-h2 mt-3 text-white">{finalCta.heading}</h2>
          <p className="t-lead mt-4">{finalCta.description}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" variant="onDarkPrimary" onClick={openDemo} data-testid="cta-demo">{finalCta.primary}</Button>
            <Button size="lg" variant="onDark" onClick={openSampleCall}><Headphones size={15} /> {finalCta.secondary}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
