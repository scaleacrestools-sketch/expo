import { ButtonLink, JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { FaqList, FinalCta, Passport } from "@/components/sections";
import { faqs } from "@/data/content";
import { eventPath, getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("School Passport | Collect Stamps, Enter the Lucky Draw", "Receive a School Passport at registration, collect stamps at school stalls and enter the grand lucky draw with five stamps at Smart Mega School Admission Expo.", "/school-passport");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="School Passport" title="Explore. Collect Stamps." accent="Enter the Lucky Draw." lead="A small booklet that turns your visit into a journey around the exhibition floor." image="creative" crumbs={[{ label: "School Passport" }]}>
        <ButtonLink href={eventPath(ev, "register")} size="lg">Visitor Registration</ButtonLink>
      </PageHero>
      <Passport more={false} />
      <section className="section section-tint">
        <div className="container-site grid gap-6 md:grid-cols-2">
          <div className="card p-6 md:p-8"><h2 className="text-3xl">For families</h2><p className="mt-2 text-ink-2">The passport is free and handed to you at the registration desk. Each school you speak with stamps a page. With five stamps you can enter the grand lucky draw, held on Day 2 of the Agra edition.</p><p className="mt-3 text-sm text-ink-2">Entering the draw does not guarantee a prize.</p></div>
          <div className="card p-6 md:p-8"><h2 className="text-3xl">For schools</h2><p className="mt-2 text-ink-2">Every exhibiting school takes part. The passport encourages families to walk the whole floor and start a conversation at stalls they might otherwise pass.</p><p className="mt-3 text-sm text-ink-2">It encourages visits; it does not guarantee a number of visitors to any stall.</p></div>
        </div>
      </section>
      <section className="section bg-geo"><div className="container-site"><SectionHeading center eyebrow="FAQ" title="Passport" accent="Questions" /><div className="mx-auto mt-9 max-w-5xl"><FaqList items={faqs.filter((f) => /passport|free|register/i.test(f.q))} /></div></div></section>
      <FinalCta ev={ev} />
      <JsonLd data={breadcrumbLd([{ label: "School Passport", href: "/school-passport" }])} />
    </>
  );
}
