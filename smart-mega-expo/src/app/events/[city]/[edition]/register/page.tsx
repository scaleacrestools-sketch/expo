import type { Metadata } from "next";
import { eventPath } from "@/data/events";
import { JsonLd, PageHero } from "@/components/ui";
import { EventSubnav, RegisterSection } from "@/components/EventParts";
import { Passport } from "@/components/sections";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { eventStaticParams, loadEvent, type EventParams } from "@/lib/event-route";

export const dynamicParams = false;
export const generateStaticParams = eventStaticParams;
export async function generateMetadata(p: EventParams): Promise<Metadata> {
  const { ev, city } = await loadEvent(p);
  return pageMeta(`Free Parent Registration – School Admission Expo ${city.name} ${ev.edition}`, `Register your family for free entry to the Smart Mega School Admission Expo & Kids Carnival, ${city.name}, ${ev.dateLabel}.`, eventPath(ev, "register"));
}
export default async function Page(p: EventParams) {
  const { ev, city } = await loadEvent(p);
  return (
    <>
      <EventSubnav ev={ev} cityName={city.name} />
      <PageHero eyebrow={`${city.name} · ${ev.dateLabel}`} title="Register Your Family." accent="Entry Is Free." lead={`${ev.venue.name}, ${ev.venue.address}. ${ev.timingLabel}.`} image="counselling" crumbs={[{ label: "Our Exhibitions", href: "/events" }, { label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Register" }]} />
      <RegisterSection ev={ev} />
      <Passport />
      <JsonLd data={breadcrumbLd([{ label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Register", href: eventPath(ev, "register") }])} />
    </>
  );
}
