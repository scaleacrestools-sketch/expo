"use client";
import * as React from "react";
import { Check, Building2, Handshake, Megaphone, Headset } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { TabList, TabPanel } from "@/components/ui/Tabs";
import { useCases } from "@/data/content";
import { LeadTable, MetricCard, CampaignTable } from "@/components/product/dashboard";
import { Avatar } from "@/components/product/cards";
import { leadRows } from "@/data/demo-data";

function DevelopersVisual() {
  return (
    <div className="relative overflow-hidden rounded-[12px] border border-line bg-app p-3">
      {/* subtle architectural line art backdrop */}
      <svg viewBox="0 0 400 120" className="pointer-events-none absolute right-0 top-0 h-full w-[60%] opacity-[0.35]" aria-hidden>
        {[[240, 30, 40, 90], [290, 10, 50, 110], [350, 40, 40, 80]].map(([x, y, w, h], i) => (
          <g key={i} fill="none" stroke="#8f8f98" strokeWidth="1">
            <rect x={x} y={y} width={w} height={h} />
            {Array.from({ length: Math.floor(h / 14) }).map((_, r) => <line key={r} x1={x} x2={x + w} y1={y + 14 * (r + 1)} y2={y + 14 * (r + 1)} />)}
          </g>
        ))}
      </svg>
      <div className="relative grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[["Launch leads", "1,240"], ["Qualified", "412"], ["Visits booked", "118"], ["Unsold units", "24 → 11"]].map(([l, v], i) => <MetricCard key={l} label={l} value={v} delta="demo" i={i} />)}
      </div>
      <div className="relative mt-3"><CampaignTable /></div>
    </div>
  );
}

function PartnersVisual() {
  return (
    <div className="rounded-[12px] border border-line bg-app p-3">
      <div className="mb-2 flex items-center gap-2 text-[12px] text-ink-2">Prioritized buyers across 3 projects</div>
      <LeadTable rows={[...leadRows].sort((a, b) => b.score - a.score).slice(0, 4)} compact />
    </div>
  );
}

function AgenciesVisual() {
  return (
    <div className="rounded-[12px] border border-line bg-app p-3">
      <div className="grid gap-2 sm:grid-cols-3">
        {[["Meta Ads", "Skyline Residences", 46], ["Google Ads", "Lakeview Enclave", 31], ["Meta Ads", "Green Meadows Plots", 23]].map(([src, client, q]) => (
          <div key={client as string} className="app-card p-2.5">
            <p className="t-micro text-ink-3">{src as string}</p>
            <p className="text-[12.5px] font-medium text-ink">{client as string}</p>
            <div className="mt-2 flex items-center gap-2"><span className="h-1.5 flex-1 rounded-full bg-app-2"><span className="block h-full rounded-full bg-purple" style={{ width: `${q}%` }} /></span><span className="t-micro tnum text-ink-2">{q as number}% qualified</span></div>
          </div>
        ))}
      </div>
      <div className="app-card mt-2 flex items-center justify-between p-2.5 text-[12px]"><span className="text-ink">Client report · November</span><span className="app-chip purple">Auto-generated</span></div>
    </div>
  );
}

function CallCentresVisual() {
  const rows = [["Rohan Mehta", "Qualified", "green"], ["Ananya Iyer", "Callback 4 PM", "amber"], ["Vikas Rao", "Human handoff", "purple"], ["Priya Nair", "No answer · retry", "grey"]];
  return (
    <div className="rounded-[12px] border border-line bg-app p-3">
      <div className="mb-2 flex items-center justify-between text-[12px]"><span className="text-ink-2">Bulk campaign · 2,400 numbers · Hindi/English</span><span className="app-chip green">Running</span></div>
      <div className="app-card overflow-hidden">
        {rows.map(([n, s, tone]) => <div key={n} className="flex items-center gap-2.5 border-b border-line-soft px-2.5 py-1.5 text-[12px] last:border-0"><Avatar initials={n.split(" ").map((x) => x[0]).join("")} size={22} /><span className="flex-1 text-ink">{n}</span><span className={`app-chip ${tone}`}>{s}</span></div>)}
      </div>
    </div>
  );
}

const visuals: Record<string, React.ReactNode> = { developers: <DevelopersVisual />, partners: <PartnersVisual />, agencies: <AgenciesVisual />, callcentres: <CallCentresVisual /> };
const icons: Record<string, React.ElementType> = { developers: Building2, partners: Handshake, agencies: Megaphone, callcentres: Headset };

export function UseCases() {
  const [tab, setTab] = React.useState(useCases.tabs[0].key);
  return (
    <Section id="use-cases" tone="cream" className="py-20 sm:py-28">
      <SectionHeader eyebrow={useCases.eyebrow} heading={useCases.heading} />
      <div className="mt-8"><TabList tabs={useCases.tabs.map((t) => ({ key: t.key, label: t.label }))} value={tab} onChange={setTab} ariaLabel="Audiences" /></div>
      <div className="mt-8">
        {useCases.tabs.map((t) => {
          const Icon = icons[t.key];
          return (
            <TabPanel key={t.key} id={t.key} active={tab === t.key} ariaLabel="Audiences">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2 text-purple"><Icon size={18} /><h3 className="t-h3 text-ink">{t.label}</h3></div>
                  <p className="t-lead mt-3">{t.body}</p>
                  <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                    {t.items.map((it) => <li key={it} className="flex items-start gap-2 text-[14px] text-ink"><Check size={14} className="mt-1 shrink-0 text-purple" />{it}</li>)}
                  </ul>
                </div>
                <div className="lg:col-span-7">{visuals[t.key]}</div>
              </div>
            </TabPanel>
          );
        })}
      </div>
    </Section>
  );
}
