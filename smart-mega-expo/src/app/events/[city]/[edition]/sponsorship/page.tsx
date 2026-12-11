import type { Metadata } from "next";
import { eventPath } from "@/data/events";
import { ButtonLink, JsonLd, PageHero } from "@/components/ui";
import { EventSubnav } from "@/components/EventParts";
import { SponsorshipLanding } from "@/components/Landings";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { eventStaticParams, loadEvent, type EventParams } from "@/lib/event-route";

export const dynamicParams = false;
export const generateStaticParams = eventStaticParams;
export async function generateMetadata(p: EventParams): Promise<Metadata> {
  const { ev, city } = await loadEvent(p);
  return pageMeta(`Sponsorship – School Admission Expo ${city.name} ${ev.edition}`, `Sponsorship and partnership opportunities for education brands at Smart Mega School Admission Expo, ${city.name}, ${ev.dateLabel}.`, eventPath(ev, "sponsorship"));
}
export default async function Page(p: EventParams) {
  const { ev, city } = await loadEvent(p);
  return (
    <>
      <EventSubnav ev={ev} cityName={city.name} />
      <PageHero eyebrow={`Sponsors & Partners · ${city.name} ${ev.edition}`} title="Connect Your Brand With" accent={`${city.name}'s Education Community`} lead={`${ev.dateLabel} at ${ev.venue.name}. Meet families and school leaders over two days.`} image="sponsorship" crumbs={[{ label: "Our Exhibitions", href: "/events" }, { label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Sponsorship" }]}>
        <ButtonLink href="#enquire" size="lg">Become a Partner</ButtonLink>
      </PageHero>
      <SponsorshipLanding ev={ev} cityName={city.name} />
      <JsonLd data={breadcrumbLd([{ label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Sponsorship", href: eventPath(ev, "sponsorship") }])} />
    </>
  );
}
