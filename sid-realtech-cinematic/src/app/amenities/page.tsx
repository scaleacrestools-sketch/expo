import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero, PageShell, Section } from "@/components/page/PageShell";
import { project } from "@/data/project";
import { AMENITIES, img } from "@/scene/content";

export const metadata: Metadata = { title: "Lifestyle & Amenities | Ellington 86 by SID Realtech" };

export default function Amenities() {
  const groups = [...new Set(AMENITIES.map((a) => a.group))];
  return (
    <PageShell path="/amenities">
      <PageHero image={img("clubhouse")} eyebrow="Lifestyle & Amenities" title="A world of luxury, reserved for the few">
        {project.amenitiesIntro}
      </PageHero>
      <section className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-6">
            <p className="eyebrow">Clubhouse</p>
            <p className="page-h3 mt-2 text-white">{project.clubhouseSqFt} sq ft</p>
            <p className="copy mt-2">A dedicated clubhouse, as published by SID Realtech.</p>
          </div>
          <div className="card p-6">
            <p className="eyebrow">Wellness</p>
            <p className="page-h3 mt-2 text-white">17th-floor sanctuary</p>
            <p className="copy mt-2">A private wellness floor at the top of the tower. Its visuals have not been released, so no image is shown.</p>
          </div>
        </div>
        <a href="/#lifestyle" className="btn-gold mt-6">Enter the cinematic amenities tour <ArrowRight size={16} strokeWidth={1.5} /></a>
      </section>
      {groups.map((g) => (
        <Section key={g} title={g}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AMENITIES.filter((a) => a.group === g).map((a) => (
              <li key={a.id}>
                <a href={`/#lifestyle-${a.id}`} className="card group block h-full overflow-hidden">
                  <img src={img(a.image, true)} alt={`${a.name}, artist's impression`} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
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
      ))}
      <p className="note mx-auto max-w-6xl px-5 pb-14 sm:px-8">Amenity names and images come from SID Realtech&apos;s project page, its amenities gallery and the official film. Amenities are subject to final approvals. The amenities gallery also includes an outdoor pool lounge image; a pool is not listed in the official amenity text, so it is held back for client confirmation.</p>
    </PageShell>
  );
}
