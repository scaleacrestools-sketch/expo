import { ButtonLink, ConceptNote, JsonLd, PageHero, Photo, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { FinalCta, Passport, Programme } from "@/components/sections";
import { carnivalHighlights } from "@/data/content";
import { eventPath, getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Kids Carnival Agra | Free Family Entry", "A free Kids Carnival alongside the Smart Mega School Admission Expo in Agra, 30–31 January 2027: games, activities, a talent show and a drawing competition.", "/kids-carnival");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="Where Learning Meets Fun" title="An Exciting Weekend" accent="for the Entire Family" lead={`Free for visiting families at the Agra edition. ${ev.timingLabel}, ${ev.dateLabel}.`} image="familyFun" crumbs={[{ label: "Kids Carnival" }]}>
        <ButtonLink href={eventPath(ev, "register")} size="lg">Register for Free</ButtonLink>
      </PageHero>
      <section className="section">
        <div className="container-site">
          <SectionHeading center eyebrow="What Is On" title="Games, Shows" accent="and Creativity" />
          <ul className="mt-10 grid gap-5 md:grid-cols-2">
            {[...carnivalHighlights, { title: "Family entertainment", text: "Performances the whole family can enjoy together.", image: "familyFun" as const }].map((h, i) => (
              <Reveal as="li" key={h.title} delay={i * 50} className={`card grid overflow-hidden sm:grid-cols-2 ${i === 4 ? "md:col-span-2" : ""}`}>
                <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[200px]"><Photo name={h.image} sizes="(min-width:768px) 25vw, 100vw" /></div>
                <div className="flex flex-col justify-center p-6"><p className="font-[family-name:var(--font-head)] text-4xl font-bold text-tint" aria-hidden>0{i + 1}</p><h3 className="text-3xl">{h.title}</h3><p className="mt-2 text-ink-2">{h.text}</p></div>
              </Reveal>
            ))}
          </ul>
          <ConceptNote className="mt-4 text-center" />
        </div>
      </section>
      <Programme ev={ev} />
      <Passport />
      <FinalCta ev={ev} />
      <JsonLd data={breadcrumbLd([{ label: "Kids Carnival", href: "/kids-carnival" }])} />
    </>
  );
}
