import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/** Indexing stays off until the client approves public release (NEXT_PUBLIC_ALLOW_INDEXING=true). */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "true") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: `${base}/sitemap.xml` };
}
