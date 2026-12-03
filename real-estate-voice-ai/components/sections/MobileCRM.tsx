"use client";
import * as React from "react";
import { Home, Users, PhoneCall, CalendarDays, Bell, ChevronLeft, MapPin, UserCheck } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { mobile } from "@/data/content";
import { metrics, leadRows, buyer, activity } from "@/data/demo-data";
import { useStoryTimeline } from "@/components/animations/useStoryTimeline";
import { Avatar } from "@/components/product/cards";
import { BrandMark } from "@/components/ui/Logo";

function StatusBar() {
  return <div className="flex items-center justify-between px-4 pt-2.5 text-[10px] font-medium text-ink"><span>9:41</span><span className="h-4 w-14 rounded-full bg-ink" /><span>●●●</span></div>;
}

function Screen1({ t }: { t: number }) {
  const notify = t % 10 > 3 && t % 10 < 7.5;
  return (
    <div className="relative flex h-full flex-col bg-app text-ink">
      <StatusBar />
      <div className="flex items-center justify-between px-3.5 pb-2 pt-2"><div className="flex items-center gap-1.5"><BrandMark size={18} /><span className="text-[12px] font-medium">Dashboard</span></div><Bell size={14} className="text-ink-2" /></div>
      <div className="grid grid-cols-2 gap-1.5 px-3">
        {metrics.map((m) => <div key={m.label} className="rounded-[8px] border border-line bg-white p-2"><p className="text-[9.5px] text-ink-3">{m.label}</p><p className="text-[14px] font-medium tnum">{m.display}</p></div>)}
      </div>
      <div className="px-3 pt-2.5"><p className="text-[10.5px] font-medium text-ink-2">New leads</p>
        <div className="mt-1 overflow-hidden rounded-[8px] border border-line bg-white">
          {leadRows.slice(0, 3).map((r) => <div key={r.name} className="flex items-center gap-2 border-b border-line-soft px-2 py-1.5 last:border-0"><Avatar initials={r.name.split(" ").map((x) => x[0]).join("")} size={20} /><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-medium">{r.name}</p><p className="truncate text-[9.5px] text-ink-3">{r.project} · {r.config}</p></div><span className="app-chip grey !text-[9px]">{r.status}</span></div>)}
        </div>
      </div>
      <div className="px-3 pt-2.5"><p className="text-[10.5px] font-medium text-ink-2">Recent activity</p>
        <ul className="mt-1 space-y-1">{activity.slice(0, 3).map((a) => <li key={a.t} className="flex items-center gap-1.5 text-[10px]"><span className="h-1.5 w-1.5 rounded-full bg-purple" /><span className="truncate text-ink">{a.text}</span></li>)}</ul>
      </div>
      <div className={`absolute left-3 right-3 top-9 flex items-center gap-2 rounded-[10px] border border-line bg-white p-2 shadow-float transition-all duration-500 ${notify ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"}`}><span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-lavender-light text-purple"><PhoneCall size={11} /></span><div className="min-w-0"><p className="text-[10.5px] font-medium">Call completed · Rohan Mehta</p><p className="text-[9.5px] text-ink-3">Qualified · visit requested</p></div></div>
      <nav className="mt-auto flex items-center justify-around border-t border-line bg-white px-2 py-2 text-[9px] text-ink-3">{[["Home", Home, true], ["Leads", Users, false], ["Calls", PhoneCall, false], ["Visits", CalendarDays, false]].map(([l, I, on]) => { const Icon = I as typeof Home; return <span key={l as string} className={`flex flex-col items-center gap-0.5 ${on ? "text-purple" : ""}`}><Icon size={14} />{l as string}</span>; })}</nav>
    </div>
  );
}

function Screen2({ t }: { t: number }) {
  const assigned = t % 10 > 5;
  return (
    <div className="flex h-full flex-col bg-white text-ink">
      <StatusBar />
      <div className="flex items-center gap-2 px-3 pb-2 pt-2"><ChevronLeft size={14} className="text-ink-2" /><span className="text-[12px] font-medium">Buyer profile</span></div>
      <div className="flex items-center gap-2.5 px-3.5"><Avatar size={34} /><div><p className="text-[12.5px] font-medium">{buyer.name}</p><p className="text-[10px] text-ink-3">{buyer.project} · {buyer.source}</p></div><span className="app-chip green ml-auto !text-[9px]">Qualified</span></div>
      <div className="mx-3 mt-2.5 rounded-[8px] border border-line bg-app p-2">
        <p className="text-[9.5px] font-medium text-ink-3">Property preferences</p>
        <dl className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1 text-[10.5px]">{[["Config", buyer.profile.configuration], ["Budget", buyer.profile.budget], ["Location", buyer.profile.location], ["Timeline", buyer.profile.timeline]].map(([k, v]) => <div key={k}><dt className="text-ink-3">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
      </div>
      <div className="mx-3 mt-2 rounded-[8px] border border-line p-2"><p className="flex items-center gap-1 text-[9.5px] font-medium text-ink-3"><CalendarDays size={10} /> Site visit</p><p className="text-[10.5px] font-medium">Sat 13 · 11:00 AM</p><p className="flex items-center gap-1 text-[9.5px] text-ink-3"><MapPin size={9} /> Skyline Residences sales office</p></div>
      <div className="mx-3 mt-2 rounded-[8px] border border-line p-2"><p className="text-[9.5px] font-medium text-ink-3">Follow-up reminders</p><ul className="mt-0.5 space-y-0.5 text-[10.5px]"><li>• Pre-visit call · Fri 6:00 PM</li><li>• Post-visit WhatsApp · Sat 2:00 PM</li></ul></div>
      <div className={`mx-3 mt-2 flex items-center gap-2 rounded-[8px] border p-2 transition-colors duration-500 ${assigned ? "border-purple/40 bg-lavender-light" : "border-line"}`}><UserCheck size={12} className="text-purple" /><div><p className="text-[9.5px] text-ink-3">Sales executive</p><p className="text-[10.5px] font-medium">{assigned ? "Karan S. · assigned" : "Assigning…"}</p></div></div>
      <div className="mt-auto flex gap-2 px-3 pb-3"><span className="flex-1 rounded-[7px] bg-ink py-1.5 text-center text-[10.5px] font-medium text-white">Call</span><span className="flex-1 rounded-[7px] border border-line py-1.5 text-center text-[10.5px] font-medium">WhatsApp</span></div>
    </div>
  );
}

export function MobileCRM() {
  const ref = React.useRef<HTMLDivElement>(null);
  const t = useStoryTimeline(ref, { duration: 20, reducedAt: 6 });
  const showSecond = t % 20 >= 10;
  return (
    <Section id="mobile" tone="app" className="py-20 sm:py-28">
      <div ref={ref} className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader eyebrow={mobile.eyebrow} heading={mobile.heading} description={mobile.description} />
          <span className="app-chip amber mt-6">Product preview · mobile app coming soon</span>
          <ul className="mt-6 space-y-2 text-[14px] text-ink-2">
            {["Dashboard overview with new leads, qualified buyers and call history", "Buyer profiles with property preferences and lead status", "Site visit calendar, follow-up reminders and sales executive assignment"].map((x) => <li key={x} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple" />{x}</li>)}
          </ul>
        </div>
        <div className="flex items-end justify-center gap-6 lg:col-span-7" data-testid="mobile-phones">
          <div className="phone-frame hidden sm:block"><div className="phone-screen"><Screen1 t={t} /></div></div>
          <div className="phone-frame sm:translate-y-6"><div className="phone-screen">
            <div className={`absolute inset-0 transition-all duration-700 ${showSecond ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0 pointer-events-none"}`}><Screen2 t={t} /></div>
            <div className={`absolute inset-0 transition-all duration-700 ${showSecond ? "-translate-x-6 opacity-0 pointer-events-none" : "translate-x-0 opacity-100"} sm:hidden`}><Screen1 t={t} /></div>
            <div className={`absolute inset-0 hidden transition-all duration-700 sm:block ${showSecond ? "opacity-0 pointer-events-none" : "opacity-100"}`}><Screen2 t={t + 7} /></div>
          </div></div>
        </div>
      </div>
    </Section>
  );
}
