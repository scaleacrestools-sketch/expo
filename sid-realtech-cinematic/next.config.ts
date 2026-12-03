import type { NextConfig } from "next";

// STATIC_EXPORT=1 produces a plain static site in out/ for Netlify Drop (no server, no proxy gate).
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export" as const, trailingSlash: false } : {}),
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  ...(staticExport ? {} : { headers }),
};

async function headers() {
    return [
      { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" ? "all" : "noindex, nofollow" }] },
    ];
}

export default nextConfig;
