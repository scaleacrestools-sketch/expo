import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SiteEffects } from "@/components/client";
import { Analytics } from "@/components/Analytics";
import { site } from "@/content/site";
import { JsonLd, organizationLd } from "@/lib/seo";

const manrope = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], variable: "--font-manrope", display: "swap" });
const indexable = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.short}` },
  description: site.description,
  applicationName: site.name,
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { siteName: site.name, locale: "en_IN", type: "website", images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: site.name }] },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#010162", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={manrope.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <SiteEffects />
        <JsonLd data={organizationLd()} />
        <Analytics />
      </body>
    </html>
  );
}
