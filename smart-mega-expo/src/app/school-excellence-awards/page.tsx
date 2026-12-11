import { JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { Awards, FinalCta, Networking } from "@/components/sections";
import { getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("School Excellence Awards", "The School Excellence Awards recognise educational institutions at Smart Mega School Admission Expo. Participating schools can be nominated.", "/school-excellence-awards");

export default function Page() {
  return (
    <>
      <PageHero eyebrow="School Excellence Awards" title="Celebrating Excellence" accent="in Education" lead="Presented on Day 2 of the Agra edition, Sunday 31 January 2027." image="awards" crumbs={[{ label: "School Excellence Awards" }]} />
      <section className="section">
        <div className="container-site grid gap-6 md:grid-cols-3">
          {[["Who can be nominated", "Schools participating in the exhibition. A nomination is included with every stall."], ["Categories and criteria", "To be published by the organiser. We will not list categories, jury members or criteria until they are final."], ["When", "The awards are part of the Day 2 programme, alongside the grand lucky draw."]].map(([t, d]) => (
            <div key={t} className="card border-t-4 border-t-yellow p-6"><h2 className="text-2xl">{t}</h2><p className="mt-2 text-ink-2">{d}</p></div>
          ))}
        </div>
        <div className="container-site mt-10"><SectionHeading center eyebrow="Please note" title="A Nomination Is" accent="Not an Award" lead="Awards are decided through the organiser's process. Booking a stall makes a school eligible for nomination and nothing more." /></div>
      </section>
      <Awards more={false} />
      <Networking />
      <FinalCta ev={getFeaturedEvent()} />
      <JsonLd data={breadcrumbLd([{ label: "School Excellence Awards", href: "/school-excellence-awards" }])} />
    </>
  );
}
