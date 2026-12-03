"use client";
import * as React from "react";
import { Section, SectionHeader, DemoLabel } from "@/components/ui/Section";
import { funnel } from "@/data/content";
import { funnelDemo } from "@/data/demo-data";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";
import { Users, PhoneCall, BadgeCheck, CalendarCheck } from "lucide-react";

const icons = [Users, PhoneCall, BadgeCheck, CalendarCheck];

export function Funnel() {
  const ref = React.useRef<HTMLDivElement>(null);
  const t = useStoryTimeline(ref, { duration: 14, reducedAt: 12 });
  const [hover, setHover] = React.useState<number | null>(null);
  const stage = Math.min(3, Math.floor(t / 2.2));
  const active = hover ?? stage;
  const progress = Math.min(1, t / 9);

  return (
    <Section id="funnel" tone="white" className="py-20 sm:py-28">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <SectionHeader eyebrow={funnel.eyebrow} heading={funnel.heading} description={funnel.description} />
          <ol className="mt-8 space-y-1.5" data-testid="funnel-stages">
            {funnel.stages.map((s, i) => {
              const Icon = icons[i];
              const on = i <= active;
              return (
                <li key={s}>
                  <button type="button" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} className={`flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left transition-colors ${i === active ? "border-purple/40 bg-lavender-light" : "border-transparent hover:bg-app"}`}>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-[8px] ${on ? "bg-purple text-white" : "bg-app text-ink-3"}`}><Icon size={15} /></span>
                    <span className={`text-sm font-medium ${on ? "text-ink" : "text-ink-3"}`}>{s}</span>
                    <span className="ml-auto t-micro tnum text-ink-3">{funnelDemo.ai[i]}%</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="t-micro mt-4 text-ink-3">Illustrative demonstration of the workflow. Percentages are relative stage counts in a sample, not measured results.</p>
        </div>

        <div ref={ref} className="lg:col-span-8">
          <div className="app-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-[13px] font-medium text-ink">Pipeline progression</p>
              <DemoLabel>Demonstration data</DemoLabel>
            </div>
            <div className="p-4 sm:p-6">
              <svg viewBox="0 0 760 300" className="w-full" role="img" aria-label="Animated pipeline comparing traditional and AI-assisted workflows">
                <defs>
                  <linearGradient id="fg" x1="0" x2="1"><stop offset="0" stopColor="#6542f5" /><stop offset="1" stopColor="#a78bfa" /></linearGradient>
                </defs>
                {funnel.stages.map((s, i) => {
                  const x = 40 + i * 226;
                  return (
                    <g key={s}>
                      <text x={x} y={24} fontSize="12" fill={i <= active ? "#17171b" : "#8f8f98"} fontWeight={500} textAnchor={i === 3 ? "end" : "start"}>{s}</text>
                      <line x1={x} x2={x} y1={34} y2={262} stroke="#efeff2" strokeDasharray="2 4" />
                    </g>
                  );
                })}
                {/* traditional */}
                <text x={40} y={70} fontSize="11" fill="#8f8f98">Traditional workflow</text>
                <polyline points={funnelDemo.traditional.map((v, i) => `${40 + i * 226},${120 - v * 0.42}`).join(" ")} fill="none" stroke="#c6c6cc" strokeWidth="2" strokeDasharray={`${progress * 760} 760`} />
                {funnelDemo.traditional.map((v, i) => (
                  <g key={i} opacity={i <= active ? 1 : 0.35}>
                    <circle cx={40 + i * 226} cy={120 - v * 0.42} r="5" fill="#fff" stroke="#9c9ca5" strokeWidth="2" />
                    <text x={40 + i * 226 + (i === 3 ? -10 : 10)} y={124 - v * 0.42} fontSize="11" fill="#62626b" textAnchor={i === 3 ? "end" : "start"}>{v}</text>
                  </g>
                ))}
                {/* AI */}
                <text x={40} y={168} fontSize="11" fill="#6542f5">AI-assisted workflow</text>
                <polyline points={funnelDemo.ai.map((v, i) => `${40 + i * 226},${252 - v * 0.75}`).join(" ")} fill="none" stroke="url(#fg)" strokeWidth="2.5" strokeDasharray={`${progress * 760} 760`} />
                {funnelDemo.ai.map((v, i) => (
                  <g key={i} opacity={i <= active ? 1 : 0.3}>
                    <circle cx={40 + i * 226} cy={252 - v * 0.75} r="6" fill="#6542f5" />
                    <circle cx={40 + i * 226} cy={252 - v * 0.75} r={i === active ? 12 : 0} fill="#6542f5" opacity="0.15" />
                    <text x={40 + i * 226 + (i === 3 ? -12 : 12)} y={256 - v * 0.75} fontSize="11" fill="#17171b" fontWeight={500} textAnchor={i === 3 ? "end" : "start"}>{v}</text>
                  </g>
                ))}
                {/* moving marker along AI path */}
                {(() => {
                  const i = Math.min(2, Math.floor((progress * 3)));
                  const f = progress * 3 - i;
                  const x = 40 + (i + f) * 226;
                  const y = 252 - (funnelDemo.ai[i] + (funnelDemo.ai[i + 1] - funnelDemo.ai[i]) * f) * 0.75;
                  return progress < 1 ? <circle cx={x} cy={y} r="4" fill="#fff" stroke="#6542f5" strokeWidth="2" /> : null;
                })()}
                <text x={720} y={290} fontSize="10" fill="#8f8f98" textAnchor="end">Relative counts per 100 new leads · illustrative</text>
              </svg>
            </div>
            {/* Stage detail cards */}
            <div className="grid gap-3 border-t border-line p-4 sm:grid-cols-4 sm:p-5">
              {[
                ["Lead captured", "Meta Ads · Website form · Portal"],
                ["AI call within minutes", "Permitted hours · consent-aware"],
                ["Profile structured", "Budget · configuration · timeline"],
                ["Visit on calendar", "WhatsApp confirmation · CRM updated"],
              ].map(([h, b], i) => (
                <div key={h} className={`rounded-[10px] border p-3 transition-colors duration-500 ${i === active ? "border-purple/40 bg-lavender-light" : "border-line"}`}>
                  <p className="text-[12.5px] font-medium text-ink">{h}</p>
                  <p className="t-micro text-ink-2">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
