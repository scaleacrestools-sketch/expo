import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/lp/placement-track/apply", "/lp/placement-track/dashboard", "/thankyou", "/api/"] }],
  };
}
