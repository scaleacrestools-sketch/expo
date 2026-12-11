import type { Metadata } from "next";
import type { EventEdition } from "@/lib/types";
import { site } from "@/data/site";
import { cities, eventPath } from "@/data/events";

export function pageMeta(title: string, description: string, path: string, noindex = false): Metadata {
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path }, robots: noindex ? { index: false, follow: true } : undefined };
}

export const breadcrumbLd = (items: { label: string; href: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [{ label: "Home", href: "/" }, ...items].map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: `${site.url}${it.href}` })),
});

export const faqLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** Event structured data is produced only for announced editions with confirmed dates and venue. */
export function eventLd(ev: EventEdition) {
  if (["planned", "coming-soon"].includes(ev.status)) return null;
  const city = cities.find((c) => c.slug === ev.citySlug);
  const status = ev.status === "cancelled" ? "EventCancelled" : ev.status === "postponed" ? "EventPostponed" : "EventScheduled";
  return {
    "@context": "https://schema.org", "@type": "ExhibitionEvent", name: ev.name, startDate: ev.startsAt, endDate: ev.endsAt,
    eventStatus: `https://schema.org/${status}`, eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: ev.venue.name, address: { "@type": "PostalAddress", streetAddress: ev.venue.address, addressLocality: city?.name, addressRegion: city?.state, addressCountry: "IN" } },
    image: [`${site.url}/images/agra-hero.webp`], description: ev.seo.description, isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR", availability: "https://schema.org/InStock", url: `${site.url}${eventPath(ev, "register")}` },
    organizer: { "@type": "Organization", name: site.organiser, url: site.url },
  };
}
