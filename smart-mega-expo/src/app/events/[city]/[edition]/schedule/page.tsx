import type { Metadata } from "next";
import { eventPath } from "@/data/events";
import { ButtonLink, JsonLd, PageHero } from "@/components/ui";
import { EventSubnav } from "@/components/EventParts";
import { KidsCarnival, Programme } from "@/components/sections";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { eventStaticParams, loadEvent, type EventParams } from "@/lib/event-route";

export const dynamicParams = false;
export const generateStaticParams = eventStaticParams;
export async function generateMetadata(p: EventParams): Promise<Metadata> {
  const { ev, city } = await loadEvent(p);
  return pageMeta(`Event Schedule – School Admission Expo ${city.name} ${ev.edition}`, `Two-day programme for the Smart Mega School Admission Expo & Kids Carnival, ${city.name}: opening ceremony, expo hours, Kids Carnival, and awards, prizes and the lucky draw on Day 2.`, eventPath(ev, "schedule"));
}
export default async function Page(p: EventParams) {
  const { ev, city } = await loadEvent(p);
  return (
    <>
      <EventSubnav ev={ev} cityName={city.name} />
      <PageHero eyebrow={`${city.name} · ${ev.dateLabel}`} title="Two-Day" accent="Event Programme" lead={`${ev.timingLabel}. Opening ceremony at 9:30 AM on Day 1; awards, prizes and lucky draw from 5:30 PM on Day 2.`} image="talentShow" crumbs={[{ label: "Our Exhibitions", href: "/events" }, { label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Schedule" }]}>
        <ButtonLink href={eventPath(ev, "register")} size="lg">Get Your Free Entry Pass</ButtonLink>
        <a href={`/api/calendar?event=${ev.id}`} className="btn btn-glass btn-lg">Add to Calendar</a>
      </PageHero>
      <Programme ev={ev} heading={false} />
      <KidsCarnival ev={ev} />
      <JsonLd data={breadcrumbLd([{ label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Schedule", href: eventPath(ev, "schedule") }])} />
    </>
  );
}
