import type { Metadata } from "next";
import { eventPath } from "@/data/events";
import { JsonLd, PageHero } from "@/components/ui";
import { EventSubnav } from "@/components/EventParts";
import { Boards, ParticipatingSchools, SchoolCategories } from "@/components/sections";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { eventStaticParams, loadEvent, type EventParams } from "@/lib/event-route";

export const dynamicParams = false;
export const generateStaticParams = eventStaticParams;
export async function generateMetadata(p: EventParams): Promise<Metadata> {
  const { ev, city } = await loadEvent(p);
  return pageMeta(`Participating Schools – School Admission Fair ${city.name} ${ev.edition}`, `Schools exhibiting at the Smart Mega School Admission Expo, ${city.name}, ${ev.dateLabel}. The list is published as participation is confirmed.`, eventPath(ev, "schools"));
}
export default async function Page(p: EventParams) {
  const { ev, city } = await loadEvent(p);
  return (
    <>
      <EventSubnav ev={ev} cityName={city.name} />
      <PageHero eyebrow={`${city.name} ${ev.edition}`} title="Participating" accent="Schools" lead="Filter by school type, board and classes. Schools appear here once the organiser confirms their participation." image="daySchool" crumbs={[{ label: "Our Exhibitions", href: "/events" }, { label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Schools" }]} />
      <ParticipatingSchools scope={ev} />
      <SchoolCategories />
      <Boards />
      <JsonLd data={breadcrumbLd([{ label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Schools", href: eventPath(ev, "schools") }])} />
    </>
  );
}
