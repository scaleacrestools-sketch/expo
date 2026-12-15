import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { events, getEvent, isUpcoming } from "@/content/events";
import { site, telHref, mailHref } from "@/content/site";
import { absolute, JsonLd, pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { Button, ContactCta, PageHero } from "@/components/ui";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => events.map((e) => ({ slug: e.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = getEvent((await params).slug);
  return e ? pageMeta(`${e.name}, ${e.city} ${e.dateLabel}`, e.summary, `/events/${e.slug}`) : {};
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = getEvent((await params).slug);
  if (!e) notFound();
  const upcoming = isUpcoming(e);
  const ld = e.start && e.venue ? {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.name,
    description: e.summary,
    startDate: e.start,
    endDate: e.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: e.venue, address: { "@type": "PostalAddress", streetAddress: e.address, addressLocality: e.city, addressCountry: "IN" } },
    organizer: { "@type": "Organization", name: site.name, url: site.url },
    url: absolute(`/events/${e.slug}`),
    image: absolute("/og-default.jpg"),
    ...(e.summary.includes("free") ? { isAccessibleForFree: true } : {}),
  } : null;

  return (
    <>
      {ld && <JsonLd data={ld} />}
      <PageHero label={`${upcoming ? "Upcoming" : "Past event"} · ${e.category}`} title={e.name} lead={`${e.dateLabel} · ${e.city}`} crumbs={[{ name: "Events", href: "/events" }, { name: e.name, href: `/events/${e.slug}` }]} mark={e.dateLabel.slice(-4)}>
        {upcoming && <div className="btn-row">{e.actions.map((a, i) => <Button key={a.href} href={a.href} variant={i === 0 ? "accent" : "ghost"} track={a.kind}>{a.label}</Button>)}</div>}
      </PageHero>

      <section className="section" aria-labelledby="about-title">
        <div className="container split">
          <div className="sticky-col">
            <span className="label">Event information</span>
            <dl className="facts" style={{ marginTop: 28 }}>
              <div><dt>Date</dt><dd>{e.dateLabel}</dd></div>
              {e.timeLabel && <div><dt>Timing</dt><dd>{e.timeLabel}</dd></div>}
              <div><dt>City</dt><dd>{e.city}</dd></div>
              {e.venue && <div><dt>Venue</dt><dd>{e.venue}{e.address && <span style={{ display: "block", fontWeight: 500, color: "var(--muted)", fontSize: "1rem" }}>{e.address}</span>}</dd></div>}
            </dl>
            {e.venue && (
              <p style={{ marginTop: 20 }}><a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue} ${e.address ?? ""}`)}`} target="_blank" rel="noopener">Open venue in Google Maps<span className="sr-only"> (opens in a new tab)</span></a></p>
            )}
          </div>
          <div>
            <h2 id="about-title" className="h2">About the event</h2>
            <div className="prose lead" style={{ marginTop: 24 }}><p>{e.summary}</p>{e.details.map((d) => <p key={d}>{d}</p>)}</div>
            {e.image && <figure className="figure" style={{ marginTop: 40 }}><Picture image={e.image} sizes="(min-width: 900px) 58vw, 100vw" /><figcaption>{e.image.alt}.</figcaption></figure>}
            {e.highlights && (
              <div style={{ marginTop: 56 }}>
                <h2 className="h3">Programme</h2>
                {e.highlights.map((h) => (
                  <div key={h.title} style={{ marginTop: 28 }}>
                    <h3 className="card__meta" style={{ marginBottom: 8 }}>{h.title}</h3>
                    <ul className="cap-list">{h.items.map((it) => <li key={it}><div><h3>{it}</h3></div></li>)}</ul>
                  </div>
                ))}
              </div>
            )}
            <div className="notice" style={{ marginTop: 56 }}>
              <h3>{upcoming ? "Registrations, stalls and sponsorship" : "Event website"}</h3>
              <p>{upcoming ? "Visitor registration, stall booking and sponsorship enquiries are handled on the event's own website." : "Find out more on the event's own website."} Questions? Call <a className="text-link" href={telHref()} data-track="phone">{site.phones[0].display}</a> or <a className="text-link" href={mailHref(e.name)} data-track="email">email us</a>.</p>
              <div className="btn-row" style={{ marginTop: 20 }}>{e.actions.map((a) => <Button key={a.href} href={a.href} variant="ghost" size="sm" track={a.kind}>{a.label}</Button>)}</div>
            </div>
          </div>
        </div>
      </section>
      <ContactCta />
    </>
  );
}
