import Link from "next/link";
import "./home.css";
import { site, telHref, mailHref } from "@/content/site";
import { services } from "@/content/services";
import { projects } from "@/content/projects";
import { upcomingEvents } from "@/content/events";
import { gallery } from "@/content/gallery";
import { insights } from "@/content/insights";
import { img, concept } from "@/lib/images";
import { pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { Hero } from "@/components/Hero";
import { ServicesShowcase } from "@/components/ServicesShowcase";
import { GalleryGrid } from "@/components/GalleryGrid";
import { ClientLogos, Testimonials } from "@/components/blocks";

export const revalidate = 3600; // upcoming / past events are re-evaluated hourly

export const metadata = { ...pageMeta(site.title, site.description, "/"), title: { absolute: site.title } };

const featured = ["fmc-surge-conference", "busy-partner-connect-2020", "rotary-district-3012-thanksgiving-ceremony", "smart-franchise-expo-noida-2024"]
  .map((s) => projects.find((p) => p.slug === s)!);

/** Composed home gallery: order sets each photograph's place in the layout (home.css .h-gal__item--N). */
const galleryPicks = [
  "gallery/awards-ceremony-smart-vision",
  "gallery/mp-products-lamp-lighting",
  "gallery/district-training-camp",
  "gallery/busy-partner-connect-group",
  "gallery/venue-exhibition-floor",
  "gallery/audience-seminar",
].map((k) => gallery.find((g) => g.image.key === k)!);

const EXPO_SLUG = "smart-mega-school-admission-expo-agra-2027";
/** School Expo concept visuals (AI-generated for the event's own website, labelled as concepts wherever shown). */
const expoImages = {
  hall: concept("school-expo", "Concept visual: parents and children meeting school representatives at premium exhibition booths"),
  consult: img("events/school-expo-consult", "Concept visual: a school representative talking with parents and their daughter at a stall"),
  carnival: img("events/school-expo-carnival", "Concept visual: children playing ring-toss games at a family carnival"),
};

/** Introduction: an illustration of event production (concept, labelled), not a team portrait. */
const production = concept("production-team", "Concept visual: an event production crew preparing a lit stage set with LED screens and lighting rigs");
const ctaImage = concept("awards", "Concept visual: an award presented on an elegant stage with navy and coral lighting");

function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="h-link" href={href}>
      {children}
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
    </Link>
  );
}

function Eyebrow({ n, children }: { n: string; children: React.ReactNode }) {
  return <p className="h-eyebrow"><span>{n}</span>{children}</p>;
}

const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", timeZone: "Asia/Kolkata" }) : "");
const monthYear = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "");

export default function Home() {
  const upcoming = upcomingEvents();
  const expo = upcoming.find((e) => e.slug === EXPO_SLUG);
  const others = upcoming.filter((e) => e.slug !== EXPO_SLUG);
  return (
    <div className="home">
      <Hero />

      {/* 02 — Introduction */}
      <section id="intro" className="h-section h-intro" aria-labelledby="intro-title">
        <div className="h-wrap">
          <Eyebrow n="01">Who we are</Eyebrow>
          <h2 id="intro-title" className="h-statement" data-reveal="up">
            An award-winning event management company from <em>Agra</em> and <em>Delhi NCR</em>, turning <em>your vision into reality</em> for more than two decades.
          </h2>
          <div className="h-intro__cols" data-reveal="up">
            <p className="h-body">More than 1,200 events across India, from corporate conferences and exhibitions to brand promotions and celebrations. One team handles venue, hospitality, décor, catering, celebrity management and entertainment.</p>
            <dl className="h-intro__facts">
              {site.offices.map((o) => (
                <div key={o.city}><dt>{o.label}</dt><dd>{o.city}</dd></div>
              ))}
            </dl>
            <div className="h-intro__link"><ArrowLink href="/about-us">About Smart Vision</ArrowLink></div>
          </div>
        </div>
        <figure className="h-wrap h-intro__image" data-reveal="image-soft">
          <Picture image={production} sizes="(min-width: 1700px) 1680px, 100vw" />
          <figcaption>Event production · Concept visual</figcaption>
        </figure>
      </section>

      {/* 03 — Featured work */}
      <section className="h-section h-work" aria-labelledby="work-title">
        <div className="h-wrap h-head">
          <div>
            <Eyebrow n="02">Selected work</Eyebrow>
            <h2 id="work-title" className="h-title" data-reveal="up">Events we have <em>brought to life</em></h2>
          </div>
          <ArrowLink href="/our-work">All projects</ArrowLink>
        </div>
        <ol className="h-work__list">
          {featured.map((p, i) => {
            const kind = i === 0 ? "full" : i === 3 ? "native" : i % 2 ? "left" : "right";
            return (
              <li key={p.slug} className={`h-proj h-proj--${kind}`}>
                <Link href={`/our-work/${p.slug}`} className="h-proj__media" data-reveal="image-soft" tabIndex={-1} aria-hidden="true">
                  <Picture image={p.hero} sizes={kind === "full" ? "100vw" : kind === "native" ? "(min-width: 900px) 84vw, 100vw" : "(min-width: 900px) 62vw, 100vw"} />
                  {kind === "native" && <span className="h-proj__label">Campaign artwork</span>}
                </Link>
                <div className="h-proj__text" data-reveal="up">
                  <div className="h-proj__lead">
                    <p className="h-proj__meta"><span>{String(i + 1).padStart(2, "0")}</span>{p.category}</p>
                    <h3 className="h-proj__title"><Link href={`/our-work/${p.slug}`}>{p.title}</Link></h3>
                  </div>
                  <div className="h-proj__desc">
                    <p className="h-body">{p.overview[0]}</p>
                    <ArrowLink href={`/our-work/${p.slug}`}>View project</ArrowLink>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 04 — Services */}
      <section className="h-section h-services" aria-labelledby="services-title">
        <div className="h-wrap h-head">
          <div>
            <Eyebrow n="03">What we do</Eyebrow>
            <h2 id="services-title" className="h-title" data-reveal="up">Ten disciplines. <em>One team.</em></h2>
          </div>
          <ArrowLink href="/services">All services</ArrowLink>
        </div>
        <div className="h-wrap">
          <ServicesShowcase items={services.map(({ slug, title, short, image }) => ({ slug, title, short, image }))} />
        </div>
      </section>

      {/* 05 — Featured event: Smart Mega School Admission Expo (shown while it is upcoming) */}
      {expo && (
        <section className="h-section h-expo" aria-labelledby="expo-title">
          <div className="h-wrap h-head">
            <div>
              <Eyebrow n="04">Featured event</Eyebrow>
              <h2 id="expo-title" className="h-title" data-reveal="up">Our next <em>experience</em></h2>
            </div>
            <ArrowLink href="/events">All events</ArrowLink>
          </div>

          <article className="h-wrap h-expo__card" aria-labelledby="expo-name">
            <figure className="h-expo__stage" data-reveal="image-soft">
              <Picture image={expoImages.hall} className="h-expo__photo" sizes="(min-width: 1700px) 1680px, 100vw" />
              <div className="h-expo__overlay">
                {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
                <img className="h-expo__logo" src="/assets/brand/school-expo-logo.webp" width={586} height={221} alt="Smart Mega School Admission Expo & Kids Carnival" />
                <p className="h-expo__date" aria-hidden="true">
                  <span className="h-expo__days">{day(expo.start)}&ndash;{day(expo.end)}</span>
                  <span className="h-expo__month">{monthYear(expo.start)}</span>
                </p>
              </div>
              <figcaption className="h-expo__concept">Concept visual of the planned exhibition, not a photograph of a past event</figcaption>
            </figure>

            <div className="h-expo__body">
              <div className="h-expo__intro" data-reveal="up">
                <p className="h-expo__tag">{expo.category} · {expo.city} · First edition</p>
                <h3 id="expo-name" className="h-expo__title"><Link href={`/events/${expo.slug}`}>{expo.name}</Link></h3>
                <p className="h-body">{expo.summary}</p>
                <dl className="h-expo__facts">
                  <div><dt>Dates</dt><dd>{expo.dateLabel}</dd></div>
                  {expo.timeLabel && <div><dt>Timings</dt><dd>{expo.timeLabel}</dd></div>}
                  {expo.venue && <div><dt>Venue</dt><dd>{expo.venue}, {expo.address?.replace(", Uttar Pradesh", "")}</dd></div>}
                </dl>
              </div>
              <ul className="h-expo__actions" data-reveal="up">
                {expo.actions.map((a, i) => (
                  <li key={a.href}>
                    <a className={`h-expo__action${i === 0 ? " h-expo__action--accent" : ""}`} href={a.href} target="_blank" rel="noopener" data-track={a.kind}>
                      <span>{a.label}</span>
                      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                      <span className="sr-only"> (opens the School Expo website in a new tab)</span>
                    </a>
                  </li>
                ))}
                <li className="h-expo__more"><ArrowLink href={`/events/${expo.slug}`}>Event details on this site</ArrowLink></li>
              </ul>
            </div>

            <div className="h-expo__pair">
              {[expoImages.consult, expoImages.carnival].map((im, i) => (
                <figure key={im.key} className={`h-expo__still h-expo__still--${i + 1}`} data-reveal="image-soft">
                  <Picture image={im} sizes="(min-width: 900px) 50vw, 100vw" />
                  <figcaption>{i === 0 ? "Parents meet schools for admissions 2027–28" : "Kids Carnival for visiting families"}<span>Concept visual</span></figcaption>
                </figure>
              ))}
            </div>
          </article>
        </section>
      )}

      {/* 05b — Any other upcoming events */}
      {others.length > 0 && (
        <section className="h-section h-events" aria-labelledby="events-title">
          <div className="h-wrap h-head">
            <div>
              <Eyebrow n="04">Upcoming</Eyebrow>
              <h2 id="events-title" className="h-title" data-reveal="up">Be <em>there</em></h2>
            </div>
            <ArrowLink href="/events">All events</ArrowLink>
          </div>
          {others.map((e) => (
            <article key={e.slug} className="h-wrap h-event" data-reveal="up">
              <div className="h-event__art" aria-hidden="true">
                <span className="h-event__tag">{e.category} · {e.city}</span>
                <span className="h-event__day">{day(e.start)}{e.end && day(e.end) !== day(e.start) ? `–${day(e.end)}` : ""}</span>
                <span className="h-event__month">{monthYear(e.start) || e.dateLabel}</span>
              </div>
              <div className="h-event__body">
                <p className="h-event__when">{e.dateLabel}{e.timeLabel ? ` · ${e.timeLabel}` : ""}</p>
                <h3 className="h-event__title"><Link href={`/events/${e.slug}`}>{e.name}</Link></h3>
                <p className="h-body">{e.summary}</p>
                <ul className="h-event__actions">
                  {e.actions.map((a, i) => (
                    <li key={a.href}>
                      <a className={i === 0 ? "h-btn h-btn--accent" : "h-btn"} href={a.href} target="_blank" rel="noopener" data-track={a.kind}>
                        {a.label}<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                  <li><ArrowLink href={`/events/${e.slug}`}>Event details</ArrowLink></li>
                </ul>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 06 — Experience */}
      <section className="h-section h-stats" aria-labelledby="stats-title">
        <div className="h-wrap">
          <Eyebrow n="05">Our experience</Eyebrow>
          <h2 id="stats-title" className="h-title" data-reveal="up">Serving the event industry <em>for 22 years</em></h2>
          <dl className="h-stats__grid" data-reveal="up">
            {site.stats.map((s) => (
              <div className="h-stat" key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}<span>{s.suffix}</span></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 07 — Clients (hidden until verified logos exist) */}
      <ClientLogos />

      {/* 08 — Gallery */}
      <section className="h-section h-gallery" aria-labelledby="gallery-title">
        <div className="h-wrap h-head">
          <div>
            <Eyebrow n="06">Gallery</Eyebrow>
            <h2 id="gallery-title" className="h-title" data-reveal="up">Moments from <em>our events</em></h2>
          </div>
          <ArrowLink href="/gallery">Open the gallery</ArrowLink>
        </div>
        <div className="h-wrap">
          <GalleryGrid items={galleryPicks} variant="editorial" />
        </div>
      </section>

      {/* 09 — Testimonials (hidden until verified) */}
      <Testimonials />

      {/* 10 — Insights */}
      <section className="h-section h-insights" aria-labelledby="insights-title">
        <div className="h-wrap h-head">
          <div>
            <Eyebrow n="07">Insights</Eyebrow>
            <h2 id="insights-title" className="h-title" data-reveal="up">Ideas for your <em>next event</em></h2>
          </div>
          <ArrowLink href="/insights">All insights</ArrowLink>
        </div>
        <div className="h-wrap h-insights__grid">
          {insights.map((p) => (
            <article key={p.slug} className="h-post" data-reveal="up">
              {p.image && <Link href="/insights" className="h-post__media" tabIndex={-1} aria-hidden="true"><Picture image={p.image} sizes="(min-width: 900px) 46vw, 100vw" /></Link>}
              <p className="h-post__cat">{p.category}</p>
              <h3 className="h-post__title"><Link href="/insights">{p.title}</Link></h3>
              <p className="h-body">{p.excerpt}</p>
              <ArrowLink href="/insights">Read more<span className="sr-only">: {p.title}</span></ArrowLink>
            </article>
          ))}
        </div>
      </section>

      {/* 11 — Contact */}
      <section className="h-cta" aria-labelledby="cta-title">
        <div className="h-cta__media"><Picture image={ctaImage} alt="" sizes="(min-width: 1000px) 50vw, 100vw" /><span className="concept-tag h-cta__concept">Concept visual</span></div>
        <div className="h-wrap h-cta__inner">
          <Eyebrow n="08">Contact</Eyebrow>
          <h2 id="cta-title" className="h-cta__title" data-reveal="up">Let&rsquo;s create something <em>extraordinary.</em></h2>
          <div className="h-cta__row" data-reveal="up">
            <Link className="h-btn h-btn--accent h-btn--lg" href="/contact-us">Plan your event with us</Link>
            <ul className="h-cta__contact">
              <li><a href={telHref(0)} data-track="phone">{site.phones[0].display}</a></li>
              <li><a href={mailHref()} data-track="email">{site.email}</a></li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
