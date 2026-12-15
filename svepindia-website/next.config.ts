import type { NextConfig } from "next";
import path from "node:path";

const toArtists = "/services/bollywood-artists-and-entertainment";
const toWeddings = "/services/weddings-and-celebrations";

/** Old svepindia.com paths (see docs/url-migration-map.md). All permanent. */
const legacy: [string, string][] = [
  ["/index.php", "/"],
  ["/index.html", "/"],
  ["/privacy-policy.php", "/privacy-policy"],
  ["/artist-management", toArtists],
  ["/bollywood-singers", toArtists],
  ["/celebrity-management", toArtists],
  ["/entertainment", toArtists],
  ["/reality-show-performers", toArtists],
  ["/destination-wedding-planner", toWeddings],
  ["/luxury-wedding-planners-in-delhi", toWeddings],
  ["/wedding-organizers-in-delhi", toWeddings],
  ["/wedding-photographers", toWeddings],
  ["/wedding-planners", toWeddings],
  ["/hospitality", toWeddings],
  ["/about", "/about-us"],
  ["/about-us.php", "/about-us"],
  ["/contact", "/contact-us"],
  ["/contact-us.php", "/contact-us"],
  ["/blog", "/insights"],
  ["/services.php", "/services"],
  ["/work", "/our-work"],
  ["/portfolio", "/our-work"],
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // This app sits in a sub-folder of a larger repository; keep file tracing local.
  outputFileTracingRoot: path.join(__dirname),
  async redirects() {
    return legacy.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/assets/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};

export default config;
