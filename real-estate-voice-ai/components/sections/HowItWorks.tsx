"use client";
import * as React from "react";
import { Upload, FileSpreadsheet, Globe, Webhook, Check, MessageCircle, CalendarCheck, UserCheck, Sliders } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { howItWorks } from "@/data/content";
import { CallCard, QualificationCard, SiteVisitCard } from "@/components/product/cards";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";

const AUTO = 5.5; // seconds per step when auto-playing

function Step1({ t }: { t: number }) {
  const sources = [["CSV upload", Upload], ["Meta Ads", Globe], ["Google Ads", Globe], ["Property portals", Globe], ["Website forms", FileSpreadsheet], ["API / Webhooks", Webhook]] as const;
  const n = Math.min(sources.length, Math.floor(t / 0.55));
  return (
    <div className="grid h-full grid-cols-1 items-center gap-3 p-4 sm:grid-cols-[1fr_auto_1.2fr] sm:p-6">
      <ul className="space-y-1.5">
        {sources.map(([l, I], i) => (
          <li key={l} className={`flex items-center gap-2 rounded-[8px] border border-line bg-white px-2.5 py-1.5 text-[12px] text-ink transition-all duration-500 ${i < n ? "opacity-100 translate-x-0" : "opacity-30 -translate-x-1"}`}><I size={12} className="text-purple" />{l}</li>
        ))}
      </ul>
      <svg width="48" height="200" viewBox="0 0 48 200" aria-hidden className="hidden sm:block">
        {sources.map((_, i) => <path key={i} d={`M0 ${18 + i * 33} C 24 ${18 + i * 33}, 24 100, 48 100`} fill="none" stroke={i < n ? "#6542f5" : "#e5e5e9"} strokeWidth="1.2" />)}
        <circle cx="48" cy="100" r="3" fill="#6542f5" />
      </svg>
      <div className="app-card overflow-hidden">
        <div className="border-b border-line px-3 py-2 text-[12px] font-medium text-ink">Lead database · {120 + n * 86} records</div>
        {["Rohan Mehta", "Ananya Iyer", "Vikas Rao", "Priya Nair", "Arjun Desai"].map((nme, i) => (
          <div key={nme} className={`flex items-center justify-between border-b border-line-soft px-3 py-1.5 text-[12px] last:border-0 transition-opacity duration-500 ${i < n ? "opacity-100" : "opacity-20"}`}><span className="text-ink">{nme}</span><span className="app-chip grey">{sources[Math.min(i, sources.length - 1)][0]}</span></div>
        ))}
      </div>
    </div>
  );
}

function Step2({ t }: { t: number }) {
  const n = Math.floor(t / 0.8);
  const fields = [["Project", "Skyline Residences · Tower B"], ["Price range", "₹1.8 Cr – ₹3.4 Cr"], ["Inventory", "3 BHK (18) · 4 BHK (6)"], ["Calling window", "9:00 AM – 7:00 PM IST"], ["Languages", "English · Hindi · Hinglish"]];
  return (
    <div className="grid h-full gap-4 p-4 sm:grid-cols-2 sm:p-6">
      <div className="app-card p-3">
        <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink"><Sliders size={13} className="text-purple" /> Campaign setup</p>
        <div className="mt-2 space-y-2">
          {fields.map(([l, v], i) => (
            <div key={l} className="text-[12px]"><p className="t-micro text-ink-3">{l}</p><div className={`mt-0.5 rounded-[6px] border px-2 py-1.5 transition-colors duration-500 ${i < n ? "border-line text-ink" : "border-line-soft text-ink-3"}`}>{i < n ? v : "—"}</div></div>
          ))}
        </div>
      </div>
      <div className="app-card p-3">
        <p className="text-[12.5px] font-medium text-ink">Qualifying questions</p>
        <ul className="mt-2 space-y-1.5 text-[12px]">
          {["Self-use or investment?", "Preferred location?", "Required configuration?", "What is your budget?", "Purchase timeline?", "Interested in a site visit?"].map((q, i) => (
            <li key={q} className={`flex items-center gap-2 transition-opacity duration-500 ${i < n + 1 ? "opacity-100" : "opacity-30"}`}><span className={`flex h-4 w-4 items-center justify-center rounded-[4px] border ${i < n + 1 ? "border-purple bg-purple text-white" : "border-line"}`}>{i < n + 1 && <Check size={10} />}</span><span className="text-ink">{q}</span></li>
          ))}
        </ul>
        <p className="t-micro mt-3 text-ink-3">Agent instructions · “Warm, concise. Never quote unapproved prices.”</p>
      </div>
    </div>
  );
}

const convo = [
  { speaker: "ai" as const, text: "Hi Rohan, Aria from Skyline Residences. Is this a good time?" },
  { speaker: "buyer" as const, text: "Yes, go ahead." },
  { speaker: "ai" as const, text: "Which configuration are you looking for?" },
  { speaker: "buyer" as const, text: "A 3 BHK, around two crore." },
];
function Step3({ t }: { t: number }) {
  const lines = Math.min(4, Math.floor(t / 1.1));
  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-6">
      <CallCard status={t < 0.8 ? "dialing" : "connected"} lines={lines} transcript={convo} className="!w-full max-w-[380px]" />
    </div>
  );
}

function Step4({ t }: { t: number }) {
  const n = Math.min(5, Math.floor(t / 0.9));
  return (
    <div className="grid h-full items-center gap-4 p-4 sm:grid-cols-[1fr_auto_1fr] sm:p-6">
      <div className="space-y-1.5">
        {["“A 3 BHK apartment”", "“Around two crore”", "“North Bengaluru, near the airport road”", "“For my family, self-use”", "“Within six months”"].map((q, i) => (
          <p key={q} className={`rounded-[8px] bg-app px-2.5 py-1.5 text-[12px] text-ink-2 transition-opacity duration-500 ${i < n ? "opacity-100" : "opacity-25"}`}>{q}</p>
        ))}
      </div>
      <svg width="40" height="120" viewBox="0 0 40 120" aria-hidden className="hidden sm:block">
        <path d="M0 60 H40" stroke="#6542f5" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M30 54 L40 60 L30 66" fill="none" stroke="#6542f5" strokeWidth="1.5" />
      </svg>
      <QualificationCard filled={n} className="!w-full" title="Structured CRM fields" />
    </div>
  );
}

function Step5({ t }: { t: number }) {
  const stage = (t < 1 ? 0 : t < 2.2 ? 1 : t < 3.4 ? 2 : 3) as 0 | 1 | 2 | 3;
  return (
    <div className="grid h-full items-center gap-4 p-4 sm:grid-cols-2 sm:p-6">
      <SiteVisitCard stage={stage} className="!w-full" />
      <div className="space-y-2">
        {[["CRM updated", "Lead status → Visit booked", CalendarCheck, 2.6], ["WhatsApp confirmation sent", "Location + brochure attached", MessageCircle, 3.6], ["Assigned to Karan S.", "Sales team notified", UserCheck, 4.4]].map(([h, b, I, at]) => {
          const Icon = I as typeof CalendarCheck;
          const on = t >= (at as number);
          return (
            <div key={h as string} className={`app-card flex items-center gap-3 p-3 transition-all duration-500 ${on ? "opacity-100 translate-y-0" : "opacity-30 translate-y-1"}`}>
              <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-lavender-light text-purple"><Icon size={14} /></span>
              <div><p className="text-[12.5px] font-medium text-ink">{h as string}</p><p className="t-micro text-ink-3">{b as string}</p></div>
              {on && <Check size={14} className="ml-auto text-success" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HowItWorks() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [manual, setManual] = React.useState<number | null>(null);
  const [manualAt, setManualAt] = React.useState(0);
  const t = useStoryTimeline(ref, { duration: AUTO * 5, reducedAt: AUTO * 4 + 5 });
  const autoStep = Math.min(4, Math.floor(t / AUTO));
  const step = manual ?? autoStep;
  const local = manual !== null ? Math.max(0, t - manualAt + (t < manualAt ? AUTO * 5 : 0)) : t - autoStep * AUTO;
  const select = (i: number) => { setManual(i); setManualAt(t); };
  // Release manual control after one cycle of a step
  React.useEffect(() => { if (manual !== null && local > AUTO * 1.6) setManual(null); }, [local, manual]);
  const visuals = [<Step1 key={0} t={local} />, <Step2 key={1} t={local} />, <Step3 key={2} t={local} />, <Step4 key={3} t={local} />, <Step5 key={4} t={local} />];

  return (
    <Section id="how-it-works" tone="white" className="py-20 sm:py-28">
      <SectionHeader eyebrow={howItWorks.eyebrow} heading={howItWorks.heading} />
      <div ref={ref} className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* Desktop: step selector + shared stage */}
        <ol className="hidden lg:col-span-5 lg:block" role="tablist" aria-label="Workflow steps">
          {howItWorks.steps.map((s, i) => {
            const active = i === step;
            return (
              <li key={s.n}>
                <button type="button" role="tab" aria-selected={active} onClick={() => select(i)} className={`group flex w-full gap-4 rounded-[12px] border px-4 py-3.5 text-left transition-colors ${active ? "border-line bg-app" : "border-transparent hover:bg-app/60"}`} data-testid={`step-${i + 1}`}>
                  <span className={`font-display text-[13px] font-medium tnum ${active ? "text-purple" : "text-ink-3"}`}>{s.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[15px] font-medium ${active ? "text-ink" : "text-ink-2"}`}>{s.title}</span>
                    <span className={`block overflow-hidden text-[13.5px] text-ink-2 transition-all duration-400 ${active ? "mt-1 max-h-24 opacity-100" : "max-h-0 opacity-0"}`}>{s.body}</span>
                    {active && manual === null && <span className="mt-2 block h-0.5 w-full overflow-hidden rounded bg-line"><span className="block h-full bg-purple" style={{ width: `${(local / AUTO) * 100}%` }} /></span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="hidden lg:col-span-7 lg:block">
          <div className="app-card h-[460px] overflow-hidden bg-app">{visuals[step]}</div>
        </div>

        {/* Mobile: vertical workflow with its own visual per step */}
        <ol className="space-y-6 lg:hidden" data-testid="hiw-mobile">
          {howItWorks.steps.map((s, i) => (
            <li key={s.n} className="relative pl-8">
              <span className="absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-purple text-[11px] font-medium text-white">{i + 1}</span>
              {i < 4 && <span className="absolute left-[11px] top-7 h-[calc(100%-4px)] w-px bg-line" />}
              <h3 className="text-[16px] font-medium text-ink">{s.title}</h3>
              <p className="t-small mt-1 text-ink-2">{s.body}</p>
              <div className="app-card mt-3 overflow-hidden bg-app">{React.cloneElement(visuals[i], { t: i === autoStep ? local : AUTO * 0.9 })}</div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
