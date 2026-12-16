import type { Metadata, Viewport } from "next";
import { Noto_Serif, Outfit } from "next/font/google";
import Script from "next/script";
import { ToastProvider } from "@/components/ui/Toast";
import { ClientBoot } from "@/components/site/ClientBoot";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const notoSerif = Noto_Serif({ subsets: ["latin"], style: ["italic"], weight: ["500"], variable: "--font-noto-serif", display: "swap" });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.finsckool.com";
const GTM = process.env.NEXT_PUBLIC_GTM_ID;
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Finsckool — The School of Finance", template: "%s | Finsckool" },
  icons: { icon: "/favicon.ico" },
  other: { "google-site-verification": "a7tpUCAKOmi92s6dog3gEh7KtPfXoV71NXwFRplXTSc" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#141414",
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Finsckool - The School Of Finance",
  url: "https://finsckool.com/",
  logo: "https://finsckool.com/assets/image/logo.webp",
  contactPoint: { "@type": "ContactPoint", telephone: "+919149364923", contactType: "sales", areaServed: "IN" },
  sameAs: [
    "https://www.facebook.com/finsckool",
    "https://www.instagram.com/finsckool/",
    "https://www.linkedin.com/company/finsckool/",
    "https://www.youtube.com/@Finsckool",
    "https://in.pinterest.com/finsckool/",
    "https://soundcloud.com/finsckool",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${outfit.variable} ${notoSerif.variable}`} suppressHydrationWarning>
      <head>
        {/* marks JS-ready so reveal animations never hide content for no-JS users */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </head>
      <body>
        {GTM && (
          <>
            <Script id="gtm" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}
            </Script>
            <noscript>
              <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="gtm" />
            </noscript>
          </>
        )}
        {PIXEL && (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}
          </Script>
        )}
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-gold-300">
          Skip to content
        </a>
        <ToastProvider>
          <ClientBoot />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
