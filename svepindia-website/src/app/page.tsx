import Link from "next/link";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { projects } from "@/content/projects";
import { upcomingEvents } from "@/content/events";
import { gallery } from "@/content/gallery";
import { insights } from "@/content/insights";
import { img } from "@/lib/images";
import { pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { Button, ContactCta, SectionIntro } from "@/components/ui";
import { ServiceList } from "@/components/ServiceList";
import { GalleryGrid } from "@/components/GalleryGrid";
import { ClientLogos, EventFeature, FeaturedProject, InsightCard, Testimonials } from "@/components/blocks";

export const revalidate = 3600; // upcoming / past events are re-evaluated hourly

export const metadata = { ...pageMeta(site.title, site.description, "/"), title: { absolute: site.title } };

const hero = img("hero/conference-stage", "A conference stage lit in blue with large LED screens and a presenter facing a seated audience");
const featured = ["fmc-surge-conference", "busy-partner-connect-2020", "rotary-district-3012-thanksgiving-ceremony", "smart-franchise-expo-noida-2024"]
  .map((s) => projects.find((p) => p.slug === s)!)
  .map((p, i) => ({ ...p, layout: (["wide", "split-left", "split-right", "wide"] as const)[i] }));

export default function Home() {
  const upcoming = upcomingEvents();
  return (
    <>
      {/* 01 — Hero */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__media"><Picture image={hero} priority sizes="100vw" /></div>
        <p className="hero__meta">Agra · New Delhi · Across India</p>
        <div className="container hero__content">
          <span className="label" data-hero-line="1">{site.name}</span>
          <h1 id="hero-title" className="hero__title" style={{ marginTop: 24 }}>
            <span data-hero-line="2">Creating experiences.</span>
            <span data-hero-line="3" className="accent">Connecting people.</span>
          </h1>
          <div className="hero__bottom" data-hero-line="4">
            <div>
              <p className="hero__lead">Corporate events, conferences, exhibitions, brand promotions and celebrations, planned and delivered for over 22 years.</p>
              <div className="btn-row" style={{ marginTop: 28 }}>
                <Button href="/contact-us" variant="accent">Plan your event</Button>
                <Button href="/our-work" variant="ghost">See our work</Button>
              </div>
            </div>
            <a className="scroll-cue" href="#intro"><span className="scroll-cue__line" aria-hidden="true" /> Scroll</a>
          </div>
        </div>
      </section>

      {/* 02 — Introduction */}
      <section id="intro" className="section" aria-labelledby="intro-title">
        <div className="container grid-12">
          <div className="intro" data-reveal="up">
            <span className="label">Who we are</span>
            <h2 id="intro-title" className="statement" style={{ marginTop: 28 }}>
              An award-winning corporate event management company, turning <em>your vision into reality</em> from Agra and Delhi NCR for more than two decades.
            </h2>
          </div>
          <div className="intro__aside" data-reveal="up">
            <p className="lead muted">With a track record of more than 1,200 events across India, from grand corporate galas to intimate social gatherings, we are a one-stop hub for everything an event needs: venue, hospitality, décor, catering, celebrity management and entertainment.</p>
            <p className="intro__services" aria-label="Our main services">
              {services.slice(0, 6).map((s, i) => (
                <span key={s.slug}>{i > 0 && <span aria-hidden="true">/</span>}<Link href={`/services/${s.slug}`}>{s.title}</Link></span>
              ))}
            </p>
            <div><Button href="/about-us" variant="ghost">Explore our story</Button></div>
          </div>
        </div>
      </section>

      {/* 03 — Featured work */}
      <section className="section section--alt" aria-labelledby="work-title">
        <div className="container">
          <SectionIntro label="Selected work" title="Events we have brought to life" id="work-title" action={<Button href="/our-work" variant="ghost" size="sm">View all projects</Button>} />
          <div className="work-list">
            {featured.map((p, i) => <FeaturedProject key={p.slug} project={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* 04 — Services */}
      <section className="section section--dark" aria-labelledby="services-title">
        <div className="container">
          <SectionIntro label="What we do" title="Full-spectrum event services" id="services-title" text="Ten disciplines, one team. Choose a service to see how we deliver it." action={<Button href="/services" variant="ghost" size="sm">All services</Button>} />
          <ServiceList items={services.map(({ slug, title, short, image }) => ({ slug, title, short, image }))} />
        </div>
      </section>

      {/* 05 — Upcoming events (hidden when none) */}
      {upcoming.length > 0 && (
        <section className="section" aria-labelledby="events-title">
          <div className="container">
            <SectionIntro label="Upcoming events" title="Be there" id="events-title" action={<Button href="/events" variant="ghost" size="sm">All events</Button>} />
            <div style={{ display: "grid", gap: 24 }}>
              {upcoming.map((e) => <EventFeature key={e.slug} event={e} />)}
            </div>
          </div>
        </section>
      )}

      {/* 06 — Experience */}
      <section className="section section--ink" aria-labelledby="stats-title">
        <div className="container">
          <SectionIntro label="Our experience" title="Serving the event industry for 22 years" id="stats-title" />
          <dl className="stats" data-reveal="up">
            {site.stats.map((s) => (
              <div className="stat" key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd style={{ margin: 0 }}>
                  <div className="stat__value">{s.value}<sup>{s.suffix}</sup></div>
                  <div className="stat__label" aria-hidden="true">{s.label}</div>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 07 — Clients (hidden until verified logos exist) */}
      <ClientLogos />

      {/* 08 — Gallery */}
      <section className="section" aria-labelledby="gallery-title">
        <div className="container">
          <SectionIntro label="Gallery" title="Moments from our events" id="gallery-title" action={<Button href="/gallery" variant="ghost" size="sm">Open the gallery</Button>} />
          <GalleryGrid items={gallery.slice(0, 8)} />
        </div>
      </section>

      {/* 09 — Testimonials (hidden until verified) */}
      <Testimonials />

      {/* 10 — Insights */}
      <section className="section section--alt" aria-labelledby="insights-title">
        <div className="container">
          <SectionIntro label="Insights" title="Ideas for your next event" id="insights-title" action={<Button href="/insights" variant="ghost" size="sm">All insights</Button>} />
          <div className="card-grid">
            {insights.map((p) => <InsightCard key={p.slug} post={p} />)}
          </div>
        </div>
      </section>

      {/* 11 — Contact CTA */}
      <ContactCta />
    </>
  );
}
