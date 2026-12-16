import type { Metadata } from "next";
import { eventPath, stallLayouts } from "@/data/events";
import { ButtonLink, JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { EventSubnav } from "@/components/EventParts";
import { FloorPlan } from "@/components/FloorPlan";
import { StallPackages } from "@/components/sections";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { eventStaticParams, loadEvent, type EventParams } from "@/lib/event-route";

export const dynamicParams = false;
export const generateStaticParams = eventStaticParams;
export async function generateMetadata(p: EventParams): Promise<Metadata> {
  const { ev, city } = await loadEvent(p);
  return pageMeta(`Exhibition Floor Plan – ${city.name} ${ev.edition}`, `Floor plan for the Smart Mega School Admission Expo, ${city.name}: Basic and Premium stalls of 2 m × 2 m, stage and common meeting area, gaming zone and registration desk.`, eventPath(ev, "floor-plan"));
}
export default async function Page(p: EventParams) {
  const { ev, city } = await loadEvent(p);
  return (
    <>
      <EventSubnav ev={ev} cityName={city.name} />
      <PageHero eyebrow={`${city.name} ${ev.edition} · Layout`} title="Interactive" accent="Floor Plan" lead={`${ev.totalStalls} stalls of 2 m × 2 m (5 stalls in reserve). Tap any stall to see its details.`} image="exhibitorStall" crumbs={[{ label: "Our Exhibitions", href: "/events" }, { label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Floor Plan" }]} />
      <section className="section">
        <div className="container-site">
          {!ev.floorPlanApproved && <p className="mb-5 rounded-md border-l-4 border-orange-deep bg-orange/15 p-4 text-[0.95rem]"><strong>As per the exhibitor brochure.</strong> The plan shows 45 numbered stalls; 5 more are held in reserve. It is not to scale. Stall numbers are allotted on full payment, first come, first served.</p>}
          <FloorPlan eventId={ev.id} stalls={stallLayouts[ev.id] ?? []} packages={ev.stallPackages} enquireHref={eventPath(ev, "book-stall")} approved={ev.floorPlanApproved} />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] bg-tint p-5">
            <p><strong className="text-indigo">Found a position you like?</strong> Share your preferred stall and the organiser will confirm availability.</p>
            <ButtonLink href={eventPath(ev, "book-stall")}>Enquire for a Stall</ButtonLink>
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container-site"><SectionHeading center eyebrow="Stall Packages" title="Stall Types." accent="Clear Prices." /><div className="mt-9"><StallPackages ev={ev} /></div></div>
      </section>
      <JsonLd data={breadcrumbLd([{ label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Floor Plan", href: eventPath(ev, "floor-plan") }])} />
    </>
  );
}
