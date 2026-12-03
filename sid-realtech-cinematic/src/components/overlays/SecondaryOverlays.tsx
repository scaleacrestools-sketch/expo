"use client";

import { useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { developer, project } from "@/data/project";
import { logos } from "@/lib/assets";
import { AMENITIES } from "@/scene/content";
import { useScene } from "@/scene/store";

const SHEET = "glass panel absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] rounded-2xl p-4 sm:inset-x-auto sm:bottom-10 sm:left-9 sm:p-6";

function BackButton() {
  const back = useScene((s) => s.back);
  return (
    <button type="button" onClick={back} className="btn-line w-full"><ArrowLeft size={14} strokeWidth={1.5} /> Return to building</button>
  );
}

export function LifestyleOverlay() {
  const amenity = useScene((s) => s.amenity);
  const setAmenity = useScene((s) => s.setAmenity);
  const a = AMENITIES[amenity];
  return (
    <div className="absolute inset-0">
      <button type="button" onClick={() => setAmenity(amenity - 1)} aria-label="Previous space" className="round-btn glass absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 sm:flex"><ChevronLeft size={18} strokeWidth={1.25} /></button>
      <button type="button" onClick={() => setAmenity(amenity + 1)} aria-label="Next space" className="round-btn glass absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 sm:flex"><ChevronRight size={18} strokeWidth={1.25} /></button>
      <section aria-label="Lifestyle" className={`${SHEET} sm:w-[21rem]`}>
        <p className="eyebrow">Lifestyle · {amenity + 1} / {AMENITIES.length}</p>
        <p className="mt-2 font-display text-2xl uppercase tracking-[0.08em] sm:mt-3 sm:text-3xl" aria-live="polite">{a.name}</p>
        <p className="mt-2 text-xs leading-relaxed text-cream/70">{a.line}</p>
        <div role="tablist" aria-label="Spaces" className="mt-3 flex flex-wrap gap-1.5 sm:mt-4">
          {AMENITIES.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === amenity} type="button" onClick={() => setAmenity(i)} className={`chip ${i === amenity ? "chip-on" : ""}`}>{x.name}</button>
          ))}
        </div>
        <p className="mt-3 hidden border-t border-cream/10 pt-3 text-[0.68rem] leading-relaxed text-cream/60 sm:block">
          Also planned: a {project.wellness}. Its visuals have not been released yet.
        </p>
        <div className="mt-3 sm:mt-4"><BackButton /></div>
        <p className="mt-3 text-[0.56rem] leading-relaxed tracking-[0.06em] text-cream/50">{a.source}. Amenities are subject to final approvals.</p>
      </section>
    </div>
  );
}

export function LocationOverlay() {
  const [tab, setTab] = useState(0);
  const group = project.locationPoints[tab];
  return (
    <div className="absolute inset-0">
      <section aria-label="Location" className={`${SHEET} sm:w-[23rem]`}>
        <p className="eyebrow">Location</p>
        <p className="mt-2 font-display text-2xl uppercase tracking-[0.08em] sm:mt-3 sm:text-3xl">{project.location}</p>
        <p className="mt-2 hidden text-xs leading-relaxed text-cream/70 sm:block">{project.expresswayDistance}. {project.roadFrontages}.</p>
        <div role="tablist" aria-label="Nearby" className="mt-3 flex flex-wrap gap-1.5 sm:mt-4">
          {project.locationPoints.map((g, i) => (
            <button key={g.title} role="tab" aria-selected={i === tab} type="button" onClick={() => setTab(i)} className={`chip ${i === tab ? "chip-on" : ""}`}>{g.title}</button>
          ))}
        </div>
        <ul data-scrollable className="mt-3 max-h-[22dvh] space-y-2 overflow-y-auto border-t border-cream/10 pt-3 text-xs leading-relaxed text-cream/80 sm:max-h-[26dvh]">
          {group.items.map((it) => {
            const [place, time] = it.split(" — ");
            return (
              <li key={it} className="flex items-baseline justify-between gap-4">
                <span>{place}</span>
                <span className="shrink-0 text-[0.62rem] uppercase tracking-[0.16em] text-gold">{time}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4">
          <a href={project.mapLinkUrl} target="_blank" rel="noopener" className="btn-gold"><MapPin size={14} strokeWidth={1.5} /> Open map</a>
          <BackButton />
        </div>
        <p className="mt-3 text-[0.56rem] leading-relaxed tracking-[0.06em] text-cream/50">Travel times as published by SID Realtech; actual times vary with traffic.</p>
      </section>
    </div>
  );
}

export function AboutOverlay() {
  return (
    <div className="absolute inset-0">
      <section aria-label="About SID Realtech" className={`${SHEET} sm:w-[24rem]`}>
        <img src={logos.light} alt="SID Realtech" className="h-14 w-auto sm:h-16" />
        <p className="mt-3 font-serif text-sm italic text-cream/85">{developer.tagline}</p>
        <div data-scrollable className="mt-3 max-h-[26dvh] space-y-3 overflow-y-auto border-t border-cream/10 pt-3 text-xs leading-relaxed text-cream/75">
          {developer.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={developer.website} target="_blank" rel="noopener" className="btn-gold">sidrealtech.com <ExternalLink size={13} strokeWidth={1.5} /></a>
          <BackButton />
        </div>
      </section>
    </div>
  );
}

export function ContactOverlay() {
  const { open } = useEnquiry();
  const r = project.rera;
  return (
    <div className="absolute inset-0">
      <section aria-label="Contact" className={`${SHEET} sm:w-[25rem]`}>
        <p className="eyebrow">Contact</p>
        <p className="mt-2 font-display text-2xl uppercase tracking-[0.08em] sm:mt-3 sm:text-3xl">Arrange a visit</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4">
          <a href={developer.phoneHref} className="btn-gold"><Phone size={14} strokeWidth={1.5} /> {developer.phoneDisplay}</a>
          <a href={developer.whatsappHref} target="_blank" rel="noopener" className="btn-line"><MessageCircle size={14} strokeWidth={1.5} /> WhatsApp</a>
          <button type="button" onClick={open} className="btn-line">Schedule visit</button>
          <BackButton />
        </div>
        <div data-scrollable className="mt-3 max-h-[24dvh] space-y-2.5 overflow-y-auto border-t border-cream/10 pt-3 text-[0.68rem] leading-relaxed text-cream/70 sm:mt-4 sm:max-h-[30dvh]">
          <p><a href={`mailto:${developer.email}`} className="text-cream hover:text-gold">{developer.email}</a><br />{developer.office}</p>
          <p>
            <span className="text-cream">HRERA registration no. {r.number}</span><br />
            Promoter: {r.promoter}. Registered as {r.registeredName}, {r.registeredAddress}.{" "}
            <a href={r.portalUrl} target="_blank" rel="noopener" className="underline decoration-gold underline-offset-2">haryanarera.gov.in</a>
          </p>
          <p>Possession {project.possession} as published by SID Realtech; the completion date in the RERA registration is {r.completionDate}.</p>
          <p className="text-cream/50">{project.disclaimer}</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-cream/60">
            <a href={developer.legal.privacy} target="_blank" rel="noopener" className="hover:text-cream">Privacy</a>
            <a href={developer.legal.terms} target="_blank" rel="noopener" className="hover:text-cream">Terms</a>
            <a href={developer.legal.disclaimer} target="_blank" rel="noopener" className="hover:text-cream">Disclaimer</a>
            <a href={developer.social.instagram} target="_blank" rel="noopener" className="hover:text-cream">Instagram</a>
          </p>
        </div>
      </section>
    </div>
  );
}
