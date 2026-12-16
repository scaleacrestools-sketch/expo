import type { Metadata } from "next";
import { eventPath } from "@/data/events";
import { faqs } from "@/data/content";
import { ButtonLink, JsonLd, PageHero } from "@/components/ui";
import { EventSubnav } from "@/components/EventParts";
import { ExhibitorLanding } from "@/components/Landings";
import { breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";
import { eventStaticParams, loadEvent, type EventParams } from "@/lib/event-route";

export const dynamicParams = false;
export const generateStaticParams = eventStaticParams;
export async function generateMetadata(p: EventParams): Promise<Metadata> {
  const { ev, city } = await loadEvent(p);
  return pageMeta(`Exhibit at School Admission Expo ${city.name} ${ev.edition} | Stall Booking`, `Book a school exhibition stall at Smart Mega School Admission Expo, ${city.name}, ${ev.dateLabel}. Stalls from ₹33,898 + 18% GST (total ₹40,000). Hold your stall with a ₹5,000 token.`, eventPath(ev, "exhibit"));
}
export default async function Page(p: EventParams) {
  const { ev, city } = await loadEvent(p);
  return (
    <>
      <EventSubnav ev={ev} cityName={city.name} />
      <PageHero eyebrow={`For Schools · ${city.name} ${ev.edition}`} title="Looking to Grow Your School's Admissions" accent={`for ${ev.admissionSession}?`} lead={`Showcase your institution, connect directly with prospective parents and strengthen your school visibility at Smart Mega School Admission Expo ${ev.year}, ${city.name}.`} image="exhibitorStall" crumbs={[{ label: "Our Exhibitions", href: "/events" }, { label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Exhibit" }]}>
        <ButtonLink href="#enquire" size="lg">Enquire for a Stall</ButtonLink>
        <ButtonLink href="#packages" size="lg" variant="glass">Stall Packages</ButtonLink>
      </PageHero>
      <ExhibitorLanding ev={ev} />
      <JsonLd data={[breadcrumbLd([{ label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Exhibit", href: eventPath(ev, "exhibit") }]), faqLd(faqs.filter((f) => f.group === "schools"))]} />
    </>
  );
}
