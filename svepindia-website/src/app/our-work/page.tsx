import { projects, projectCategories } from "@/content/projects";
import { pageMeta } from "@/lib/seo";
import { ContactCta, PageHero } from "@/components/ui";
import { ProjectGrid } from "@/components/ProjectGrid";

export const metadata = pageMeta("Our Work", "Conferences, partner meets, ceremonies, brand events and exhibitions delivered by Smart Vision Event & Promotions.", "/our-work");

export default function Work() {
  return (
    <>
      <PageHero label="Our work" title="Stages set, audiences moved." lead="A selection of conferences, partner meets, ceremonies, brand events and exhibitions from our portfolio." crumbs={[{ name: "Our Work", href: "/our-work" }]} mark="Work" />
      <section className="section" aria-label="Projects">
        <div className="container"><ProjectGrid projects={projects} categories={projectCategories} /></div>
      </section>
      <ContactCta />
    </>
  );
}
