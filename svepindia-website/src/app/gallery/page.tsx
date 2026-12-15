import { gallery, galleryCategories } from "@/content/gallery";
import { pageMeta } from "@/lib/seo";
import { ContactCta, PageHero } from "@/components/ui";
import { GalleryGrid } from "@/components/GalleryGrid";

export const metadata = pageMeta("Gallery", "Photographs from conferences, corporate events, ceremonies, exhibitions and weddings delivered by Smart Vision Event & Promotions.", "/gallery");

export default function Gallery() {
  return (
    <>
      <PageHero label="Gallery" title="Some of our successful events." lead="Conferences, partner meets, ceremonies, exhibitions and weddings, as they happened." crumbs={[{ name: "Gallery", href: "/gallery" }]} mark="Live" />
      <section className="section" aria-label="Photographs">
        <div className="container"><GalleryGrid items={gallery} categories={galleryCategories} filterable /></div>
      </section>
      <ContactCta />
    </>
  );
}
