import { JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { Awards, FinalCta } from "@/components/sections";
import { getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Awards, Prizes & Lucky Draw", "The Smart Mega School Admission Expo, Agra closes on Day 2 with awards, prizes and the grand lucky draw, 5:30 PM to 7:00 PM on Sunday 31 January 2027.", "/school-excellence-awards");

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Day 2 Closing Ceremony" title="Awards, Prizes" accent="& Lucky Draw" lead="Sunday 31 January 2027, 5:30 PM to 7:00 PM, on the exhibition stage." image="awards" crumbs={[{ label: "Awards & Lucky Draw" }]} />
      <section className="section">
        <div className="container-site grid gap-6 md:grid-cols-3">
          {[["When", "Day 2 of the Agra edition: Sunday 31 January 2027, from 5:30 PM to 7:00 PM."], ["Awards and prizes", "Categories, prizes and the selection process will be announced by the organiser. We will not list them here until they are final."], ["Grand lucky draw", "Open to parents with a school-going child who collect School Passport stamps from at least 5 school stalls."]].map(([t, d]) => (
            <div key={t} className="card border-t-4 border-t-orange p-6"><h2 className="text-2xl">{t}</h2><p className="mt-2 text-ink-2">{d}</p></div>
          ))}
        </div>
        <div className="container-site mt-10"><SectionHeading center eyebrow="Please note" title="No Award or Prize" accent="Is Guaranteed" lead="Booking a stall does not guarantee an award, and entering the lucky draw does not guarantee a prize." /></div>
      </section>
      <Awards more={false} />
      <FinalCta ev={getFeaturedEvent()} />
      <JsonLd data={breadcrumbLd([{ label: "Awards & Lucky Draw", href: "/school-excellence-awards" }])} />
    </>
  );
}
