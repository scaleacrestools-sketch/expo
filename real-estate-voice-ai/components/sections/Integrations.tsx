"use client";
import * as React from "react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { integrationsCopy } from "@/data/content";
import { sources, destinations, type Integration } from "@/data/integrations";
import { brandPaths } from "@/data/brand-icons";
import { BrandMark } from "@/components/ui/Logo";
import { brand } from "@/config/brand";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";

/** Brand icon: official simple-icons path where available (CC0), otherwise a typographic wordmark badge. */
export function BrandIcon({ k, name, size = 22 }: { k: string; name: string; size?: number }) {
  const p = brandPaths[k];
  if (p) return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d={p.path} fill={p.hex} /></svg>;
  const palette: Record<string, [string, string]> = { "99acres": ["#0b3a86", "#e8f0ff"], housing: ["#7c3aed", "#f1edff"], magicbricks: ["#d9222a", "#fdeeee"], salesforce: ["#00a1e0", "#e6f6fd"], webhooks: ["#17171b", "#f1f2f5"], scaletrack: ["#6542f5", "#f1edff"], forms: ["#0f766e", "#e6f7f5"] };
  const [fg, bg] = palette[k] ?? ["#17171b", "#f1f2f5"];
  return <span className="inline-flex h-[22px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[5px] px-1.5 text-[10px] font-semibold tracking-tight text-ink" style={{ background: bg }}><span className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: fg }} aria-hidden />{name.replace(" & API", "")}</span>;
}

export function IntegrationCard({ it, active, dark = true }: { it: Integration; active: boolean; dark?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 rounded-[10px] border px-3 py-2 transition-all duration-400 ${dark ? "bg-white" : "bg-white"} ${active ? "border-purple/60 shadow-[0_0_0_3px_rgba(101,66,245,0.15)]" : "border-line"}`} data-testid={`integration-${it.key}`}>
      <BrandIcon k={it.key} name={it.name} />
      <span className="whitespace-nowrap text-[12.5px] font-medium text-ink">{it.name}</span>
    </div>
  );
}

export function Integrations() {
  const ref = React.useRef<HTMLDivElement>(null);
  const t = useStoryTimeline(ref, { duration: 12, reducedAt: 4 });
  const pulse = Math.floor(t / 2) % 6;
  const W = 900, H = 420, cx = 450, cy = 210;
  const left = sources.map((s, i) => ({ ...s, x: 70, y: 40 + i * 68 }));
  const right = destinations.map((s, i) => ({ ...s, x: 830, y: 40 + i * 68 }));

  return (
    <Section id="integrations" tone="dark" className="py-20 sm:py-28">
      <SectionHeader eyebrow={integrationsCopy.eyebrow} heading={integrationsCopy.heading} description={integrationsCopy.description} max="max-w-[720px]" />
      <div ref={ref} className="mt-12">
        {/* Desktop */}
        <div className="relative hidden rounded-[18px] border border-white/10 bg-dark-2 p-4 md:block" data-testid="integrations-desktop">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Lead sources flowing into the AI platform and out to destinations">
            {left.map((n, i) => {
              const d = `M${n.x + 130},${n.y} C ${n.x + 240},${n.y} ${cx - 220},${cy} ${cx - 92},${cy}`;
              const on = i === pulse;
              return <g key={n.key}><path d={d} fill="none" stroke={on ? "#8e73ff" : "rgba(255,255,255,0.12)"} strokeWidth={on ? 1.5 : 1} />{on && <circle r="3" fill="#fff"><animateMotion dur="1.8s" repeatCount="indefinite" path={d} /></circle>}</g>;
            })}
            {right.map((n, i) => {
              const d = `M${cx + 92},${cy} C ${cx + 220},${cy} ${n.x - 240},${n.y} ${n.x - 130},${n.y}`;
              const on = (i + 3) % 6 === pulse;
              return <g key={n.key}><path d={d} fill="none" stroke={on ? "#8e73ff" : "rgba(255,255,255,0.12)"} strokeWidth={on ? 1.5 : 1} />{on && <circle r="3" fill="#fff"><animateMotion dur="1.8s" repeatCount="indefinite" path={d} /></circle>}</g>;
            })}
            {/* centre platform */}
            <g transform={`translate(${cx - 92},${cy - 40})`}>
              <rect width="184" height="80" rx="14" fill="#ffffff" />
              <foreignObject width="184" height="80"><div className="flex h-[80px] flex-col items-center justify-center gap-1"><BrandMark size={26} /><span className="text-[12.5px] font-medium text-ink">{brand.name} AI</span></div></foreignObject>
              <rect x="-6" y="-6" width="196" height="92" rx="18" fill="none" stroke="rgba(142,115,255,0.35)" strokeWidth="1" />
            </g>
            {[...left, ...right].map((n) => (
              <foreignObject key={n.key} x={n.x > cx ? n.x - 150 : n.x - 60} y={n.y - 20} width="210" height="40">
                <div className={`flex h-[40px] items-center ${n.x > cx ? "justify-end" : ""}`}><IntegrationCard it={n} active={(n.category === "source" ? left.findIndex((l) => l.key === n.key) : (right.findIndex((r) => r.key === n.key) + 3) % 6) === pulse} /></div>
              </foreignObject>
            ))}
            <text x={60} y={H - 10} fontSize="11" fill="rgba(255,255,255,0.45)">Lead sources</text>
            <text x={W - 60} y={H - 10} fontSize="11" fill="rgba(255,255,255,0.45)" textAnchor="end">Outcome destinations</text>
          </svg>
        </div>
        {/* Mobile vertical */}
        <div className="space-y-4 md:hidden" data-testid="integrations-mobile">
          <p className="t-micro uppercase tracking-wide text-white/50">Lead sources</p>
          <div className="grid grid-cols-2 gap-2">{sources.map((s, i) => <IntegrationCard key={s.key} it={s} active={i === pulse} />)}</div>
          <div className="flex justify-center"><svg width="20" height="36" viewBox="0 0 20 36" aria-hidden><path d="M10 0v28M4 22l6 6 6-6" stroke="#8e73ff" strokeWidth="1.5" fill="none" /></svg></div>
          <div className="mx-auto flex w-fit items-center gap-2 rounded-[12px] bg-white px-4 py-2.5"><BrandMark size={22} /><span className="text-[13px] font-medium text-ink">{brand.name} AI</span></div>
          <div className="flex justify-center"><svg width="20" height="36" viewBox="0 0 20 36" aria-hidden><path d="M10 0v28M4 22l6 6 6-6" stroke="#8e73ff" strokeWidth="1.5" fill="none" /></svg></div>
          <p className="t-micro uppercase tracking-wide text-white/50">Outcome destinations</p>
          <div className="grid grid-cols-2 gap-2">{destinations.map((s, i) => <IntegrationCard key={s.key} it={s} active={(i + 3) % 6 === pulse} />)}</div>
        </div>
        <p className="t-micro mt-6 max-w-[760px] text-white/45">{integrationsCopy.disclosure} Brand names and logos are trademarks of their respective owners and are shown for identification only.</p>
      </div>
    </Section>
  );
}
