import { Navigation } from "@/components/sections/Navigation";
import { Hero } from "@/components/sections/Hero";
import { BuiltFor } from "@/components/sections/BuiltFor";
import { Problem } from "@/components/sections/Problem";
import { Funnel } from "@/components/sections/Funnel";
import { Results } from "@/components/sections/Results";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { VoiceAgents } from "@/components/sections/VoiceAgents";
import { Omnichannel } from "@/components/sections/Omnichannel";
import { Features } from "@/components/sections/Features";
import { UseCases } from "@/components/sections/UseCases";
import { Intelligence } from "@/components/sections/Intelligence";
import { Integrations } from "@/components/sections/Integrations";
import { MobileCRM } from "@/components/sections/MobileCRM";
import { Comparison } from "@/components/sections/Comparison";
import { FAQ } from "@/components/sections/FAQ";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { Footer } from "@/components/sections/Footer";

export default function Page() {
  return (
    <>
      <Navigation />
      <main>
        <Hero />
        <BuiltFor />
        <Problem />
        <Funnel />
        <Results />
        <HowItWorks />
        <VoiceAgents />
        <Omnichannel />
        <Features />
        <UseCases />
        <Intelligence />
        <Integrations />
        <MobileCRM />
        <Comparison />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
