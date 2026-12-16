import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { EnquiryProvider, StickyApplyBar } from "@/components/landing/Interactive";
import { Admissions, Audience, Benefits, Compare, Curriculum, Different, Faq, FeeAndCertificate, FinalCta, Hero, Mentor, Outcomes } from "@/components/landing/Sections";
import { FAQS } from "@/content/placement-track";
import { PT_NAME, PT_PATH } from "@/lib/placement-track/config";

const description =
  "For people who have already learned finance: apply free, get a 1:1 profile review with an industry mentor and a custom plan built around your gaps, and move to a finance placement in 3–4 months.";

export const metadata: Metadata = {
  title: { absolute: `${PT_NAME} | Finsckool` },
  description,
  alternates: { canonical: PT_PATH },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Finsckool",
    url: PT_PATH,
    title: `${PT_NAME} | Finsckool`,
    description,
    images: [{ url: "/assets/image/logo.webp", width: 715, height: 207, alt: "Finsckool - The School of Finance" }],
  },
  twitter: { card: "summary_large_image", title: `${PT_NAME} | Finsckool`, description, images: ["/assets/image/logo.webp"] },
};

const courseJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Course",
      name: PT_NAME,
      description,
      provider: { "@type": "Organization", name: "Finsckool - The School Of Finance", sameAs: "https://www.finsckool.com" },
      offers: { "@type": "Offer", price: "55000", priceCurrency: "INR", category: "Paid", description: "₹55,000 + GST. One-time payment or 6-month EMI." },
      inLanguage: "en-IN",
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

export default function PlacementTrackPage() {
  return (
    <EnquiryProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }} />
      <Header />
      <main id="main">
        <Hero />
        <Audience />
        <Different />
        <Compare />
        <Admissions />
        <Benefits />
        <Curriculum />
        <Outcomes />
        <Mentor />
        <FeeAndCertificate />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <StickyApplyBar />
    </EnquiryProvider>
  );
}
