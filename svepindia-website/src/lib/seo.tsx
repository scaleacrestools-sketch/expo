import type { Metadata } from "next";
import { site } from "@/content/site";

export const absolute = (path = "/") => `${site.url}${path === "/" ? "" : path}`;

export function pageMeta(title: string, description: string, path: string, image = "/og-default.jpg"): Metadata {
  return {
    title,
    description,
    alternates: { canonical: absolute(path) },
    openGraph: { title, description, url: absolute(path), siteName: site.name, type: "website", locale: "en_IN", images: [{ url: image, width: 1200, height: 630, alt: site.name }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  "@id": `${site.url}/#organization`,
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  logo: `${site.url}/assets/brand/smart-vision-logo-navy.png`,
  image: `${site.url}/og-default.jpg`,
  email: site.email,
  telephone: site.phones[0].e164,
  description: site.description,
  address: site.offices.map((o) => ({ "@type": "PostalAddress", streetAddress: o.street, addressLocality: o.city, addressRegion: o.region, postalCode: o.postal, addressCountry: "IN" })),
  areaServed: "IN",
});

export const breadcrumbLd = (items: { name: string; href: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.href) })),
});

export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);
