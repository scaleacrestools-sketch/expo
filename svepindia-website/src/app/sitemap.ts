import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { projects } from "@/content/projects";
import { events } from "@/content/events";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = [
    ["/", 1], ["/about-us", 0.8], ["/services", 0.9], ["/our-work", 0.8], ["/events", 0.8], ["/gallery", 0.6], ["/insights", 0.5], ["/contact-us", 0.8], ["/privacy-policy", 0.2],
    ...services.map((s) => [`/services/${s.slug}`, 0.8]),
    ...projects.map((p) => [`/our-work/${p.slug}`, 0.6]),
    ...events.map((e) => [`/events/${e.slug}`, 0.7]),
  ] as [string, number][];
  return paths.map(([p, priority]) => ({ url: `${site.url}${p === "/" ? "" : p}`, lastModified: now, priority }));
}
