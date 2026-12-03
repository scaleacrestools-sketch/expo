"use client";
import * as React from "react";
import { LayoutDashboard, Users, Megaphone, PhoneCall, CalendarDays, Settings, Search, ChevronDown, Bell, Filter, Download, Sparkles, ArrowUpRight } from "lucide-react";
import { brand } from "@/config/brand";
import { metrics, campaignTable, leadRows, callSeries, activity, slots } from "@/data/demo-data";
import { BrandMark } from "@/components/ui/Logo";
import { CampaignChart, CallBars, Donut } from "@/components/charts/charts";

export const screens = ["Overview", "Lead Management", "Campaigns", "Call Intelligence", "Site Visits"] as const;
export type Screen = (typeof screens)[number];
const navIcons = [LayoutDashboard, Users, Megaphone, PhoneCall, CalendarDays];

export function DashboardShell({ screen, onScreen, children, title }: { screen: Screen; onScreen?: (s: Screen) => void; children: React.ReactNode; title?: string }) {
  return (
    <div className="app-card flex min-h-[520px] overflow-hidden text-[13px]" data-testid="dashboard">
      <DashboardSidebar screen={screen} onScreen={onScreen} />
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <DashboardHeader title={title ?? screen} />
        <div className="flex-1 bg-app p-4">{children}</div>
      </div>
    </div>
  );
}

export function DashboardSidebar({ screen, onScreen }: { screen: Screen; onScreen?: (s: Screen) => void }) {
  return (
    <aside className="hidden w-[196px] shrink-0 flex-col border-r border-line bg-white sm:flex">
      <div className="flex items-center gap-2 border-b border-line px-3 py-3">
        <BrandMark size={22} />
        <span className="truncate text-[12.5px] font-medium text-ink">{brand.name}</span>
        <ChevronDown size={12} className="ml-auto text-ink-3" />
      </div>
      <div className="px-3 pt-3">
        <div className="flex items-center gap-2 rounded-[7px] border border-line bg-app px-2 py-1.5 text-[12px] text-ink-3"><Search size={12} /> Search <kbd className="ml-auto rounded border border-line bg-white px-1 text-[10px]">⌘K</kbd></div>
      </div>
      <nav className="mt-3 flex flex-col gap-0.5 px-2">
        {screens.map((s, i) => {
          const Icon = navIcons[i];
          const active = s === screen;
          return (
            <button key={s} type="button" onClick={() => onScreen?.(s)} className={`flex items-center gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12.5px] ${active ? "bg-lavender-light font-medium text-purple-deep" : "text-ink-2 hover:bg-app"}`}>
              <Icon size={14} /> {s}
            </button>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-line px-2 py-2">
        <div className="flex items-center gap-2 rounded-[7px] px-2 py-1.5 text-[12.5px] text-ink-2"><Settings size={14} /> Settings</div>
      </div>
    </aside>
  );
}

export function DashboardHeader({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
      <p className="text-[13.5px] font-medium text-ink">{title}</p>
      <span className="t-micro text-ink-3">· Skyline Residences</span>
      <div className="ml-auto flex items-center gap-1.5">
        <span className="hidden items-center gap-1 rounded-[7px] border border-line px-2 py-1 text-[12px] text-ink-2 sm:flex">All campaigns <ChevronDown size={12} /></span>
        <span className="flex items-center gap-1 rounded-[7px] border border-line px-2 py-1 text-[12px] text-ink-2"><CalendarDays size={12} /> Last 30 days <ChevronDown size={12} /></span>
        <span className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-line text-ink-2"><Bell size={13} /></span>
      </div>
    </div>
  );
}

export function MetricCard({ label, value, delta, i = 0, animate = true }: { label: string; value: string; delta: string; i?: number; animate?: boolean }) {
  return (
    <div className="app-card p-3" style={{ animation: animate ? `riseIn 500ms ${i * 80}ms both` : undefined }}>
      <p className="t-micro text-ink-2">{label}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <p className="font-display text-[22px] font-medium tracking-[-0.02em] text-ink tnum">{value}</p>
        <span className="flex items-center text-[11px] font-medium text-success"><ArrowUpRight size={11} />{delta}</span>
      </div>
      <style>{`@keyframes riseIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}

const statusTone: Record<string, string> = { Qualified: "green", "Visit Booked": "purple", Contacted: "grey", New: "amber", Callback: "amber" };

export function LeadTable({ rows = leadRows, compact = false }: { rows?: typeof leadRows; compact?: boolean }) {
  return (
    <div className="app-card overflow-hidden">
      <div className="scroll-x">
        <table className="w-full min-w-[560px] text-[12.5px]">
          <thead>
            <tr className="border-b border-line bg-white text-left text-ink-3">
              {["Lead", "Project", "Config", "Budget", "Status", "Score", ...(compact ? [] : ["Site visit"])].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-b border-line-soft last:border-0 hover:bg-app">
                <td className="px-3 py-2 font-medium text-ink">{r.name}</td>
                <td className="px-3 py-2 text-ink-2">{r.project}</td>
                <td className="px-3 py-2 text-ink-2">{r.config}</td>
                <td className="px-3 py-2 text-ink-2 tnum">{r.budget}</td>
                <td className="px-3 py-2"><span className={`app-chip ${statusTone[r.status] ?? "grey"}`}>{r.status}</span></td>
                <td className="px-3 py-2"><span className="flex items-center gap-1.5"><span className="h-1.5 w-14 overflow-hidden rounded-full bg-app-2"><span className="block h-full rounded-full bg-purple" style={{ width: `${r.score}%` }} /></span><span className="tnum text-ink-2">{r.score}</span></span></td>
                {!compact && <td className="px-3 py-2 text-ink-2">{r.visit}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CampaignTable() {
  return (
    <div className="app-card overflow-hidden">
      <div className="scroll-x">
        <table className="w-full min-w-[460px] text-[12.5px]">
          <thead><tr className="border-b border-line text-left text-ink-3"><th className="px-3 py-2 font-medium">Campaign</th><th className="px-3 py-2 text-right font-medium">Leads</th><th className="px-3 py-2 text-right font-medium">Connected</th><th className="px-3 py-2 text-right font-medium">Qualified</th><th className="px-3 py-2 text-right font-medium">Visits</th></tr></thead>
          <tbody>
            {campaignTable.map((c) => (
              <tr key={c.campaign} className="border-b border-line-soft last:border-0">
                <td className="px-3 py-2 font-medium text-ink">{c.campaign}</td>
                <td className="px-3 py-2 text-right tnum text-ink-2">{c.leads}</td>
                <td className="px-3 py-2 text-right tnum text-ink-2">{c.connected}</td>
                <td className="px-3 py-2 text-right tnum text-ink-2">{c.qualified}</td>
                <td className="px-3 py-2 text-right tnum font-medium text-ink">{c.visits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ActivityTimeline({ items = activity, limit }: { items?: typeof activity; limit?: number }) {
  return (
    <ol className="space-y-2.5">
      {(limit ? items.slice(0, limit) : items).map((a, i) => (
        <li key={i} className="flex items-start gap-2.5 text-[12.5px]">
          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-purple" />
          <span className="min-w-0 flex-1"><span className="text-ink">{a.text}</span><span className="t-micro ml-2 text-ink-3">{a.t}</span></span>
          <span className="app-chip grey shrink-0">{a.tag}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Screens ---------- */
export function OverviewScreen() {
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m, i) => <MetricCard key={m.label} label={m.label} value={m.display} delta={m.delta} i={i} />)}
      </div>
      <div className="grid gap-3 lg:grid-cols-5">
        <div className="app-card p-3 lg:col-span-3">
          <div className="flex items-center justify-between"><p className="text-[12.5px] font-medium text-ink">Calls vs connected</p><span className="t-micro text-ink-3">This week</span></div>
          <CampaignChart data={callSeries} className="mt-2 h-[150px] w-full" />
        </div>
        <div className="app-card p-3 lg:col-span-2">
          <p className="text-[12.5px] font-medium text-ink">Recent activity</p>
          <div className="mt-2"><ActivityTimeline limit={4} /></div>
        </div>
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between"><p className="text-[12.5px] font-medium text-ink">Campaign performance</p><span className="t-micro text-ink-3">Demonstration data</span></div>
        <CampaignTable />
      </div>
    </div>
  );
}

export function LeadsScreen() {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {["All leads", "Qualified", "Visit booked", "Callbacks"].map((f, i) => <span key={f} className={`rounded-[7px] border px-2.5 py-1 text-[12px] ${i === 0 ? "border-purple/40 bg-lavender-light text-purple-deep" : "border-line bg-white text-ink-2"}`}>{f}</span>)}
        <span className="ml-auto flex items-center gap-1 rounded-[7px] border border-line bg-white px-2 py-1 text-[12px] text-ink-2"><Filter size={12} /> Filter</span>
        <span className="flex items-center gap-1 rounded-[7px] border border-line bg-white px-2 py-1 text-[12px] text-ink-2"><Download size={12} /> Export</span>
      </div>
      <LeadTable />
      <div className="grid gap-3 sm:grid-cols-3">
        {[["Qualification status", <Donut key="d" value={0.56} label="56% qualified" />], ["Lead sources", <div key="s" className="space-y-1.5 text-[12px]">{[["Meta Ads", 46], ["Website", 24], ["99acres", 18], ["Referrals", 12]].map(([n, v]) => <div key={n as string} className="flex items-center gap-2"><span className="w-16 text-ink-2">{n}</span><span className="h-1.5 flex-1 rounded-full bg-app-2"><span className="block h-full rounded-full bg-purple" style={{ width: `${v}%` }} /></span><span className="tnum w-7 text-right text-ink-2">{v}%</span></div>)}</div>], ["Assignment", <div key="a" className="space-y-1.5 text-[12px]">{[["Karan S.", 38], ["Meera P.", 31], ["Unassigned", 9]].map(([n, v]) => <div key={n as string} className="flex justify-between"><span className="text-ink-2">{n}</span><span className="tnum text-ink">{v}</span></div>)}</div>]].map(([t, c]) => (
          <div key={t as string} className="app-card p-3"><p className="text-[12.5px] font-medium text-ink">{t as string}</p><div className="mt-2">{c as React.ReactNode}</div></div>
        ))}
      </div>
    </div>
  );
}

export function CampaignsScreen() {
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {campaignTable.map((c, i) => (
        <div key={c.campaign} className="app-card p-3">
          <div className="flex items-center justify-between"><p className="text-[12.5px] font-medium text-ink">{c.campaign}</p><span className={`app-chip ${i === 1 ? "amber" : "green"}`}>{i === 1 ? "Paused" : "Active"}</span></div>
          <p className="t-micro text-ink-3">Calling window 9:00 AM – 7:00 PM · English, Hindi</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
            {[["Leads", c.leads], ["Connected", c.connected], ["Qualified", c.qualified], ["Visits", c.visits]].map(([l, v]) => <div key={l as string} className="rounded-[7px] bg-app px-2 py-1.5"><p className="t-micro text-ink-3">{l as string}</p><p className="tnum font-medium text-ink">{v as number}</p></div>)}
          </div>
          <CallBars values={[c.leads, c.connected, c.qualified, c.visits]} className="mt-3 h-[70px] w-full" />
        </div>
      ))}
      <div className="app-card p-3 lg:col-span-3">
        <p className="text-[12.5px] font-medium text-ink">Campaign configuration · Premium Apartments</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-4 text-[12px]">
          {[["Qualifying questions", "10 configured"], ["Agent instructions", "Brand tone: warm, concise"], ["Retry rules", "3 attempts · 4h gap"], ["Handover", "Qualified → Karan S."]].map(([l, v]) => <div key={l} className="rounded-[7px] border border-line px-2.5 py-2"><p className="t-micro text-ink-3">{l}</p><p className="text-ink">{v}</p></div>)}
        </div>
      </div>
    </div>
  );
}

export function CallIntelligenceScreen() {
  return (
    <div className="grid gap-3 lg:grid-cols-5">
      <div className="app-card p-3 lg:col-span-3">
        <div className="flex items-center justify-between"><p className="text-[12.5px] font-medium text-ink">Call · Rohan Mehta · 2m 14s</p><span className="app-chip green">Qualified</span></div>
        <div className="mt-3 space-y-2 text-[12.5px]">
          {[["AI", "Which property configuration are you looking for?"], ["Buyer", "I am looking for a 3 BHK apartment."], ["AI", "What is your preferred budget range?"], ["Buyer", "Around ₹2 crore."], ["AI", "Would you like to schedule a property visit this weekend?"], ["Buyer", "Yes, Saturday works."]].map(([s, t], i) => (
            <p key={i} className="flex gap-2"><span className={`w-9 shrink-0 text-[10.5px] font-semibold uppercase ${s === "AI" ? "text-purple" : "text-ink-3"}`}>{s}</span><span className="text-ink">{t}</span></p>
          ))}
        </div>
      </div>
      <div className="grid gap-3 lg:col-span-2">
        <div className="app-card p-3">
          <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink"><Sparkles size={13} className="text-purple" /> AI summary</p>
          <p className="mt-1.5 text-[12.5px] text-ink-2">Buyer seeks a 3 BHK for self-use in North Bengaluru with a ₹2 Cr budget and a 6-month timeline. Interested in a Saturday site visit. No competing broker mentioned.</p>
        </div>
        <div className="app-card p-3">
          <p className="text-[12.5px] font-medium text-ink">Insights</p>
          <ul className="mt-1.5 space-y-1 text-[12px]">
            {[["Intent", "High", "green"], ["Objections", "None", "grey"], ["Sentiment", "Positive", "green"], ["Next action", "Visit · Sat 11 AM", "purple"]].map(([k, v, tone]) => <li key={k} className="flex items-center justify-between"><span className="text-ink-2">{k}</span><span className={`app-chip ${tone}`}>{v}</span></li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function SiteVisitsScreen() {
  return (
    <div className="grid gap-3 lg:grid-cols-5">
      <div className="app-card p-3 lg:col-span-3">
        <div className="flex items-center justify-between"><p className="text-[12.5px] font-medium text-ink">This week</p><span className="t-micro text-ink-3">Skyline Residences · Sales office</span></div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {slots.map((d, i) => (
            <div key={d.day} className="rounded-[8px] border border-line p-2">
              <p className="t-micro text-ink-3">{d.day} {d.date}</p>
              {d.times.map((t, j) => <div key={t} className={`mt-1.5 rounded-[6px] px-2 py-1 text-[11.5px] ${i === 1 && j === 0 ? "bg-lavender-light text-purple-deep font-medium" : i === 2 && j === 1 ? "bg-lavender-light text-purple-deep font-medium" : "bg-app text-ink-2"}`}>{t}{i === 1 && j === 0 ? " · Rohan M." : i === 2 && j === 1 ? " · Vikas R." : ""}</div>)}
            </div>
          ))}
        </div>
      </div>
      <div className="app-card p-3 lg:col-span-2">
        <p className="text-[12.5px] font-medium text-ink">Upcoming visits</p>
        <ul className="mt-2 space-y-2 text-[12.5px]">
          {[["Rohan Mehta", "Sat 11:00 AM", "Karan S.", "Confirmed"], ["Vikas Rao", "Sun 4:00 PM", "Meera P.", "Confirmed"], ["Arjun Desai", "Pending", "—", "Awaiting reply"]].map(([n, t, s, st]) => (
            <li key={n} className="flex items-center justify-between rounded-[7px] border border-line px-2.5 py-2"><span><span className="font-medium text-ink">{n}</span><br /><span className="t-micro text-ink-3">{t} · {s}</span></span><span className={`app-chip ${st === "Confirmed" ? "green" : "amber"}`}>{st}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
