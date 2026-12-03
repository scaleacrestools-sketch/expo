import type { Metadata, Viewport } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";
import localFont from "next/font/local";
import { project } from "@/data/project";
import "./globals.css";

const sans = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });
const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", style: ["normal", "italic"] });
// "against" is the display face used on sidrealtech.com (client-supplied file; licence to be confirmed).
const display = localFont({
  src: "../../public/assets/fonts/against-regular.otf",
  variable: "--font-against",
  display: "swap",
  fallback: ["Playfair Display", "Georgia", "serif"],
});

const siteUrl = process.env.URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
const description =
  "Ellington 86 by SID Realtech: a single Neo-Classical tower of 58 exclusive residences in Sector 86, Faridabad, with a 10,000 sq ft clubhouse and MIVAN construction.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${project.name} by SID Realtech | Sector 86, Faridabad`,
  description,
  applicationName: project.name,
  robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: `${project.name} by SID Realtech`,
    description,
    images: [{ url: "/assets/posters/og-image.jpg", width: 1200, height: 630, alt: "Ellington 86 tower, artistic impression" }],
  },
  twitter: { card: "summary_large_image", title: `${project.name} by SID Realtech`, description, images: ["/assets/posters/og-image.jpg"] },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = { themeColor: "#0d0b09", colorScheme: "dark", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${sans.variable} ${serif.variable} ${display.variable}`}>
      <head>
        <link rel="preload" as="image" href="/assets/posters/c01-cloud-opening-desktop.webp" media="not all and ((max-aspect-ratio: 4/5) or (max-width: 767px))" fetchPriority="high" />
        <link rel="preload" as="image" href="/assets/posters/c01-cloud-opening-mobile.webp" media="(max-aspect-ratio: 4/5) or (max-width: 767px)" fetchPriority="high" />
      </head>
      <body>{children}</body>
    </html>
  );
}
