import { ButtonLink, JsonLd, PageHero } from "@/components/ui";
import { ExhibitorLanding } from "@/components/Landings";
import { getFeaturedEvent } from "@/data/events";
import { faqs } from "@/data/content";
import { breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Exhibit With Us | School Exhibition Stall Booking", "Showcase your school at Smart Mega School Admission Expo 2027, Agra. 50 stalls, two days, stalls from ₹33,898 + 18% GST (total ₹40,000). Hold your stall with a ₹5,000 token.", "/exhibit-with-us");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="For School Owners, Directors & Principals" title="Looking to Grow Your School's Admissions" accent="for 2027–28?" lead="Showcase your institution, connect directly with prospective parents and strengthen your school visibility at Smart Mega School Admission Expo 2027, Agra." image="exhibitorStall" crumbs={[{ label: "Exhibit With Us" }]}>
        <ButtonLink href="#enquire" size="lg">Enquire for a Stall</ButtonLink>
        <ButtonLink href="#packages" size="lg" variant="glass">Stall Packages</ButtonLink>
      </PageHero>
      <ExhibitorLanding ev={ev} />
      <JsonLd data={[breadcrumbLd([{ label: "Exhibit With Us", href: "/exhibit-with-us" }]), faqLd(faqs.filter((f) => f.group === "schools"))]} />
    </>
  );
}
