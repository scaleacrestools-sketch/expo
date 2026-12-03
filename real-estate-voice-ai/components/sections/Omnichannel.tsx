"use client";
import * as React from "react";
import { PhoneCall, MessageCircle, Mail, MessageSquare, Database, CalendarDays, Users } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { omnichannel } from "@/data/content";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";

const nodes = [
  { key: "call", label: "AI Calling", Icon: PhoneCall, x: 90, y: 150, msg: "Call connected · requirements captured" },
  { key: "wa", label: "WhatsApp", Icon: MessageCircle, x: 300, y: 60, msg: "Brochure + location shared" },
  { key: "email", label: "Email", Icon: Mail, x: 300, y: 150, msg: "Visit summary emailed" },
  { key: "sms", label: "SMS", Icon: MessageSquare, x: 300, y: 240, msg: "Reminder 2h before visit" },
  { key: "crm", label: "CRM", Icon: Database, x: 520, y: 100, msg: "Lead → Visit booked" },
  { key: "cal", label: "Site Visit Calendar", Icon: CalendarDays, x: 520, y: 200, msg: "Sat 13 · 11:00 AM" },
  { key: "team", label: "Sales Team", Icon: Users, x: 740, y: 150, msg: "Assigned to Karan S." },
];
const edges: [string, string][] = [["call", "wa"], ["call", "email"], ["call", "sms"], ["wa", "crm"], ["email", "crm"], ["sms", "cal"], ["crm", "team"], ["cal", "team"]];
const order = ["call", "wa", "email", "sms", "crm", "cal", "team"];
const STEP = 2.4;

function pos(k: string) { return nodes.find((n) => n.key === k)!; }

export function Omnichannel() {
  const ref = React.useRef<HTMLDivElement>(null);
  const t = useStoryTimeline(ref, { duration: STEP * (order.length + 1), reducedAt: STEP * order.length });
  const idx = Math.min(order.length - 1, Math.floor(t / STEP));
  const activeSet = new Set(order.slice(0, idx + 1));
  const frac = (t - idx * STEP) / STEP;

  return (
    <Section id="omnichannel" tone="dark" className="border-t border-white/[0.06] py-20 sm:py-28">
      <SectionHeader eyebrow={omnichannel.eyebrow} heading={omnichannel.heading} description={omnichannel.description} max="max-w-[760px]" />
      <div ref={ref} className="mt-12">
        {/* Desktop horizontal workflow */}
        <div className="relative hidden rounded-[18px] border border-white/10 bg-dark-2 p-6 md:block" data-testid="omni-desktop">
          <svg viewBox="-20 0 870 300" className="w-full" role="img" aria-label="Connected communication workflow from AI call to sales team">
            <defs>
              <linearGradient id="edgeOn" x1="0" x2="1"><stop offset="0" stopColor="#6542f5" /><stop offset="1" stopColor="#a78bfa" /></linearGradient>
            </defs>
            {edges.map(([a, b]) => {
              const A = pos(a), B = pos(b);
              const on = activeSet.has(a) && activeSet.has(b);
              const d = `M${A.x + 70},${A.y} C ${A.x + 140},${A.y} ${B.x - 140},${B.y} ${B.x - 70},${B.y}`;
              return (
                <g key={`${a}-${b}`}>
                  <path d={d} fill="none" stroke={on ? "url(#edgeOn)" : "rgba(255,255,255,0.1)"} strokeWidth={on ? 1.6 : 1} />
                  {on && <circle r="3" fill="#fff"><animateMotion dur="2.2s" repeatCount="indefinite" path={d} /></circle>}
                </g>
              );
            })}
            {nodes.map((n) => {
              const on = activeSet.has(n.key);
              const current = order[idx] === n.key;
              return (
                <g key={n.key} transform={`translate(${n.x - 70},${n.y - 26})`} style={{ transition: "opacity 400ms" }} opacity={on ? 1 : 0.6}>
                  <rect width="140" height="52" rx="10" fill="#ffffff" stroke={current ? "#8e73ff" : "#e5e5e9"} strokeWidth={current ? 1.5 : 1} />
                  <foreignObject x="0" y="0" width="140" height="52">
                    <div className="flex h-[52px] items-center gap-2.5 px-3">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] ${on ? "bg-lavender-light text-purple" : "bg-app text-ink-3"}`}><n.Icon size={14} /></span>
                      <span className="text-[12px] font-medium leading-tight text-ink">{n.label}</span>
                    </div>
                  </foreignObject>
                  {current && (
                    <g transform="translate(-40,58)" opacity={Math.min(1, frac * 3)}>
                      <rect width="220" height="22" rx="6" fill="rgba(142,115,255,0.16)" stroke="rgba(142,115,255,0.35)" />
                      <text x="110" y="15" fontSize="10" fill="#d7ccff" textAnchor="middle">{n.msg}</text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile vertical workflow */}
        <ol className="relative space-y-3 md:hidden" data-testid="omni-mobile">
          {order.map((k, i) => {
            const n = pos(k);
            const on = activeSet.has(k);
            const current = order[idx] === k;
            return (
              <li key={k} className="relative flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-[9px] border transition-colors ${on ? "border-purple/40 bg-white text-purple" : "border-white/10 bg-white/5 text-white/40"}`}><n.Icon size={15} /></span>
                  {i < order.length - 1 && <span className={`mt-1 h-6 w-px ${on && activeSet.has(order[i + 1]) ? "bg-purple" : "bg-white/10"}`} />}
                </div>
                <div className={`flex-1 rounded-[10px] border p-3 transition-colors ${current ? "border-purple/40 bg-white/[0.06]" : "border-white/10 bg-white/[0.03]"}`}>
                  <p className={`text-[13.5px] font-medium ${on ? "text-white" : "text-white/50"}`}>{n.label}</p>
                  <p className="t-micro text-white/50">{n.msg}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}
