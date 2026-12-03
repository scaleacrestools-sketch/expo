"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, MessageCircle, Minus, Phone, Plus } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { developer, flags, project } from "@/data/project";
import { UNITS } from "@/scene/content";
import { pad2 } from "@/scene/floors";
import { useScene } from "@/scene/store";

const PLAN = "/assets/floorplans/published-layout-plan-blurred.webp";

/** General plan viewer. Shows the developer's published plan image exactly as published. */
function PlanViewer({ label }: { label: string }) {
  const [zoom, setZoom] = useState(1);
  return (
    <figure className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-cream/10 bg-[#f4efe8]">
      <div data-scrollable className="min-h-0 flex-1 overflow-auto">
        <img src={PLAN} alt={`${label}: published layout image, blurred by the developer`} draggable={false} className="mx-auto block h-full max-w-none origin-top-left object-contain transition-[width,height] duration-300" style={{ width: `${zoom * 100}%`, height: zoom === 1 ? "100%" : "auto" }} />
      </div>
      <div className="absolute right-3 top-3 flex gap-1.5">
        <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} aria-label="Zoom out" className="round-btn-dark"><Minus size={14} /></button>
        <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.5))} aria-label="Zoom in" className="round-btn-dark"><Plus size={14} /></button>
      </div>
      <figcaption className="border-t border-black/10 bg-[#ebe4da] px-4 py-2.5 text-[0.62rem] leading-relaxed text-[#2b2118]/75">
        Published layout image, shown as released by SID Realtech (detail withheld). Detailed plans are shared on request.
      </figcaption>
    </figure>
  );
}

/** Scene 08: architectural mode. Per-apartment outlines stay hidden until the approved floor plate is supplied. */
export function FloorPlateOverlay() {
  const level = useScene((s) => s.level);
  const selectUnit = useScene((s) => s.selectUnit);
  const back = useScene((s) => s.back);
  return (
    <div className="absolute inset-0 flex items-center justify-center px-3 pb-3 pt-[4.75rem] sm:px-9 sm:pb-9 sm:pt-24">
      <div className="grid h-full w-full max-w-6xl grid-rows-[minmax(0,1fr)_auto] gap-3 sm:grid-cols-[minmax(0,1fr)_20rem] sm:grid-rows-1 sm:gap-6">
        <PlanViewer label="Residence layout" />
        <section data-scrollable className="glass panel flex flex-col overflow-y-auto rounded-2xl p-4 sm:p-6">
          <p className="eyebrow">Floor plans</p>
          <p className="mt-2 font-display text-2xl uppercase tracking-[0.08em] sm:mt-3">{level ? `Level ${pad2(level)}` : "Residences"}</p>
          <p className="mt-2 hidden text-xs leading-relaxed text-cream/65 sm:block">
            {project.residencesPerFloor} residences per floor. Choose a residence type to see its details.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-5 sm:grid-cols-1">
            {UNITS.map((u) => (
              <button key={u.id} type="button" onClick={() => selectUnit(u.id)} className="unit-card group">
                <span className="font-display text-xl uppercase tracking-[0.08em] sm:text-2xl">{u.type}</span>
                <span className="text-[0.62rem] uppercase tracking-[0.2em] text-cream/60">{u.area}</span>
                <ArrowRight size={14} strokeWidth={1.5} className="absolute right-4 top-1/2 hidden -translate-y-1/2 text-gold transition-transform group-hover:translate-x-1 sm:block" />
              </button>
            ))}
          </div>
          {!flags.unitBoundariesConfirmed && (
            <p className="mt-3 text-[0.56rem] leading-relaxed tracking-[0.06em] text-cream/50 sm:mt-4">
              Individual apartment outlines are not shown: the approved floor-plate drawing has not been released.
            </p>
          )}
          <button type="button" onClick={back} className="btn-line mt-3 sm:mt-auto"><ArrowLeft size={14} strokeWidth={1.5} /> Back</button>
        </section>
      </div>
    </div>
  );
}

/** Scene 09: one residence type, with only the details the developer has published. */
export function UnitOverlay() {
  const unit = useScene((s) => s.unit);
  const level = useScene((s) => s.level);
  const go = useScene((s) => s.go);
  const { open } = useEnquiry();
  const u = UNITS.find((x) => x.id === unit) ?? UNITS[0];
  return (
    <div className="absolute inset-0 flex items-center justify-center px-3 pb-3 pt-[4.75rem] sm:px-9 sm:pb-9 sm:pt-24">
      <div className="grid h-full w-full max-w-6xl grid-rows-[minmax(0,1fr)_auto] gap-3 sm:grid-cols-[minmax(0,1fr)_20rem] sm:grid-rows-1 sm:gap-6">
        <PlanViewer label={`${u.type} residence`} />
        <section data-scrollable className="glass panel flex flex-col overflow-y-auto rounded-2xl p-4 sm:p-6">
          <p className="eyebrow">Residence</p>
          <p className="mt-2 font-display text-3xl uppercase tracking-[0.08em] sm:mt-3 sm:text-4xl">{u.type}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-cream/10 pt-3 sm:mt-5 sm:pt-5">
            <div><dt className="dt">Carpet area*</dt><dd className="dd">{u.area}</dd></div>
            <div><dt className="dt">Level</dt><dd className="dd">{level ? pad2(level) : "On request"}</dd></div>
            <div><dt className="dt">Orientation</dt><dd className="dd">To be confirmed</dd></div>
            <div><dt className="dt">From</dt><dd className="dd">{project.priceFrom}</dd></div>
          </dl>
          <p className="mt-3 text-[0.56rem] leading-relaxed tracking-[0.06em] text-cream/50">
            *As published on sidrealtech.com. The RERA registration records carpet areas of {project.rera.apartmentTypes.map((t) => t.carpetSqM).join(", ")} sq m; confirm the area of a specific residence with the sales team.
          </p>
          <div className="mt-3 grid gap-2 sm:mt-auto sm:pt-5">
            <button type="button" onClick={() => go("INTERIOR_TOUR")} className="btn-gold">Explore Interior <ArrowRight size={14} strokeWidth={1.5} /></button>
            <button type="button" onClick={() => go("BUILDING_EXPLORER")} className="btn-line"><ArrowLeft size={14} strokeWidth={1.5} /> Back to floor selection</button>
            <div className="grid grid-cols-3 gap-2">
              <a href={developer.phoneHref} className="btn-line px-0" aria-label={`Call ${developer.phoneDisplay}`}><Phone size={14} strokeWidth={1.5} /> Call</a>
              <a href={developer.whatsappHref} target="_blank" rel="noopener" className="btn-line px-0"><MessageCircle size={14} strokeWidth={1.5} /> Chat</a>
              <button type="button" onClick={open} className="btn-line px-0">Visit</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
