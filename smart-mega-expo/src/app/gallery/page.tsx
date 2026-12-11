import { JsonLd, PageHero } from "@/components/ui";
import { Gallery } from "@/components/Gallery";
import { FinalCta } from "@/components/sections";
import { images } from "@/data/images";
import { events, getFeaturedEvent } from "@/data/events";
import type { ImageKey } from "@/lib/types";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Gallery | Exhibition Concept Visuals", "Concept visuals of the Smart Mega School Admission Expo & Kids Carnival experience. Event photographs will be added after the first edition.", "/gallery");

const concept: ImageKey[] = ["hero", "counselling", "carnivalGames", "exhibitorStall", "talentShow", "agraHero", "drawing", "networking", "creative", "sponsorship", "familyFun", "awards"];

export default function Page() {
  // Genuine organiser photographs and videos (managed per edition) take over once they exist.
  const real = events.flatMap((e) => e.gallery);
  return (
    <>
      <PageHero eyebrow="Gallery" title={real.length ? "Moments From" : "The Experience,"} accent={real.length ? "Our Exhibitions" : "Imagined"} lead={real.length ? "Photographs from our exhibitions." : "Our first edition is in January 2027, so there are no event photographs yet."} image="familyFun" crumbs={[{ label: "Gallery" }]} />
      <section className="section">
        <div className="container-site">
          {!real.length && <p className="mb-6 rounded-md border-l-4 border-orange-deep bg-orange/15 p-4 text-[0.95rem]"><strong>Concept imagery.</strong> Every image below was created to illustrate the planned experience. None is a photograph of a real event, venue, school or person. Photographs and videos from the Agra edition will replace them after the event.</p>}
          <Gallery items={real.length ? real : concept.map((k) => ({ src: images[k].src, alt: images[k].alt }))} />
        </div>
      </section>
      <FinalCta ev={getFeaturedEvent()} />
      <JsonLd data={breadcrumbLd([{ label: "Gallery", href: "/gallery" }])} />
    </>
  );
}
