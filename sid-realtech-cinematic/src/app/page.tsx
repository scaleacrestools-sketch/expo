import { CinematicScene } from "@/components/cinematic/CinematicScene";
import { OpeningControls } from "@/components/cinematic/OpeningControls";
import { EnquiryProvider } from "@/components/enquiry/EnquiryContext";
import { SceneIndex } from "@/components/navigation/SceneIndex";
import { SiteNav } from "@/components/navigation/SiteNav";
import { AboutSection } from "@/components/sections/AboutSection";
import { ClosingFooter } from "@/components/sections/ClosingFooter";
import { LocationPanel } from "@/components/sections/LocationPanel";
import { ResidencesPanel } from "@/components/sections/ResidencesPanel";
import { developer, project } from "@/data/project";
import { sceneById } from "@/data/scenes";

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

export default function Home() {
  return (
    <EnquiryProvider>
      <a href="#explore" className="skip-link">Skip to content</a>
      <SiteNav />
      <SceneIndex />
      <main>
        <CinematicScene scene={sceneById("s01-opening")} index={0} priority>
          <OpeningControls />
        </CinematicScene>
        <CinematicScene scene={sceneById("s02-reveal")} index={1} overlapPrevious />
        <CinematicScene scene={sceneById("s03-architecture")} index={2} overlapPrevious />
        <CinematicScene scene={sceneById("s04-enter")} index={3} overlapPrevious />
        <CinematicScene scene={sceneById("s05-interior")} index={4} overlapPrevious />
        <CinematicScene scene={sceneById("s06-lifestyle")} index={5} overlapPrevious />
        <CinematicScene scene={sceneById("s07-location")} index={6} overlapPrevious holdEnd />
        <LocationPanel />
        <ResidencesPanel />
        <AboutSection />
        <CinematicScene scene={sceneById("s09-closing")} index={9} holdEnd />
      </main>
      <ClosingFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </EnquiryProvider>
  );
}
