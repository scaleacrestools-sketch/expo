import { insights } from "@/content/insights";
import { pageMeta } from "@/lib/seo";
import { ContactCta, PageHero } from "@/components/ui";
import { InsightCard } from "@/components/blocks";

export const metadata = pageMeta("Insights", "Ideas and guides from Smart Vision Event & Promotions on destination weddings and event planning in India.", "/insights");

export default function Insights() {
  return (
    <>
      <PageHero label="Insights" title="Ideas for your next event." lead="Guides and inspiration from our planners." crumbs={[{ name: "Insights", href: "/insights" }]} mark="Ideas" />
      <section className="section" aria-label="Articles">
        <div className="container card-grid">{insights.map((p) => <InsightCard key={p.slug} post={p} />)}</div>
      </section>
      <ContactCta />
    </>
  );
}
