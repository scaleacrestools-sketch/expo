import { EnquiryProvider } from "@/components/enquiry/EnquiryContext";
import { Stage } from "@/components/stage/Stage";
import { developer, project } from "@/data/project";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ApartmentComplex",
  name: project.name,
  description: project.description[0],
  numberOfAccommodationUnits: project.residences,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Sector 86, Faridabad",
    addressRegion: "Haryana",
    addressCountry: "IN",
  },
  brand: { "@type": "Organization", name: developer.name, url: developer.website, telephone: developer.phoneDisplay },
};

/** One persistent cinematic viewport. Scenes are states of the Stage, not page sections. */
export default function Home() {
  return (
    <EnquiryProvider>
      <Stage />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </EnquiryProvider>
  );
}
