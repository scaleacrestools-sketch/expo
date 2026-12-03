import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  async headers() {
    return [
      { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" ? "all" : "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
