import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const paths = ["", "/residences", "/virtual-tour", "/floor-plans", "/amenities", "/clubhouse", "/wellness", "/location", "/connectivity", "/about", "/specifications", "/gallery", "/contact", "/privacy-policy", "/disclaimer"];
  return paths.map((p) => ({ url: base + p, lastModified: new Date("2026-12-04"), changeFrequency: "monthly" as const, priority: p ? 0.7 : 1 }));
}
