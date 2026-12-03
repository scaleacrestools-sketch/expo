"use client";
import * as React from "react";
import { Check } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { intelligence } from "@/data/content";
import { buyer } from "@/data/demo-data";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";
import { Avatar } from "@/components/product/cards";

const dialogue: { q: string; a: string; field: keyof typeof buyer.profile | null }[] = [
  { q: "Self-use or investment?", a: "Self-use, for my family.", field: "purpose" },
  { q: "Preferred location?", a: "North Bengaluru.", field: "location" },
  { q: "Required configuration?", a: "A 3 BHK.", field: "configuration" },
  { q: "What is your budget?", a: "Around ₹2 crore.", field: "budget" },
  { q: "Purchase timeline?", a: "Within six months.", field: "timeline" },
  { q: "Ready or under construction?", a: "Either, if possession is within a year.", field: null },
  { q: "Visited other properties?", a: "Two, in the same area.", field: null },
  { q: "Interested in a site visit?", a: "Yes, this weekend.", field: "siteVisit" },
  { q: "Other decision-makers?", a: "My wife will join the visit.", field: null },
  { q: "Working with another broker?", a: "No.", field: "category" },
];
const profileOrder: (keyof typeof buyer.profile)[] = ["configuration", "budget", "location", "purpose", "timeline", "siteVisit", "category"];
const labels: Record<string, string> = { configuration: "Configuration", budget: "Budget", location: "Location", purpose: "Purpose", timeline: "Purchase Timeline", siteVisit: "Site Visit", category: "Lead Category" };
const STEP = 2.2;

export function Intelligence() {
  const ref = React.useRef<HTMLDivElement>(null);
  const t = useStoryTimeline(ref, { duration: STEP * (dialogue.length + 1.5), reducedAt: STEP * dialogue.length });
  const idx = Math.min(dialogue.length, Math.floor(t / STEP));
  const filled = new Set(dialogue.slice(0, idx).map((d) => d.field).filter(Boolean));
  const listRef = React.useRef<HTMLOListElement>(null);
  React.useEffect(() => {
    const el = listRef.current; if (!el) return;
    el.scrollTo({ top: Math.max(0, (idx - 2) * 62), behavior: "smooth" });
  }, [idx]);

  return (
    <Section id="intelligence" tone="white" className="py-20 sm:py-28">
      <SectionHeader eyebrow={intelligence.eyebrow} heading={intelligence.heading} description={intelligence.description} max="max-w-[720px]" />
      <div ref={ref} className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="app-card overflow-hidden">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3"><Avatar size={28} /><div><p className="text-[13px] font-medium text-ink">{buyer.name}</p><p className="t-micro text-ink-3">AI qualification call · {buyer.project}</p></div><span className="app-chip green ml-auto">Live</span></div>
            <ol ref={listRef} className="max-h-[360px] space-y-2 overflow-hidden p-4" data-testid="intel-dialogue">
              {dialogue.map((d, i) => {
                const asked = i <= idx, answered = i < idx || (i === idx && (t - idx * STEP) > STEP * 0.5);
                return (
                  <li key={d.q} className={`transition-opacity duration-500 ${asked ? "opacity-100" : "opacity-25"}`}>
                    <p className="flex gap-2 text-[13px]"><span className="w-7 shrink-0 text-[10.5px] font-semibold uppercase text-purple">AI</span><span className="text-ink">{d.q}</span></p>
                    <p className={`mt-0.5 flex gap-2 text-[13px] transition-opacity duration-400 ${answered ? "opacity-100" : "opacity-0"}`}><span className="w-7 shrink-0 text-[10.5px] font-semibold uppercase text-ink-3">RM</span><span className="text-ink-2">{d.a}</span></p>
                  </li>
                );
              })}
            </ol>
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2" aria-label="Qualification questions">
            {intelligence.questions.map((q, i) => <li key={q} className={`flex items-center gap-2 text-[13.5px] transition-colors ${i < idx ? "text-ink" : "text-ink-3"}`}><span className={`flex h-4 w-4 items-center justify-center rounded-full ${i < idx ? "bg-purple text-white" : "bg-app-2"}`}>{i < idx && <Check size={10} />}</span>{q}</li>)}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <div className="app-card sticky top-24 p-4 sm:p-5" data-testid="buyer-profile">
            <div className="flex items-center justify-between"><p className="text-[13.5px] font-medium text-ink">Buyer profile</p><span className={`app-chip ${filled.has("category") ? "green" : "grey"}`}>{filled.has("category") ? "Qualified" : "In progress"}</span></div>
            <dl className="mt-3 divide-y divide-line-soft">
              {profileOrder.map((k) => {
                const on = filled.has(k);
                return (
                  <div key={k} className="flex items-center justify-between py-2.5 text-[13px]">
                    <dt className="text-ink-2">{labels[k]}</dt>
                    <dd className={`font-medium transition-all duration-500 ${on ? "text-ink translate-x-0 opacity-100" : "text-ink-3 translate-x-1 opacity-50"}`}>{on ? buyer.profile[k] : "—"}</dd>
                  </div>
                );
              })}
            </dl>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-app-2"><div className="h-full rounded-full bg-purple transition-[width] duration-700" style={{ width: `${(filled.size / profileOrder.length) * 100}%` }} /></div>
            <p className="t-micro mt-2 text-ink-3">Fields update as the conversation progresses · demonstration</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
