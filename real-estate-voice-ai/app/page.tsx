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
import { LazyHydrate } from "@/components/animations/LazyHydrate";

export default function Page() {
  return (
    <>
      <Navigation />
      <main>
        <Hero />
        <BuiltFor />
        <LazyHydrate><Problem /></LazyHydrate>
        <LazyHydrate><Funnel /></LazyHydrate>
        <LazyHydrate><Results /></LazyHydrate>
        <LazyHydrate><HowItWorks /></LazyHydrate>
        <LazyHydrate><VoiceAgents /></LazyHydrate>
        <LazyHydrate><Omnichannel /></LazyHydrate>
        <LazyHydrate><Features /></LazyHydrate>
        <LazyHydrate><UseCases /></LazyHydrate>
        <LazyHydrate><Intelligence /></LazyHydrate>
        <LazyHydrate><Integrations /></LazyHydrate>
        <LazyHydrate><MobileCRM /></LazyHydrate>
        <LazyHydrate><Comparison /></LazyHydrate>
        <LazyHydrate><FAQ /></LazyHydrate>
        <LazyHydrate><FinalCTA /></LazyHydrate>
      </main>
      <Footer />
    </>
  );
}
