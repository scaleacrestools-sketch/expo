import { JsonLd, PageHero } from "@/components/ui";
import { Boards, FinalCta, ParticipatingSchools, SchoolCategories } from "@/components/sections";
import { getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Participating Schools | School Admission Exhibition", "Browse schools exhibiting at Smart Mega School Admission Expo by city, edition, school type, board and classes. Lists are published as schools are confirmed.", "/participating-schools");

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Participating Schools" title="Meet the Institutions" accent="Shaping Tomorrow" lead="Only schools whose participation the organiser has confirmed are listed." image="daySchool" crumbs={[{ label: "Participating Schools" }]} />
      <ParticipatingSchools />
      <SchoolCategories />
      <Boards />
      <FinalCta ev={getFeaturedEvent()} />
      <JsonLd data={breadcrumbLd([{ label: "Participating Schools", href: "/participating-schools" }])} />
    </>
  );
}
