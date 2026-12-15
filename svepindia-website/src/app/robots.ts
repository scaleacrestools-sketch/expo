import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  // Indexing is opt-in so previews and staging never compete with the live site.
  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "true") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }], sitemap: `${site.url}/sitemap.xml`, host: site.url };
}
