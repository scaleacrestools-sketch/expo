"use client";
import * as React from "react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { TabList, TabPanel } from "@/components/ui/Tabs";
import { VoicePlayer } from "@/components/voice/VoicePlayer";
import { voiceAI } from "@/data/content";
import { conversations } from "@/data/demo-data";

export function VoiceAgents() {
  const [tab, setTab] = React.useState(conversations[0].key);
  const tabs = conversations.map((c) => ({ key: c.key, label: c.label }));
  return (
    <Section id="voice-ai" tone="dark" className="overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0 dark-dot-grid opacity-40 [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)]" aria-hidden />
      <div className="relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader eyebrow={voiceAI.eyebrow} heading={voiceAI.heading} description={voiceAI.description} />
          <TabList tabs={tabs} value={tab} onChange={setTab} tone="dark" ariaLabel="Conversation types" size="sm" className="shrink-0" />
        </div>
        <div className="mt-12">
          {conversations.map((c) => (
            <TabPanel key={c.key} id={c.key} active={tab === c.key} ariaLabel="Conversation types">
              <VoicePlayer conversation={c} sphereSize={340} />
            </TabPanel>
          ))}
        </div>
        <p className="t-micro mt-8 max-w-[760px] text-white/60">
          Sample conversations are scripted demonstrations. Where audio files are bundled they are original AI-generated voices; where they are not, the player shows a clearly labelled transcript simulation. Voice samples are planned in English, Hindi and Hinglish.
        </p>
      </div>
    </Section>
  );
}
