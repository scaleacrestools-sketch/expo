"use client";
import * as React from "react";
import { Moon, PhoneMissed, Database, ArrowRight, Clock, Check } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { problem } from "@/data/content";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";

function NightSkyline() {
  // Evening architectural illustration (original line/shape art), different composition from hero.
  return (
    <svg viewBox="0 0 320 150" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1630" /><stop offset="1" stopColor="#2a2446" /></linearGradient>
        <linearGradient id="nb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3c3659" /><stop offset="1" stopColor="#25203b" /></linearGradient>
      </defs>
      <rect width="320" height="150" fill="url(#nsky)" />
      <circle cx="262" cy="30" r="12" fill="#efe9ff" opacity="0.9" />
      <circle cx="258" cy="27" r="11" fill="#2a2446" opacity="0.95" />
      {[[20, 60, 42, 90], [70, 40, 56, 110], [136, 70, 36, 80], [182, 28, 60, 122], [252, 76, 48, 74]].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="url(#nb)" />
          {Array.from({ length: Math.floor(h / 12) }).map((_, r) =>
            Array.from({ length: Math.floor(w / 12) }).map((_, c) => (
              <rect key={`${r}-${c}`} x={x + 4 + c * 12} y={y + 5 + r * 12} width="6" height="5" fill={(r * 7 + c * 3 + i) % 4 === 0 ? "#f5dfae" : "#4b4468"} opacity={(r * 7 + c * 3 + i) % 4 === 0 ? 0.9 : 0.8} />
            )),
          )}
        </g>
      ))}
      <rect x="0" y="149" width="320" height="1" fill="#4b4468" />
    </svg>
  );
}

function LateNight({ t }: { t: number }) {
  const show = t > 1.2, sched = t > 3.2;
  return (
    <div className="relative h-[220px] overflow-hidden rounded-[12px] border border-line bg-dark">
      <NightSkyline />
      <div className={`absolute left-3 top-3 w-[220px] rounded-[10px] border border-line bg-white p-2.5 shadow-float transition-all duration-500 ${show ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}>
        <div className="flex items-center justify-between"><p className="text-[12px] font-medium text-ink">New enquiry · 11:42 PM</p><Moon size={12} className="text-ink-3" /></div>
        <p className="t-micro text-ink-2">Priya Nair · Green Meadows Plots · Meta Ads</p>
      </div>
      <div className={`absolute bottom-3 right-3 w-[220px] rounded-[10px] border border-[#d9d0ff] bg-white p-2.5 shadow-float transition-all duration-500 ${sched ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
        <p className="flex items-center gap-1.5 text-[12px] font-medium text-purple-deep"><Clock size={12} /> AI follow-up scheduled</p>
        <p className="t-micro text-ink-2">Call at 9:05 AM · within permitted hours</p>
      </div>
    </div>
  );
}

function DelayedFollowups({ t }: { t: number }) {
  const steps = [
    { label: "Enquiry received", time: "Mon 10:12", bad: false },
    { label: "No call back", time: "Mon – Wed", bad: true },
    { label: "Buyer visits competitor", time: "Thu", bad: true },
  ];
  const ai = [
    { label: "Enquiry received", time: "10:12" },
    { label: "AI call connected", time: "10:13" },
    { label: "Brochure on WhatsApp", time: "10:16" },
    { label: "Site visit booked", time: "10:18" },
  ];
  const n = Math.min(ai.length, Math.floor(t / 1.1));
  return (
    <div className="grid h-[220px] grid-cols-2 gap-3">
      <div className="rounded-[12px] border border-line bg-white p-3">
        <p className="t-micro mb-2 font-medium uppercase tracking-wide text-ink-3">Manual</p>
        <ol className="space-y-2.5">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-[12px]">
              <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${s.bad ? "bg-red-50 text-error" : "bg-app text-ink-2"}`}>{s.bad ? <PhoneMissed size={9} /> : <span className="h-1.5 w-1.5 rounded-full bg-ink-3" />}</span>
              <span><span className={s.bad ? "text-error" : "text-ink"}>{s.label}</span><br /><span className="text-ink-3">{s.time}</span></span>
            </li>
          ))}
        </ol>
      </div>
      <div className="rounded-[12px] border border-[#d9d0ff] bg-white p-3">
        <p className="t-micro mb-2 font-medium uppercase tracking-wide text-purple">Automated</p>
        <ol className="space-y-2.5">
          {ai.map((s, i) => (
            <li key={i} className={`flex items-start gap-2 text-[12px] transition-all duration-500 ${i < n ? "opacity-100 translate-x-0" : "opacity-25 -translate-x-1"}`}>
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-lavender-light text-purple"><Check size={9} /></span>
              <span><span className="text-ink">{s.label}</span><br /><span className="text-ink-3">{s.time}</span></span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function UnusedDatabase({ t }: { t: number }) {
  const rows = [["Ananya Iyer", "2023-08", "Lakeview"], ["Vikas Rao", "2023-11", "Skyline"], ["Sneha K.", "2024-01", "Skyline"], ["Arjun D.", "2024-02", "Lakeview"]];
  const phase = Math.floor(t / 1.6);
  return (
    <div className="h-[220px] overflow-hidden rounded-[12px] border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink"><Database size={12} className="text-ink-3" /> Leads · 1,240 records</p>
        <span className={`app-chip ${phase >= 1 ? "purple" : "grey"} transition-colors`}>{phase >= 1 ? "Reactivation campaign" : "Inactive 6+ months"}</span>
      </div>
      <table className="w-full text-[12px]">
        <thead><tr className="text-left text-ink-3"><th className="px-3 py-1.5 font-medium">Name</th><th className="py-1.5 font-medium">Last contact</th><th className="py-1.5 font-medium">Project</th><th className="py-1.5 pr-3 font-medium">Status</th></tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const on = phase >= 1 && i <= phase - 1;
            return (
              <tr key={i} className="border-t border-line-soft">
                <td className="px-3 py-2 text-ink">{r[0]}</td>
                <td className="py-2 text-ink-2">{r[1]}</td>
                <td className="py-2 text-ink-2">{r[2]}</td>
                <td className="py-2 pr-3"><span className={`app-chip transition-colors duration-500 ${on ? "green" : "grey"}`}>{on ? "AI call queued" : "Dormant"}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={`flex items-center gap-1 px-3 pt-2 text-[11.5px] text-purple transition-opacity ${phase >= 2 ? "opacity-100" : "opacity-0"}`}>Planned outreach · consent-aware <ArrowRight size={11} /></p>
    </div>
  );
}

export function Problem() {
  const ref = React.useRef<HTMLDivElement>(null);
  const t = useStoryTimeline(ref, { duration: 8, reducedAt: 7 });
  const visuals = [<LateNight key="a" t={t} />, <DelayedFollowups key="b" t={t} />, <UnusedDatabase key="c" t={t} />];
  const Icons = [Moon, PhoneMissed, Database];
  return (
    <Section id="problem" tone="cream" className="py-20 sm:py-28" >
      <SectionHeader eyebrow={problem.eyebrow} heading={problem.heading} description={problem.description} max="max-w-[720px]" />
      <div ref={ref} className="mt-12 grid gap-5 md:grid-cols-3">
        {problem.scenarios.map((sc, i) => {
          const Icon = Icons[i];
          return (
            <Reveal key={sc.title} delay={i * 0.08}>
              <article className="app-card h-full p-4 sm:p-5">
                {visuals[i]}
                <div className="mt-4 flex items-center gap-2"><Icon size={16} className="text-purple" /><h3 className="t-h4">{sc.title}</h3></div>
                <p className="t-small mt-2 text-ink-2">{sc.body}</p>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
