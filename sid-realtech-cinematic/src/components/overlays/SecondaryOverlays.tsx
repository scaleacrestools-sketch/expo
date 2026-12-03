"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, LayoutList, MapPin, Navigation } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { usePortraitPhone } from "@/components/ui/usePortraitPhone";
import { project } from "@/data/project";
import { AMENITIES } from "@/scene/content";
import { useScene } from "@/scene/store";

import { DIRECTIONS_URL } from "@/data/project";

function BackButton() {
  const back = useScene((s) => s.back);
  return (
    <button type="button" onClick={back} className="btn-line"><ArrowLeft size={16} strokeWidth={1.5} /> Building</button>
  );
}

export function LifestyleOverlay() {
  const amenity = useScene((s) => s.amenity);
  const setAmenity = useScene((s) => s.setAmenity);
  const setSheet = useScene((s) => s.setSheet);
  const portrait = usePortraitPhone();
  useEffect(() => {
    if (portrait) setSheet("mini");
  }, [portrait, setSheet]);
  const a = AMENITIES[amenity];
  const groups = [...new Set(AMENITIES.map((x) => x.group))];
  return (
    <div className="absolute inset-0">
      <button type="button" onClick={() => setAmenity(amenity - 1)} aria-label="Previous space" className="glass absolute left-[27.5rem] top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full text-white lg:flex"><ChevronLeft size={24} strokeWidth={1.5} /></button>
      <button type="button" onClick={() => setAmenity(amenity + 1)} aria-label="Next space" className="glass absolute right-5 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full text-white lg:flex"><ChevronRight size={24} strokeWidth={1.5} /></button>
      <Sheet
        label="Amenity information"
        eyebrow={`Lifestyle · ${amenity + 1} of ${AMENITIES.length}`}
        title={a.name}
        actions={
          <div className="grid gap-2">
            <div className="flex gap-2">
              <button type="button" onClick={() => setAmenity(amenity - 1)} aria-label="Previous space" className="round-btn"><ChevronLeft size={20} strokeWidth={1.5} /></button>
              <a href="/amenities" className="btn-gold flex-1"><LayoutList size={16} strokeWidth={1.5} /> All amenities</a>
              <button type="button" onClick={() => setAmenity(amenity + 1)} aria-label="Next space" className="round-btn"><ChevronRight size={20} strokeWidth={1.5} /></button>
            </div>
            <BackButton />
          </div>
        }
      >
        <p className="copy">{a.line}</p>
        {groups.map((g) => (
          <div key={g} className="mt-3">
            <p className="dt">{g}</p>
            <div role="tablist" aria-label={g} className="mt-1.5 flex flex-wrap gap-1.5">
              {AMENITIES.map((x, i) =>
                x.group === g ? (
                  <button key={x.id} role="tab" aria-selected={i === amenity} type="button" onClick={() => setAmenity(i)} className={`chip ${i === amenity ? "chip-on" : ""}`}>
                    {x.name}
                  </button>
                ) : null,
              )}
            </div>
          </div>
        ))}
        <p className="note mt-3 border-t border-cream/15 pt-3">Also planned: a {project.wellness}. Its visuals have not been released, so it is not shown.</p>
        <p className="note mt-2">{a.source}. Amenities are subject to final approvals.</p>
      </Sheet>
    </div>
  );
}

export function LocationOverlay() {
  const [tab, setTab] = useState(0);
  const group = project.locationPoints[tab];
  return (
    <Sheet
      label="Location information"
      eyebrow="Location"
      title={project.location}
      wide
      actions={
        <div className="grid gap-2">
          <div className="grid grid-cols-2 gap-2">
            <a href="/location" className="btn-gold"><MapPin size={16} strokeWidth={1.5} /> Map</a>
            <a href={DIRECTIONS_URL} target="_blank" rel="noopener" className="btn-line"><Navigation size={16} strokeWidth={1.5} /> Directions</a>
          </div>
          <BackButton />
        </div>
      }
    >
      <p className="copy">{project.expresswayDistance}. {project.roadFrontages}.</p>
      <div role="tablist" aria-label="Nearby" className="mt-3 flex flex-wrap gap-1.5">
        {project.locationPoints.map((g, i) => (
          <button key={g.title} role="tab" aria-selected={i === tab} type="button" onClick={() => setTab(i)} className={`chip ${i === tab ? "chip-on" : ""}`}>{g.title}</button>
        ))}
      </div>
      <ul className="mt-3 space-y-2.5 border-t border-cream/15 pt-3">
        {group.items.map((it) => {
          const [place, time] = it.split(" — ");
          return (
            <li key={it} className="flex items-baseline justify-between gap-4 text-[0.95rem] text-white">
              <span>{place}</span>
              <span className="shrink-0 text-sm font-medium text-gold-light">{time}</span>
            </li>
          );
        })}
      </ul>
      <p className="note mt-3">Travel times exactly as published by SID Realtech; actual times vary with traffic.</p>
    </Sheet>
  );
}
