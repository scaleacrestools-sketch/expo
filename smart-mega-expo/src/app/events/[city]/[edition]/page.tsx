import type { Metadata } from "next";
import { faqs } from "@/data/content";
import { eventPath } from "@/data/events";
import { ButtonLink, JsonLd, SectionHeading } from "@/components/ui";
import { EventHero, EventSubnav, RegisterSection, VenueSection } from "@/components/EventParts";
import * as S from "@/components/sections";
import { breadcrumbLd, eventLd, faqLd, pageMeta } from "@/lib/seo";
import { eventStaticParams, loadEvent, type EventParams } from "@/lib/event-route";

export const dynamicParams = false;
export const generateStaticParams = eventStaticParams;
export async function generateMetadata(p: EventParams): Promise<Metadata> {
  const { ev } = await loadEvent(p);
  return pageMeta(ev.seo.title, ev.seo.description, eventPath(ev));
}

export default async function EventPage(p: EventParams) {
  const { ev, city } = await loadEvent(p);
  const eventFaqs = faqs.filter((f) => f.group !== "sponsors");
  const ld = eventLd(ev);
  return (
    <>
      <EventSubnav ev={ev} cityName={city.name} />
      <EventHero ev={ev} cityName={city.name} />
      <S.StatsBand note="Registered families are an approximate target across the two days, not confirmed attendance. Stalls are the total available, not confirmed schools." stats={[{ value: String(ev.totalStalls), label: "Exhibition stalls" }, { value: ev.familyRegistrationTarget, label: "Registered families target" }, { value: "2", label: "Days" }, { value: "Free", label: "Entry & Kids Carnival" }]} />
      <S.ParticipatingSchools scope={ev} />
      <S.WhyParents ev={ev} />
      <S.SchoolCategories />
      <S.Boards />
      <S.KidsCarnival ev={ev} />
      <S.Passport />
      <S.Programme ev={ev} />
      <S.Awards />
      <section className="section">
        <div className="container-site">
          <SectionHeading center eyebrow="For Schools" title="Exhibit at" accent={`${city.name} ${ev.edition}`} lead={`Only ${ev.totalStalls} stalls, first come, first served. Hold yours with a ₹5,000 token; every payment must be complete by ${ev.balanceDeadlineLabel}.`} />
          <div className="mt-9"><S.StallPackages ev={ev} /></div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href={eventPath(ev, "exhibit")} variant="indigo">Exhibitor Details</ButtonLink>
            <ButtonLink href={eventPath(ev, "floor-plan")} variant="outline">Interactive Floor Plan</ButtonLink>
          </div>
        </div>
      </section>
      <S.Sponsors />
      <VenueSection ev={ev} />
      <S.FaqSection groups={["parents", "schools", "general"]} title={`${city.name} ${ev.edition}:`} accent="Your Questions" />
      <RegisterSection ev={ev} />
      <S.FinalCta ev={ev} />
      <JsonLd data={[...(ld ? [ld] : []), breadcrumbLd([{ label: "Our Exhibitions", href: "/events" }, { label: `${city.name} ${ev.edition}`, href: eventPath(ev) }]), faqLd(eventFaqs)]} />
    </>
  );
}
