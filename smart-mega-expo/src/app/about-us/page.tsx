import { ButtonLink, JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { AboutBrand, Audiences, CitiesGrid, FinalCta } from "@/components/sections";
import { getFeaturedEvent } from "@/data/events";
import { site } from "@/data/site";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("About Us | Smart Vision – Event & Promotions", "Smart Mega School Admission Expo & Kids Carnival is a school admission exhibition platform organised by Smart Vision – Event & Promotions, starting in Agra in January 2027.", "/about-us");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="About Us" title="A School Admission Exhibition," accent="Built to Travel." lead={`Organised by ${site.organiser}. Starting in Agra, planned for more cities.`} image="hero" crumbs={[{ label: "About Us" }]} />
      <AboutBrand cta={false} />
      <section className="section section-tint">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Our Approach" title="What We" accent="Stand For" />
            <p className="mt-4 text-ink-2">An admission exhibition only works if parents can trust what they see and schools meet families with a real interest. So we keep a few rules for ourselves.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[["Plain facts", "We publish dates, venues and prices only when they are confirmed."], ["Free for families", "Parents never pay to enter or to attend the Kids Carnival."], ["Consent first", "Parent details reach exhibitors only where the parent has agreed."], ["One city at a time", "Each edition is planned on its own merits before the next is announced."]].map(([t, d]) => (
              <li key={t} className="card p-5"><h3 className="text-2xl">{t}</h3><p className="mt-1.5 text-sm text-ink-2">{d}</p></li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="container-site">
          <SectionHeading center eyebrow="Where We Are Going" title="A Phased" accent="City Plan" />
          <ol className="mx-auto mt-9 grid max-w-4xl gap-4 md:grid-cols-3">
            {[["Phase 1", "Agra", "30–31 January 2027"], ["Phase 2", "Delhi · Gurugram · Ghaziabad", "Planned. Dates to be announced."], ["Phase 3", "Lucknow · Ahmedabad · other cities", "Future editions."]].map(([p, c, d], i) => (
              <li key={p} className={`card p-6 ${i === 0 ? "border-t-4 border-t-orange" : ""}`}><p className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.16em] text-orange-text">{p}</p><h3 className="mt-1 text-2xl">{c}</h3><p className="mt-1.5 text-sm text-ink-2">{d}</p></li>
            ))}
          </ol>
          <div className="mt-7 text-center"><ButtonLink href="/events" variant="indigo">See All Exhibitions</ButtonLink></div>
        </div>
      </section>
      <Audiences ev={ev} />
      <CitiesGrid heading={false} />
      <FinalCta ev={ev} />
      <JsonLd data={breadcrumbLd([{ label: "About Us", href: "/about-us" }])} />
    </>
  );
}
