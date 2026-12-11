import type { MetadataRoute } from "next";
import { cities, eventPath, events, getEventsForCity } from "@/data/events";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const statics = ["", "/about-us", "/events", "/for-parents", "/exhibit-with-us", "/sponsorship", "/participating-schools", "/kids-carnival", "/school-passport", "/school-excellence-awards", "/gallery", "/faqs", "/contact-us", "/privacy-policy", "/terms-and-conditions", "/cancellation-policy"];
  const subs = ["", "register", "schools", "exhibit", "book-stall", "floor-plan", "schedule", "sponsorship"];
  return [
    ...statics.map((p) => ({ url: `${site.url}${p || "/"}`, lastModified: now, priority: p === "" ? 1 : 0.7 })),
    // Planned cities (no edition yet) get an interest page; cities with an edition are represented by the edition URLs.
    ...cities.filter((c) => getEventsForCity(c.slug).length === 0).map((c) => ({ url: `${site.url}/events/${c.slug}`, lastModified: now, priority: 0.4 })),
    ...events.flatMap((e) => subs.map((s) => ({ url: `${site.url}${eventPath(e, s)}`, lastModified: now, priority: s === "" ? 0.9 : 0.6 }))),
  ];
}
