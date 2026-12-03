import type { Metadata } from "next";
import { MapPin, Navigation } from "lucide-react";
import { PageHero, PageShell, Section } from "@/components/page/PageShell";
import { DIRECTIONS_URL } from "@/data/project";
import { project } from "@/data/project";
import { img } from "@/scene/content";

export const metadata: Metadata = { title: "Location & Connectivity | Ellington 86 by SID Realtech" };

export default function Location() {
  return (
    <PageShell path="/location">
      <PageHero image={img("tower-aerial")} eyebrow="Location & Connectivity" title={project.locationFull}>
        Near Amolik Chowk and the Mumbai Expressway. {project.expresswayDistance}. {project.roadFrontages}.
      </PageHero>

      <Section eyebrow="Map" title="Find Ellington 86" intro={<>Registered address (Haryana RERA): {project.rera.registeredAddress}. The map below is the one published on the SID Realtech project page.</>}>
        <div className="card overflow-hidden">
          <iframe src={project.mapEmbedUrl} title="Map of Sector 86, Faridabad" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-[min(70svh,32rem)] w-full border-0" allowFullScreen />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={DIRECTIONS_URL} target="_blank" rel="noopener" className="btn-gold"><Navigation size={16} strokeWidth={1.5} /> Get directions</a>
          <a href={project.mapLinkUrl} target="_blank" rel="noopener" className="btn-line"><MapPin size={16} strokeWidth={1.5} /> Open in Google Maps</a>
          <a href="/#aerial" className="btn-line">Cinematic aerial view</a>
        </div>
      </Section>

      <Section eyebrow="Connectivity" title="Nearby, as published" intro="Travel times exactly as published by SID Realtech. They are indicative and vary with traffic; they have not been independently measured.">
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
      </Section>

      <Section eyebrow="Aerial" title="The tower in its setting">
        <video className="card aspect-video w-full object-cover" src="/videos/desktop/c11-location-aerial.mp4" poster="/assets/posters/c11-location-aerial-desktop.webp" muted loop playsInline autoPlay preload="metadata" aria-label="Slow aerial camera move over the official aerial render" />
        <p className="note mt-2">Camera move over the official aerial render. Artist&apos;s impression, not a survey or drone view.</p>
      </Section>
    </PageShell>
  );
}
