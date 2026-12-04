import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero, PageShell, Section } from "@/components/page/PageShell";
import { project } from "@/data/project";
import { AMENITIES, img } from "@/scene/content";

export const metadata: Metadata = { title: "Clubhouse | Ellington 86 by SID Realtech" };

export default function Clubhouse() {
  const spaces = AMENITIES.filter((a) => a.group === "Clubhouse & Social");
  return (
    <PageShell path="/clubhouse">
      <PageHero image={img("clubhouse")} eyebrow="Clubhouse" title={`A dedicated ${project.clubhouseSqFt} sq ft clubhouse`}>
        Ample room for relaxation and recreation, as described by SID Realtech in the official project film.
      </PageHero>
      <Section eyebrow="Spaces" title="Inside the clubhouse" intro="Each space below is shown with the developer's own render or film footage. Names follow the official captions.">
        <ul className="grid gap-4 sm:grid-cols-2">
          {spaces.map((a) => (
            <li key={a.id}>
              <a href={`/#lifestyle-${a.id}`} className="card group block h-full overflow-hidden">
                <img src={img(a.image, true)} alt={`${a.name}, artist's impression`} loading="lazy" className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                <div className="p-5">
                  <h3 className="page-h3 text-white">{a.name}</h3>
                  <p className="copy mt-1">{a.line}</p>
                  <p className="note mt-2">{a.source}</p>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-gold-light">View in cinematic mode <ArrowRight size={16} /></span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <Section eyebrow="Film" title="The clubhouse in motion">
        <video className="card aspect-video w-full object-cover" src="/videos/desktop/c10-amenity-clubhouse.mp4" poster="/assets/posters/c10-amenity-clubhouse-desktop.webp" muted loop playsInline controls preload="metadata" aria-label="Slow camera move over the official clubhouse visual" />
        <p className="note mt-2">Camera move over the official clubhouse visual. Artist&apos;s impression. Amenities are subject to final approvals.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href="/wellness" className="btn-line">Wellness Sanctuary</a>
          <a href="/amenities" className="btn-line">All amenities</a>
          <a href="/contact#book" className="btn-gold">Book a Visit</a>
        </div>
      </Section>
    </PageShell>
  );
}
