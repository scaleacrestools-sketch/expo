"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { project, SOURCES } from "@/data/project";

export function LocationPanel() {
  const [mapLoaded, setMapLoaded] = useState(false);
  return (
    <section aria-labelledby="location-title" className="panel relative z-30 bg-ink">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-10 lg:grid-cols-2 lg:px-20 lg:py-36">
        <div className="flex flex-col gap-8">
          <p className="eyebrow"><span aria-hidden className="eyebrow-rule" />Connectivity</p>
          <h2 id="location-title" className="font-display text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[1.05] text-cream">
            {project.locationFull}
          </h2>
          <div className="grid gap-8 sm:grid-cols-2">
            {project.locationPoints.map((group) => (
              <div key={group.title} className="flex flex-col gap-3 border-t border-cream/15 pt-5">
                <h3 className="text-xs uppercase tracking-[0.3em] text-gold">{group.title}</h3>
                <ul className="flex flex-col gap-2 text-sm leading-relaxed text-cream/80">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="text-xs text-cream/50">
            Travel times as published by SID Realtech on the{" "}
            <a className="underline underline-offset-4" href={SOURCES.projectPage} target="_blank" rel="noopener">
              official project page
            </a>
            ; actual times vary with traffic.
          </p>
        </div>

        <div className="relative min-h-[22rem] overflow-hidden border border-cream/15 bg-cream/5">
          {mapLoaded ? (
            <iframe
              title="Map of Sector 86, Faridabad"
              src={project.mapEmbedUrl}
              className="absolute inset-0 h-full w-full grayscale-[0.4]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-8 text-center">
              <MapPin className="text-gold" strokeWidth={1.25} size={34} />
              <p className="max-w-xs text-sm text-cream/70">The interactive map loads from Google Maps when you choose to view it.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" className="btn-outline" onClick={() => setMapLoaded(true)}>
                  Load map
                </button>
                <a className="btn-outline" href={project.mapLinkUrl} target="_blank" rel="noopener">
                  Open in Google Maps
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
