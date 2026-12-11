import { JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { AboutBrand, Audiences, CitiesGrid, FinalCta } from "@/components/sections";
import { getFeaturedEvent } from "@/data/events";
import { site } from "@/data/site";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("About Us | Smart Vision – Event & Promotions", "Smart Mega School Admission Expo & Kids Carnival is a school admission exhibition platform organised by Smart Vision – Event & Promotions, starting in Agra in January 2027.", "/about-us");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="About Us" title="A School Admission Exhibition," accent="Built Around Families." lead={`Organised by ${site.organiser}. The first edition takes place in Agra on 30–31 January 2027.`} image="hero" crumbs={[{ label: "About Us" }]} />
      <AboutBrand cta={false} />
      <section className="section section-tint">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Our Approach" title="What We" accent="Stand For" />
            <p className="mt-4 text-ink-2">An admission exhibition only works if parents can trust what they see and schools meet families with a real interest. So we keep a few rules for ourselves.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[["Plain facts", "We publish dates, venues and prices only when they are confirmed."], ["Free for families", "Parents never pay to enter or to attend the Kids Carnival."], ["Consent first", "Parent details reach exhibitors only where the parent has agreed."], ["Confirmed details only", "An edition is announced only when its dates and venue are confirmed."]].map(([t, d]) => (
              <li key={t} className="card p-5"><h3 className="text-2xl">{t}</h3><p className="mt-1.5 text-sm text-ink-2">{d}</p></li>
            ))}
          </ul>
        </div>
      </section>
      <Audiences ev={ev} />
      <CitiesGrid heading={false} />
      <FinalCta ev={ev} />
      <JsonLd data={breadcrumbLd([{ label: "About Us", href: "/about-us" }])} />
    </>
  );
}
