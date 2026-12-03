"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, LayoutGrid, RotateCcw, ScanSearch } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { project } from "@/data/project";
import { CROWN, EXPLORER_VIEWBOX, LEVELS, pad2 } from "@/scene/floors";
import { useScene } from "@/scene/store";
import { usePortraitPhone } from "@/components/ui/usePortraitPhone";

/**
 * Scene 05: the tower with its floor selector.
 * The SVG shares the video's frame (same viewBox, same cover/contain fit), so each band
 * sits on the real storey in the official render and the level rail runs beside it.
 */
export function ExplorerOverlay() {
  const variant = useScene((s) => s.variant) ?? "desktop";
  const contain = useScene((s) => s.contain);
  const level = useScene((s) => s.level);
  const hoverLevel = useScene((s) => s.hoverLevel);
  const selectLevel = useScene((s) => s.selectLevel);
  const hover = useScene((s) => s.hover);
  const explore = useScene((s) => s.exploreResidence);
  const vb = EXPLORER_VIEWBOX[variant];
  const mobile = variant === "mobile";
  const railX = 1772 + (mobile ? 10 : 26);
  const railW = mobile ? 80 : 116;

  return (
    <div className="absolute inset-0">
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio={contain ? "xMidYMid meet" : "xMidYMid slice"} className="absolute inset-0 h-full w-full" role="group" aria-label="Floor selector on the tower">
        <rect x={railX} y={CROWN.y0 - 14} width={railW} height={LEVELS[0].y1 - CROWN.y0 + 28} rx={railW / 2} className="fill-ink/80" />
        <text x={railX + railW / 2} y={CROWN.y1 - 8} textAnchor="middle" className="fill-cream" style={{ fontSize: mobile ? 22 : 24, letterSpacing: 2, fontWeight: 600 }}>
          TOP
        </text>
        {LEVELS.map((l) => {
          const sel = l.n === level;
          const hov = l.n === hoverLevel && !sel;
          const cy = (l.y0 + l.y1) / 2;
          return (
            <g
              key={l.n}
              role="button"
              tabIndex={0}
              aria-label={`Residence level ${l.n}`}
              aria-pressed={sel}
              data-level={l.n}
              className="level cursor-pointer outline-none"
              onClick={() => selectLevel(l.n)}
              onPointerEnter={(e) => e.pointerType === "mouse" && hover(l.n)}
              onPointerLeave={() => hover(null)}
              onFocus={() => hover(l.n)}
              onBlur={() => hover(null)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  if (sel) explore();
                  else selectLevel(l.n);
                }
              }}
            >
              <rect x={l.x0} y={l.y0} width={railX + railW - l.x0} height={l.y1 - l.y0} fill="transparent" />
              <rect x={l.x0} y={l.y0 + 1.5} width={l.x1 - l.x0} height={l.y1 - l.y0 - 3} className={`band ${sel ? "band-on" : hov ? "band-hover" : ""}`} />
              <line x1={l.x1} x2={railX} y1={cy} y2={cy} className={`transition-opacity duration-300 ${sel ? "stroke-gold-light opacity-100" : "opacity-0"}`} strokeWidth={3} />
              {sel && <rect x={railX + 6} y={cy - (mobile ? 24 : 26)} width={railW - 12} height={mobile ? 48 : 52} rx={mobile ? 24 : 26} className="fill-gold-light" />}
              <text
                x={railX + railW / 2}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                className={`rail-num ${sel ? "fill-[#17120c]" : "fill-cream"}`}
                style={{ fontSize: sel ? (mobile ? 30 : 34) : mobile ? 26 : 30, fontWeight: sel || hov ? 700 : 500 }}
              >
                {pad2(l.n)}
              </text>
            </g>
          );
        })}
      </svg>
      <FloorPanel />
    </div>
  );
}

/** Touch-friendly floor picker: a strip of 48px floor buttons plus previous/next. */
export function FloorStrip() {
  const level = useScene((s) => s.level);
  const selectLevel = useScene((s) => s.selectLevel);
  const stepLevel = useScene((s) => s.stepLevel);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Scroll only the strip itself: scrollIntoView would also shift the locked stage sideways.
    const box = strip.current;
    const el = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [level]);
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => stepLevel(-1)} disabled={level === 1} aria-label="Previous floor (down)" className="round-btn"><ChevronDown size={20} strokeWidth={1.5} /></button>
      <div ref={strip} role="group" aria-label="Floors" className="relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none]">
        {LEVELS.map((l) => (
          <button
            key={l.n}
            type="button"
            aria-pressed={l.n === level}
            aria-label={`Level ${l.n}`}
            onClick={() => selectLevel(l.n)}
            className={`h-12 min-w-12 shrink-0 rounded-full border text-base font-medium tabular-nums transition-colors ${l.n === level ? "border-gold-light bg-gold-light text-[#17120c]" : "border-cream/30 text-white hover:border-cream/70"}`}
          >
            {pad2(l.n)}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => stepLevel(1)} disabled={level === LEVELS[LEVELS.length - 1].n} aria-label="Next floor (up)" className="round-btn"><ChevronUp size={20} strokeWidth={1.5} /></button>
    </div>
  );
}

function FloorPanel() {
  const level = useScene((s) => s.level);
  const hoverLevel = useScene((s) => s.hoverLevel);
  const explore = useScene((s) => s.exploreResidence);
  const openPlans = useScene((s) => s.openPlans);
  const selectLevel = useScene((s) => s.selectLevel);
  const go = useScene((s) => s.go);
  const setSheet = useScene((s) => s.setSheet);
  const portrait = usePortraitPhone();
  useEffect(() => {
    if (portrait) setSheet("mini");
  }, [portrait, setSheet]);
  const shown = hoverLevel ?? level;
  const top = LEVELS[LEVELS.length - 1].n;

  return (
    <Sheet
      label="Floor selection"
      eyebrow="Pick your floor"
      title={shown ? <>Level {pad2(shown)} <span className="align-middle text-base font-sans normal-case tracking-normal text-cream/75">of {pad2(top)}</span></> : "Select a level"}
      actions={
        <div className="grid gap-2">
          <FloorStrip />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={explore} disabled={!level} className="btn-gold">Explore Residence <ArrowRight size={16} strokeWidth={1.5} /></button>
            <button type="button" onClick={() => openPlans("BUILDING_EXPLORER")} className="btn-line"><LayoutGrid size={16} strokeWidth={1.5} /> View Floor Plan</button>
          </div>
        </div>
      }
    >
      <p className="copy">{level ? "Explore Residence flies the camera to this level and into a representative home." : "Tap a level on the tower, or use the floor buttons below."}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-cream/15 pt-3">
        <div><dt className="dt">Residences</dt><dd className="dd">3 &amp; 4 BHK</dd></div>
        <div><dt className="dt">Per floor</dt><dd className="dd">{project.residencesPerFloor} residences</dd></div>
        <div><dt className="dt">Tower</dt><dd className="dd">{project.floors} storeys</dd></div>
        <div><dt className="dt">From</dt><dd className="dd">{project.priceFrom}</dd></div>
      </dl>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => go("FACADE")} className="btn-line"><ScanSearch size={16} strokeWidth={1.5} /> Facade</button>
        {level ? (
          <button type="button" onClick={() => selectLevel(null)} className="btn-line"><ArrowLeft size={16} strokeWidth={1.5} /> Clear</button>
        ) : (
          <button type="button" onClick={() => go("INTRO")} className="btn-line"><RotateCcw size={16} strokeWidth={1.5} /> Opening</button>
        )}
      </div>
      <p className="note mt-3">Concept preview, not live inventory. The {top} residential levels are counted on the official render; final floor numbers and availability are confirmed by the SID Realtech sales team.</p>
    </Sheet>
  );
}

/** Building close-up: a slow rise up the original elevation render. */
export function FacadeOverlay() {
  const go = useScene((s) => s.go);
  return (
    <Sheet
      label="Facade"
      eyebrow="The facade"
      title={project.architecture}
      actions={<button type="button" onClick={() => go("BUILDING_EXPLORER")} className="btn-gold w-full"><ArrowLeft size={16} strokeWidth={1.5} /> Back to the tower</button>}
    >
      <p className="copy">Arched bays, a carved central spine and a colonnaded crown, built with {project.construction} construction technology.</p>
    </Sheet>
  );
}
