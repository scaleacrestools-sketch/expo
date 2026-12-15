import { services } from "@/content/services";
import { pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { Button, ContactCta, PageHero } from "@/components/ui";
import Link from "next/link";

export const metadata = pageMeta(
  "Event Management Services",
  "Corporate event management, seminars and conferences, MICE, exhibitions, brand promotion, Bollywood artists, fashion shows, virtual shows, government projects and weddings by Smart Vision Event & Promotions.",
  "/services",
);

export default function Services() {
  return (
    <>
      <PageHero
        label="Services"
        title="Everything your event needs, under one roof."
        lead="Full-spectrum event services and innovative solutions, customised to fit your requirements."
        crumbs={[{ name: "Services", href: "/services" }]}
        mark="360°"
      />
      <section className="section" aria-label="All services">
        <div className="container service-index">
          {services.map((s, i) => (
            <article key={s.slug} className="service-block">
              <Link href={`/services/${s.slug}`} className="service-block__media" tabIndex={-1} aria-hidden="true" data-reveal="image">
                <Picture image={s.image} sizes="(min-width: 900px) 58vw, 100vw" />
              </Link>
              <div className="service-block__body" data-reveal="up">
                <div className="service-block__num">{String(i + 1).padStart(2, "0")}</div>
                <h2><Link href={`/services/${s.slug}`}>{s.title}</Link></h2>
                <p>{s.intro}</p>
                <Button href={`/services/${s.slug}`} variant="ghost" size="sm">Explore<span className="sr-only"> {s.title}</span></Button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <ContactCta />
    </>
  );
}
