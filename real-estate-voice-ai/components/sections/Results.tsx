"use client";
import * as React from "react";
import { Section, SectionHeader, DemoLabel } from "@/components/ui/Section";
import { TabList, TabPanel } from "@/components/ui/Tabs";
import { results } from "@/data/content";
import { DashboardShell, OverviewScreen, LeadsScreen, CampaignsScreen, CallIntelligenceScreen, SiteVisitsScreen, screens, type Screen } from "@/components/product/dashboard";

export function Results() {
  const [screen, setScreen] = React.useState<Screen>("Overview");
  const tabs = screens.map((s) => ({ key: s, label: s }));
  return (
    <Section id="results" tone="app" className="py-20 sm:py-28">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader eyebrow={results.eyebrow} heading={results.heading} description={results.description} />
        <div className="shrink-0">
          <TabList tabs={tabs} value={screen} onChange={(k) => setScreen(k as Screen)} ariaLabel="Product screens" size="sm" />
        </div>
      </div>
      <div className="mt-10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><DemoLabel /><span className="t-micro text-ink-3">Metrics shown are sample values for demonstration</span></div>
        {screens.map((s) => (
          <TabPanel key={s} id={s} active={screen === s} ariaLabel="Product screens">
            <DashboardShell screen={s} onScreen={setScreen}>
              {s === "Overview" && <OverviewScreen />}
              {s === "Lead Management" && <LeadsScreen />}
              {s === "Campaigns" && <CampaignsScreen />}
              {s === "Call Intelligence" && <CallIntelligenceScreen />}
              {s === "Site Visits" && <SiteVisitsScreen />}
            </DashboardShell>
          </TabPanel>
        ))}
      </div>
    </Section>
  );
}
