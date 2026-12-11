import { ButtonLink, JsonLd, PageHero } from "@/components/ui";
import { SponsorshipLanding } from "@/components/Landings";
import { getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Sponsorship & Partnerships | Education Exhibition", "Partner with Smart Mega School Admission Expo to reach families and school leaders. For EdTech, smart classroom, publishing, uniform and school service brands.", "/sponsorship");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="Sponsors & Partners" title="Connect Your Brand With" accent="the Education Community" lead="Reach families and school decision-makers at a school admission exhibition, starting with Agra in January 2027." image="sponsorship" crumbs={[{ label: "Sponsorship" }]}>
        <ButtonLink href="#enquire" size="lg">Become a Sponsorship Partner</ButtonLink>
      </PageHero>
      <SponsorshipLanding ev={ev} cityName="Agra" />
      <JsonLd data={breadcrumbLd([{ label: "Sponsorship", href: "/sponsorship" }])} />
    </>
  );
}
