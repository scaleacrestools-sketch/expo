import type { Metadata } from "next";
import { MapPin, Navigation } from "lucide-react";
import { PageHero, PageShell, Section } from "@/components/page/PageShell";
import { DIRECTIONS_URL, project } from "@/data/project";
import { img } from "@/scene/content";

export const metadata: Metadata = { title: "Connectivity | Ellington 86 by SID Realtech" };

export default function Connectivity() {
  return (
    <PageShell path="/connectivity">
      <PageHero image={img("tower-aerial")} eyebrow="Connectivity" title="Minutes from the expressway">
        {project.expresswayDistance}. {project.roadFrontages}.
      </PageHero>
      <Section eyebrow="Nearby" title="Travel times, as published" intro="These are the travel times published by SID Realtech. They are indicative, vary with traffic and have not been independently measured for this prototype.">
        <div className="grid gap-4 md:grid-cols-2">
          {project.locationPoints.map((g) => (
            <div key={g.title} className="card p-6">
              <h3 className="page-h3 text-white">{g.title}</h3>
              <ul className="mt-3 divide-y divide-cream/10">
                {g.items.map((it) => {
                  const [place, time] = it.split(" — ");
                  return (
                    <li key={it} className="flex items-baseline justify-between gap-4 py-2.5 text-[0.95rem]">
                      <span className="text-white">{place}</span>
                      <span className="shrink-0 font-medium text-gold-light">{time}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <a href={DIRECTIONS_URL} target="_blank" rel="noopener" className="btn-gold"><Navigation size={16} strokeWidth={1.5} /> Get directions</a>
          <a href="/location" className="btn-line"><MapPin size={16} strokeWidth={1.5} /> Location &amp; map</a>
          <a href="/#aerial" className="btn-line">Cinematic aerial view</a>
        </div>
      </Section>
    </PageShell>
  );
}
