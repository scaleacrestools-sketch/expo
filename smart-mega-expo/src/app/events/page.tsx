import { JsonLd, PageHero, ButtonLink } from "@/components/ui";
import { CitiesGrid, FinalCta, UpcomingExhibition } from "@/components/sections";
import { eventPath, getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Our Exhibitions | School Admission Exhibition India", "Smart Mega School Admission Expo editions by city. Agra: 30–31 January 2027. Delhi, Gurugram, Ghaziabad, Lucknow and Ahmedabad are planned.", "/events");

export default function EventsPage() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="Our Exhibitions" title="One Platform," accent="Many Cities." lead="Agra hosts the first edition. Further cities are planned and will be announced as each is confirmed." image="agraHero" crumbs={[{ label: "Our Exhibitions" }]}>
        <ButtonLink href={eventPath(ev)} size="lg">Agra 2027 Event</ButtonLink>
        <ButtonLink href="#cities" size="lg" variant="glass">Browse Cities</ButtonLink>
      </PageHero>
      <UpcomingExhibition ev={ev} />
      <CitiesGrid />
      <FinalCta ev={ev} />
      <JsonLd data={breadcrumbLd([{ label: "Our Exhibitions", href: "/events" }])} />
    </>
  );
}
