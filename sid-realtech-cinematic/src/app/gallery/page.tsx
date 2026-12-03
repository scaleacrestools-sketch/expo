import type { Metadata } from "next";
import { GalleryGrid, type GalleryItem } from "@/components/page/GalleryGrid";
import { PageShell, Section } from "@/components/page/PageShell";
import { img } from "@/scene/content";

export const metadata: Metadata = { title: "Gallery | Ellington 86 by SID Realtech" };

const G = (name: string, title: string, cat: string, source: string): GalleryItem => ({ src: img(name), thumb: img(name, true), title, cat, source });
const ITEMS: GalleryItem[] = [
  G("tower-aerial", "The tower in Sector 86", "Exterior", "Official render"),
  G("tower-elevation", "Tower elevation", "Exterior", "Official render"),
  G("podium-street", "Podium and street frontage", "Exterior", "Official render"),
  G("tower-evening", "The tower at dusk", "Exterior", "Official render"),
  G("living-dining", "Living and dining", "Interiors", "Official interior render"),
  G("bedroom", "Bedroom", "Interiors", "Official project film"),
  G("balcony", "Balcony view", "Interiors", "Official project film"),
  G("grand-lobby", "Grand lobby", "Amenities", "Official render"),
  G("lobby-lounge", "Lobby lounge", "Amenities", "Official project film"),
  G("clubhouse", "Clubhouse", "Amenities", "Official project film"),
  G("party-hall", "Party hall", "Amenities", "Official project film"),
  G("dining-lounge", "Dining lounge", "Amenities", "Official amenity render"),
  G("retail-arcade", "Retail arcade", "Amenities", "Official amenity render"),
  G("meditation", "Meditation centre", "Amenities", "Official project film"),
  G("yoga-area", "Yoga area", "Amenities", "Official project film"),
  G("gym", "Gymnasium", "Amenities", "Official amenities gallery"),
  G("seniors-lounge", "Senior citizens' lounge", "Amenities", "Official amenities gallery"),
  G("parking", "Parking court", "Amenities", "Official amenities gallery"),
];

export default function Gallery() {
  return (
    <PageShell path="/gallery">
      <section className="mx-auto max-w-6xl px-5 pt-32 sm:px-8 sm:pt-40">
        <p className="eyebrow">Gallery</p>
        <h1 className="page-h1 mt-3 text-white">Ellington 86 in pictures</h1>
        <p className="copy mt-4 max-w-2xl">Official renders, frames from the official project film and images from the official amenities gallery. All are artistic impressions.</p>
      </section>
      <Section eyebrow="Film" title="The official project film">
        <video className="card aspect-video w-full bg-black object-contain" src="/videos/film/ellington-86-official-film.mp4" poster="/assets/images/film-poster.webp" controls playsInline preload="none" />
        <p className="note mt-2">Official SID Realtech promotional film, shown as published (captions are part of the original).</p>
      </Section>
      <Section eyebrow="Images" title="Renders and stills">
        <GalleryGrid items={ITEMS} />
      </Section>
    </PageShell>
  );
}
