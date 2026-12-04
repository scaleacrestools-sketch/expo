import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero, PageShell, ReviewFlag, Section } from "@/components/page/PageShell";
import { PlanLinks } from "@/components/pano/PlanLinks";
import { project } from "@/data/project";
import { img } from "@/scene/content";

export const metadata: Metadata = { title: "Floor Plans | Ellington 86 by SID Realtech" };

export default function FloorPlans() {
  return (
    <PageShell path="/floor-plans">
      <PageHero image={img("tower-elevation")} eyebrow="Floor Plans" title="Four residences to a floor">
        {project.residences} residences in 3 and 4 BHK configurations, {project.residencesPerFloor} per floor.
      </PageHero>
      <Section eyebrow="Explore" title="Room navigation diagram" intro="Select a room to step into its 360° view. This is a conceptual diagram of how the tour's rooms connect, not a floor plan: it is not to scale and carries no dimensions.">
        <div className="card max-w-3xl bg-[#1b1612] p-4 sm:p-6">
          <PlanLinks />
        </div>
        <a href="/#plans" className="btn-gold mt-6">Open the interactive floor plan explorer <ArrowRight size={16} strokeWidth={1.5} /></a>
      </Section>
      <Section eyebrow="Published plan" title="The layout image released by the developer">
        <img src="/assets/floorplans/published-layout-plan-blurred.webp" alt="Published layout image, blurred by the developer" loading="lazy" className="card w-full max-w-3xl bg-[#f4efe8] object-contain p-3" />
        <p className="note mt-2 max-w-3xl">Shown exactly as released by SID Realtech; the developer withholds the detail. Detailed plans are shared on request.</p>
        <div className="mt-6 max-w-3xl">
          <ReviewFlag>
            <p>Approved unit plans and the floor-plate drawing have not been supplied, and the carpet areas on the website differ from the RERA registration. No dimensions or areas are shown in the explorer until SID Realtech confirms them.</p>
          </ReviewFlag>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href="/residences" className="btn-line">Residences</a>
          <a href="/contact#brochure" className="btn-line">Request Brochure</a>
          <a href="/contact#book" className="btn-gold">Book a Visit</a>
        </div>
      </Section>
    </PageShell>
  );
}
