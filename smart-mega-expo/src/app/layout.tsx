import type { Metadata, Viewport } from "next";
import { Manrope, Rajdhani } from "next/font/google";
import "./globals.css";
import { AnnouncementBar, Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StickyCta } from "@/components/StickyCta";
import { PublicOnly } from "@/components/PublicOnly";
import { Analytics } from "@/components/Analytics";
import { JsonLd } from "@/components/ui";
import { site } from "@/data/site";
import { publicEnv } from "@/lib/config";

const rajdhani = Rajdhani({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-rajdhani", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Smart Mega School Admission Expo & Kids Carnival | School Admission Exhibition India", template: "%s | Smart Mega School Admission Expo" },
  description: "A school admission exhibition platform connecting parents, schools and education brands. First edition: Agra, 30–31 January 2027. Free family entry and Kids Carnival.",
  applicationName: site.shortName,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.shortName, locale: "en_IN", images: [{ url: "/images/og-default.jpg", width: 1200, height: 630, alt: "Smart Mega School Admission Expo & Kids Carnival" }] },
  twitter: { card: "summary_large_image" },
  verification: publicEnv.gscVerification ? { google: publicEnv.gscVerification } : undefined,
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#112b72", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${rajdhani.variable} ${manrope.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-yellow focus:px-4 focus:py-2 focus:font-semibold focus:text-navy-deep">Skip to content</a>
        <PublicOnly><AnnouncementBar /><Header /></PublicOnly>
        <main id="main" className="flex-1">{children}</main>
        <PublicOnly><Footer /><StickyCta /></PublicOnly>
        <Analytics />
        <JsonLd data={[
          { "@context": "https://schema.org", "@type": "Organization", name: site.organiser, url: site.url, brand: { "@type": "Brand", name: site.shortName }, contactPoint: { "@type": "ContactPoint", telephone: site.contact.phoneE164, contactType: "customer service", areaServed: "IN" } },
          { "@context": "https://schema.org", "@type": "WebSite", name: site.shortName, url: site.url },
        ]} />
      </body>
    </html>
  );
}
