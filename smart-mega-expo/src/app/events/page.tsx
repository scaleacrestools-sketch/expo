import { JsonLd, PageHero, ButtonLink } from "@/components/ui";
import { CitiesGrid, FinalCta, UpcomingExhibition } from "@/components/sections";
import { eventPath, getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Our Exhibitions | School Admission Exhibition India", "Smart Mega School Admission Expo & Kids Carnival, Agra: 30–31 January 2027 at Holiday Inn Agra, MG Road. Free entry for families.", "/events");

export default function EventsPage() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="Our Exhibitions" title="School Admission Expo" accent="Agra 2027." lead="30–31 January 2027 at Holiday Inn Agra, MG Road. Free entry for families, with a free Kids Carnival." image="agraHero" crumbs={[{ label: "Our Exhibitions" }]}>
        <ButtonLink href={eventPath(ev)} size="lg">Agra 2027 Event</ButtonLink>
        <ButtonLink href={eventPath(ev, "book-stall")} size="lg" variant="glass">Book Your School Stall</ButtonLink>
      </PageHero>
      <UpcomingExhibition ev={ev} />
      <CitiesGrid />
      <FinalCta ev={ev} />
      <JsonLd data={breadcrumbLd([{ label: "Our Exhibitions", href: "/events" }])} />
    </>
  );
}
