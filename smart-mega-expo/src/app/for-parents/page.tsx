import { ButtonLink, JsonLd, PageHero } from "@/components/ui";
import { Boards, FaqSection, FinalCta, KidsCarnival, Passport, SchoolCategories, UpcomingExhibition, WhyParents } from "@/components/sections";
import { eventPath, getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("For Parents | School Admissions 2027–28 Exhibition", "Meet schools in person, compare boards and school types, and register free for the Smart Mega School Admission Expo & Kids Carnival.", "/for-parents");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="For Parents" title="Meet the Schools." accent="Then Decide." lead="One visit, many schools, and a free carnival for the children. Entry is free for visiting families." image="counselling" crumbs={[{ label: "For Parents" }]}>
        <ButtonLink href={eventPath(ev, "register")} size="lg">Visitor Registration</ButtonLink>
        <ButtonLink href="/participating-schools" size="lg" variant="glass">Participating Schools</ButtonLink>
      </PageHero>
      <WhyParents ev={ev} />
      <UpcomingExhibition ev={ev} />
      <SchoolCategories />
      <Boards />
      <KidsCarnival ev={ev} />
      <Passport />
      <FaqSection groups={["parents"]} title="Parents Ask," accent="We Answer" />
      <FinalCta ev={ev} />
      <JsonLd data={breadcrumbLd([{ label: "For Parents", href: "/for-parents" }])} />
    </>
  );
}
