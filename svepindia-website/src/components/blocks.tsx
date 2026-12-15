import Link from "next/link";
import type { EventItem, Project, Insight } from "@/content/types";
import { testimonials } from "@/content/testimonials";
import { clients } from "@/content/clients";
import { Picture } from "./Picture";
import { Button, SectionIntro } from "./ui";
import { External } from "./icons";

export function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const sizes = project.layout === "wide" ? "100vw" : "(min-width: 900px) 58vw, 100vw";
  const meta = (
    <div className="feature__meta">
      <span className="num">{String(index + 1).padStart(2, "0")}</span>
      <span>{project.category}</span>
      {project.facts.filter((f) => f.label === "Year" || f.label === "City").map((f) => <span key={f.label}>{f.value}</span>)}
    </div>
  );
  return (
    <article className={`feature feature--${project.layout}`}>
      <Link href={`/our-work/${project.slug}`} className={`feature__media${project.hero.width / project.hero.height > 3 ? " feature__media--native" : ""}`} tabIndex={-1} aria-hidden="true" data-reveal="image">
        <Picture image={project.hero} sizes={sizes} />
      </Link>
      <div className="feature__body" data-reveal="up">
        {meta}
        <h3 className="feature__title"><Link href={`/our-work/${project.slug}`}>{project.title}</Link></h3>
        <p className="feature__text">{project.overview[0]}</p>
        <Button href={`/our-work/${project.slug}`} variant="ghost" size="sm">View project</Button>
      </div>
    </article>
  );
}

const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", timeZone: "Asia/Kolkata" }) : "");

export function EventFeature({ event }: { event: EventItem }) {
  const startDay = day(event.start);
  const endDay = day(event.end);
  const month = event.start ? new Date(event.start).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : event.dateLabel;
  return (
    <article className="event-feature on-dark">
      <div className="event-feature__date">
        <span className="label" style={{ color: "var(--navy)" }}>Upcoming</span>
        <div>
          <div className="event-feature__day">{startDay}{endDay && endDay !== startDay ? `–${endDay}` : ""}</div>
          <div className="event-feature__month">{month}</div>
        </div>
      </div>
      <div className="event-feature__body">
        <span className="label">{event.category} · {event.city}</span>
        <h3 className="event-feature__title"><Link href={`/events/${event.slug}`} style={{ textDecoration: "none" }}>{event.name}</Link></h3>
        <p className="muted">{event.summary}</p>
        <dl className="event-facts">
          {event.venue && <div><dt>Venue</dt><dd>{event.venue}{event.address ? `, ${event.address}` : ""}</dd></div>}
          {event.timeLabel && <div><dt>Timing</dt><dd>{event.timeLabel}</dd></div>}
        </dl>
        <div className="btn-row">
          <Button href={`/events/${event.slug}`} variant="accent">Event details</Button>
          {event.actions.slice(0, 2).map((a) => <Button key={a.href} href={a.href} variant="ghost" track={a.kind}>{a.label}</Button>)}
        </div>
      </div>
    </article>
  );
}

export function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="event-card">
      <p className="event-card__date">{event.dateLabel} · {event.city}</p>
      <div>
        <span className="card__meta">{event.category}</span>
        <h3 style={{ marginTop: 8 }}><Link href={`/events/${event.slug}`}>{event.name}</Link></h3>
        <p className="muted" style={{ marginTop: 12 }}>{event.summary}</p>
        <div className="btn-row" style={{ marginTop: 20 }}>
          <Button href={`/events/${event.slug}`} variant="ghost" size="sm">Event details</Button>
          {event.website && <a className="text-link" href={event.website} target="_blank" rel="noopener" style={{ alignSelf: "center" }}>Event website <External /><span className="sr-only"> (opens in a new tab)</span></a>}
        </div>
      </div>
      {event.image && <div className="event-card__media"><Picture image={event.image} sizes="(min-width: 900px) 320px, 100vw" /></div>}
    </article>
  );
}

export function InsightCard({ post }: { post: Insight }) {
  const hasPage = !!post.body?.length;
  return (
    <article className="card">
      {post.image && <div className="card__media"><Picture image={post.image} sizes="(min-width: 900px) 33vw, 100vw" /></div>}
      <p className="card__meta">{post.category}{post.date ? ` · ${new Date(post.date).toLocaleDateString("en-IN", { dateStyle: "medium" })}` : ""}</p>
      <h3>{hasPage ? <Link href={`/insights/${post.slug}`}>{post.title}</Link> : post.title}</h3>
      <p>{post.excerpt}</p>
    </article>
  );
}

/** Hidden until SVEP supplies verified testimonials (src/content/testimonials.ts). */
export function Testimonials() {
  if (!testimonials.length) return null;
  return (
    <section className="section section--alt" aria-labelledby="testimonials-title">
      <div className="container">
        <SectionIntro label="Client words" title="What our clients say" id="testimonials-title" />
        <div className="card-grid">
          {testimonials.map((t) => (
            <figure key={t.name} className="card" style={{ margin: 0 }}>
              <blockquote className="lead" style={{ margin: 0 }}>&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="muted"><strong style={{ color: "var(--navy)" }}>{t.name}</strong>, {t.role}, {t.company}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Hidden until SVEP supplies client logos it may show (src/content/clients.ts). */
export function ClientLogos() {
  if (!clients.length) return null;
  return (
    <section className="section section--tight" aria-labelledby="clients-title">
      <div className="container">
        <SectionIntro label="Clients" title="Brands we have worked with" id="clients-title" />
        <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 1, background: "var(--line)" }}>
          {clients.map((c) => (
            // eslint-disable-next-line @next/next/no-img-element
            <li key={c.name} style={{ background: "#fff", display: "grid", placeItems: "center", padding: 32 }}><img src={c.logo} alt={c.name} width={c.width} height={c.height} loading="lazy" style={{ maxHeight: 56, width: "auto" }} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
