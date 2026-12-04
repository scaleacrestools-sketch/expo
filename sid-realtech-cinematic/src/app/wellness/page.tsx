import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero, PageShell, ReviewFlag, Section } from "@/components/page/PageShell";
import { AMENITIES, img } from "@/scene/content";

export const metadata: Metadata = { title: "Wellness Sanctuary | Ellington 86 by SID Realtech" };

export default function Wellness() {
  const spaces = AMENITIES.filter((a) => a.group === "Wellness");
  return (
    <PageShell path="/wellness">
      <PageHero image={img("meditation")} eyebrow="Wellness Sanctuary" title="A private wellness floor at the top of the tower">
        SID Realtech describes a 17th-floor wellness sanctuary: a private wellness floor perched at the very top of Ellington 86.
      </PageHero>
      <Section eyebrow="Spaces" title="Breathe, restore, train" intro="The developer has not released renders of the sanctuary itself. The visuals below are the lifestyle footage and gallery images it has published for these activities.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map((a) => (
            <li key={a.id}>
              <a href={`/#lifestyle-${a.id}`} className="card group block h-full overflow-hidden">
                <img src={img(a.image, true)} alt={a.name} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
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
        <div className="mt-6">
          <ReviewFlag>
            <p>The wellness visuals are lifestyle footage and stock-style gallery photographs, not renders of the 17th-floor sanctuary. Please confirm which spaces the sanctuary contains and supply its renders before public release.</p>
          </ReviewFlag>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href="/clubhouse" className="btn-line">Clubhouse</a>
          <a href="/amenities" className="btn-line">All amenities</a>
          <a href="/contact#book" className="btn-gold">Book a Visit</a>
        </div>
      </Section>
    </PageShell>
  );
}
