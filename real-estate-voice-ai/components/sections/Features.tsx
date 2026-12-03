"use client";
import * as React from "react";
import { PhoneIncoming, Check, FileText, Languages, CalendarDays, Database, Clock, RefreshCw, Gauge, Sparkles } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { features } from "@/data/content";
import { Waveform, Avatar } from "@/components/product/cards";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";
import { qualificationFields, slots } from "@/data/demo-data";

type V = { t: number };

const Calling = ({ t }: V) => (
  <div className="relative h-[150px]">
    <div className={`app-card absolute left-0 top-0 flex w-[220px] items-center gap-2.5 p-2.5 transition-all duration-500 ${t % 8 > 0.3 ? "opacity-100" : "opacity-0"}`}>
      <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-lavender-light text-purple"><PhoneIncoming size={13} /></span>
      <div><p className="text-[12px] font-medium text-ink">New enquiry · Meta Ads</p><p className="t-micro text-ink-3">Rohan Mehta · 3 BHK</p></div>
    </div>
    <div className={`app-card absolute bottom-0 right-0 w-[230px] p-2.5 transition-all duration-500 ${t % 8 > 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
      <div className="flex items-center justify-between"><p className="text-[12px] font-medium text-ink">Aria is calling</p><span className="app-chip green">Connected</span></div>
      <Waveform active={t % 8 > 3} className="mt-2" />
    </div>
  </div>
);

const Qualification = ({ t }: V) => {
  const n = Math.floor((t % 7) / 1.1);
  return (
    <ul className="space-y-1.5">
      {qualificationFields.map((f, i) => (
        <li key={f.key} className="flex items-center justify-between rounded-[7px] border border-line bg-white px-2.5 py-1.5 text-[12px]">
          <span className="text-ink-2">{f.label}</span>
          <span className={`flex items-center gap-1.5 font-medium transition-opacity duration-400 ${i < n ? "text-ink opacity-100" : "text-ink-3 opacity-100"}`}>{i < n ? <><Check size={11} className="text-success" />{f.value}</> : "…"}</span>
        </li>
      ))}
    </ul>
  );
};

const WhatsApp = ({ t }: V) => {
  const n = Math.floor((t % 9) / 2.2);
  return (
    <div className="rounded-[12px] bg-[#e6ddd4] p-2.5">
      <div className="space-y-1.5">
        <div className={`max-w-[85%] rounded-[8px] bg-white p-2 text-[11.5px] shadow-sm transition-opacity ${n >= 0 ? "opacity-100" : "opacity-0"}`}>
          Hi Rohan, thanks for speaking with us. Here is the Skyline Residences brochure.
          <div className="mt-1.5 flex items-center gap-2 rounded-[6px] bg-app p-1.5"><FileText size={13} className="text-purple" /><span className="text-[11px] text-ink">Skyline-Residences-Brochure.pdf</span></div>
        </div>
        <div className={`ml-auto max-w-[70%] rounded-[8px] bg-[#dcf8c6] p-2 text-[11.5px] transition-opacity duration-400 ${n >= 1 ? "opacity-100" : "opacity-0"}`}>Thank you! Looks good.</div>
        <div className={`max-w-[85%] rounded-[8px] bg-white p-2 text-[11.5px] shadow-sm transition-opacity duration-400 ${n >= 2 ? "opacity-100" : "opacity-0"}`}>Your site visit is confirmed for Sat 13, 11:00 AM. 📍 Location attached.</div>
      </div>
    </div>
  );
};

const Multilingual = ({ t }: V) => {
  const langs = ["English", "Hindi", "Hinglish", "Kannada"];
  const i = Math.floor((t % 8) / 2);
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">{langs.map((l, k) => <span key={l} className={`rounded-full border px-2.5 py-1 text-[12px] transition-colors ${k === i ? "border-purple bg-lavender-light text-purple-deep" : "border-line text-ink-2"}`}>{l}</span>)}</div>
      <div className="app-card mt-3 flex items-center gap-3 p-2.5"><Languages size={14} className="text-purple" /><Waveform active className="flex-1" bars={24} /><span className="t-micro text-ink-3">{langs[i]}</span></div>
      <p className="t-micro mt-2 text-ink-3">{["“Which configuration are you looking for?”", "“आप किस कॉन्फ़िगरेशन की तलाश कर रहे हैं?”", "“Aap kaunsa configuration dekh rahe hain?”", "“ನೀವು ಯಾವ ಕಾನ್ಫಿಗರೇಶನ್ ಹುಡುಕುತ್ತಿದ್ದೀರಿ?”"][i]}</p>
    </div>
  );
};

const Scheduling = ({ t }: V) => {
  const sel = Math.floor((t % 6) / 2);
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {slots.map((d, di) => (
        <div key={d.day} className="rounded-[8px] border border-line bg-white p-1.5">
          <p className="t-micro text-center text-ink-3">{d.day} {d.date}</p>
          {d.times.map((x, ti) => <div key={x} className={`mt-1 rounded-[5px] px-1 py-1 text-center text-[11px] transition-colors ${di === 1 && ti === 0 && sel >= 1 ? "bg-purple text-white" : di === sel && ti === 1 && sel !== 1 ? "bg-lavender-light text-purple-deep" : "bg-app text-ink-2"}`}>{x}</div>)}
        </div>
      ))}
      <p className="col-span-3 t-micro flex items-center gap-1 text-ink-3"><CalendarDays size={11} /> {sel >= 1 ? "Sat 13 · 11:00 AM booked · team notified" : "Checking availability…"}</p>
    </div>
  );
};

const Reactivation = ({ t }: V) => {
  const n = Math.floor((t % 7) / 1.4);
  const rows = ["Ananya Iyer", "Vikas Rao", "Sneha K.", "Arjun D."];
  return (
    <div className="app-card overflow-hidden">
      {rows.map((r, i) => <div key={r} className="flex items-center justify-between border-b border-line-soft px-2.5 py-1.5 text-[12px] last:border-0"><span className="flex items-center gap-2 text-ink"><Database size={11} className="text-ink-3" />{r}</span><span className={`app-chip transition-colors duration-500 ${i < n ? "purple" : "grey"}`}>{i < n ? "Re-engaged" : "Dormant"}</span></div>)}
    </div>
  );
};

const AlwaysOn = ({ t }: V) => {
  const items = [["11:42 PM", "Enquiry received", "Queued"], ["9:00 AM", "Calling window opens", "—"], ["9:05 AM", "AI call placed", "Connected"], ["9:08 AM", "Visit booked", "Done"]];
  const n = Math.floor((t % 8) / 1.7);
  return (
    <ol className="space-y-1.5">
      {items.map(([a, b, c], i) => <li key={a} className={`flex items-center gap-2 text-[12px] transition-opacity ${i <= n ? "opacity-100" : "opacity-60"}`}><Clock size={11} className="text-purple" /><span className="w-14 tnum text-ink-3">{a}</span><span className="flex-1 text-ink">{b}</span><span className="app-chip grey">{c}</span></li>)}
    </ol>
  );
};

const CRM = ({ t }: V) => {
  const synced = t % 6 > 2.5;
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <div className="app-card p-2.5 text-[11.5px]"><p className="font-medium text-ink">Call outcome</p><p className="text-ink-2">Qualified · Visit Sat 11 AM</p></div>
      <RefreshCw size={16} className={`text-purple ${synced ? "" : "animate-spin"}`} />
      <div className={`app-card p-2.5 text-[11.5px] transition-colors ${synced ? "border-success/40" : ""}`}><p className="font-medium text-ink">HubSpot record</p><p className="text-ink-2">{synced ? "Updated just now" : "Syncing…"}</p></div>
    </div>
  );
};

const Scoring = ({ t }: V) => {
  const score = Math.min(92, Math.floor(((t % 6) / 4) * 92));
  return (
    <div className="flex items-center gap-4">
      <div className="relative h-16 w-16"><svg viewBox="0 0 64 64" className="h-full w-full"><circle cx="32" cy="32" r="26" fill="none" stroke="#efeff2" strokeWidth="6" /><circle cx="32" cy="32" r="26" fill="none" stroke="#6542f5" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(score / 100) * 163} 163`} transform="rotate(-90 32 32)" /></svg><span className="absolute inset-0 flex items-center justify-center text-[14px] font-medium tnum text-ink">{score}</span></div>
      <ul className="space-y-1 text-[12px]">{[["Budget fit", "High"], ["Timeline", "6 months"], ["Intent", "Self-use"]].map(([k, v]) => <li key={k} className="flex gap-2"><span className="w-16 text-ink-3">{k}</span><span className="text-ink">{v}</span></li>)}</ul>
    </div>
  );
};

const Intelligence = ({ t }: V) => {
  const phase = t % 7 > 3;
  return (
    <div className="relative min-h-[104px]">
      <div className={`app-card absolute inset-x-0 top-0 p-2.5 text-[11.5px] text-ink-2 transition-all duration-500 ${phase ? "opacity-0 -translate-y-1" : "opacity-100"}`}>AI: Which configuration… Buyer: A 3 BHK… AI: Budget? Buyer: Around ₹2 crore… AI: Site visit? Buyer: Saturday works.</div>
      <div className={`app-card absolute inset-x-0 top-0 p-2.5 transition-all duration-500 ${phase ? "opacity-100" : "opacity-0 translate-y-1"}`}><p className="flex items-center gap-1.5 text-[12px] font-medium text-ink"><Sparkles size={12} className="text-purple" /> Summary</p><p className="text-[11.5px] text-ink-2">3 BHK · ₹2 Cr · self-use · 6 months · visit Sat 11 AM · intent high</p></div>
    </div>
  );
};

const visuals: Record<string, React.FC<V>> = { calling: Calling, qualification: Qualification, whatsapp: WhatsApp, multilingual: Multilingual, scheduling: Scheduling, reactivation: Reactivation, "always-on": AlwaysOn, crm: CRM, scoring: Scoring, intelligence: Intelligence };
const spans: Record<string, string> = { calling: "md:col-span-3 lg:col-span-5", qualification: "md:col-span-3 lg:col-span-3", whatsapp: "md:col-span-3 lg:col-span-4", multilingual: "md:col-span-3 lg:col-span-4", scheduling: "md:col-span-3 lg:col-span-4", reactivation: "md:col-span-3 lg:col-span-4", "always-on": "md:col-span-3 lg:col-span-3", crm: "md:col-span-3 lg:col-span-3", scoring: "md:col-span-3 lg:col-span-3", intelligence: "md:col-span-3 lg:col-span-3" };
const iconMap: Record<string, React.ElementType> = { calling: PhoneIncoming, qualification: Check, whatsapp: FileText, multilingual: Languages, scheduling: CalendarDays, reactivation: Database, "always-on": Clock, crm: RefreshCw, scoring: Gauge, intelligence: Sparkles };

export function Features() {
  const ref = React.useRef<HTMLDivElement>(null);
  const t = useStoryTimeline(ref, { duration: 72, reducedAt: 5 });
  return (
    <Section id="features" tone="white" className="py-20 sm:py-28">
      <SectionHeader eyebrow={features.eyebrow} heading={features.heading} max="max-w-[720px]" />
      <div ref={ref} className="mt-12 grid gap-4 md:grid-cols-6 lg:grid-cols-12" data-testid="features-grid">
        {features.items.map((f, i) => {
          const Vis = visuals[f.key];
          const Icon = iconMap[f.key];
          return (
            <Reveal key={f.key} delay={(i % 3) * 0.06} className={spans[f.key]}>
              <article className="app-card flex h-full flex-col p-4 transition-shadow duration-300 hover:shadow-float sm:p-5">
                <div className="mb-4 flex flex-1 items-center rounded-[10px] bg-app p-3">
                  <div className="w-full"><Vis t={t + i * 1.3} /></div>
                </div>
                <div className="flex items-center gap-2"><Icon size={15} className="text-purple" /><h3 className="t-h4">{f.title}</h3></div>
                <p className="t-small mt-1.5 text-ink-2">{f.body}</p>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
