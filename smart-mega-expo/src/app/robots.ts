import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  // Preview deployments must not be indexed; production sets NEXT_PUBLIC_ALLOW_INDEXING=true.
  const allow = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
  return { rules: allow ? [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }] : [{ userAgent: "*", disallow: "/" }], sitemap: `${site.url}/sitemap.xml` };
}
