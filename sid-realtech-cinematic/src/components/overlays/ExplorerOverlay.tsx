"use client";

import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, ScanSearch } from "lucide-react";
import { project } from "@/data/project";
import { CROWN, EXPLORER_VIEWBOX, LEVELS, pad2 } from "@/scene/floors";
import { useScene } from "@/scene/store";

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
  const stepLevel = useScene((s) => s.stepLevel);
  const explore = useScene((s) => s.exploreResidence);
  const go = useScene((s) => s.go);
  const vb = EXPLORER_VIEWBOX[variant];
  const mobile = variant === "mobile";
  const railX = 1772 + (mobile ? 8 : 22);
  const railW = mobile ? 58 : 92;
  const top = LEVELS[LEVELS.length - 1];
  const shown = hoverLevel ?? level;

  return (
    <div className="absolute inset-0">
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio={contain ? "xMidYMid meet" : "xMidYMid slice"} className="absolute inset-0 h-full w-full" role="group" aria-label="Floor selector">
        <rect x={railX} y={CROWN.y0 - 14} width={railW} height={LEVELS[0].y1 - CROWN.y0 + 28} rx={railW / 2} className="fill-ink/55" />
        <line x1={railX + railW / 2} x2={railX + railW / 2} y1={CROWN.y0 + 6} y2={CROWN.y1 - 30} className="stroke-cream/30" strokeWidth={1.5} />
        <text x={railX + railW / 2} y={CROWN.y1 - 6} textAnchor="middle" className="fill-cream/60" style={{ fontSize: mobile ? 17 : 19, letterSpacing: 2 }}>
          {mobile ? "TOP" : "CROWN"}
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
              <rect
                x={l.x0}
                y={l.y0 + 1.5}
                width={l.x1 - l.x0}
                height={l.y1 - l.y0 - 3}
                className={`band ${sel ? "band-on" : hov ? "band-hover" : ""}`}
              />
              <line x1={l.x1} x2={railX} y1={cy} y2={cy} className={`transition-opacity duration-300 ${sel ? "stroke-gold opacity-100" : "opacity-0"}`} strokeWidth={2} />
              <text
                x={railX + railW / 2}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                className={`rail-num ${sel ? "fill-[#e9c98a]" : hov ? "fill-cream" : "fill-cream/65"}`}
                style={{ fontSize: sel ? (mobile ? 30 : 34) : mobile ? 21 : 23, fontWeight: sel ? 600 : 400 }}
              >
                {pad2(l.n)}
              </text>
            </g>
          );
        })}
      </svg>

      <section aria-label="Pick your floor" className="glass panel absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] rounded-2xl p-4 sm:inset-x-auto sm:bottom-10 sm:left-9 sm:w-[19.5rem] sm:p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Pick your floor</p>
            <p className="mt-2 flex items-baseline gap-3 sm:mt-3" aria-live="polite">
              <span className="font-display text-4xl leading-none sm:text-6xl">{shown ? pad2(shown) : "—"}</span>
              <span className="text-[0.6rem] uppercase tracking-[0.24em] text-cream/60">{shown ? `Residence level · of ${top.n}` : "Select a level on the tower"}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => stepLevel(1)} aria-label="Level up" className="round-btn"><ChevronUp size={16} strokeWidth={1.25} /></button>
            <button type="button" onClick={() => stepLevel(-1)} aria-label="Level down" className="round-btn"><ChevronDown size={16} strokeWidth={1.25} /></button>
          </div>
        </div>
        <dl className="mt-4 hidden grid-cols-2 gap-x-4 gap-y-3 border-t border-cream/10 pt-4 sm:grid">
          <div><dt className="dt">Residences</dt><dd className="dd">3 &amp; 4 BHK</dd></div>
          <div><dt className="dt">Per floor</dt><dd className="dd">{project.residencesPerFloor} residences</dd></div>
          <div><dt className="dt">Tower</dt><dd className="dd">{project.floors} storeys</dd></div>
          <div><dt className="dt">From</dt><dd className="dd">{project.priceFrom}</dd></div>
        </dl>
        <div className="mt-3 flex gap-2 sm:mt-5">
          <button type="button" onClick={explore} disabled={!level} className="btn-gold flex-1">
            Explore Residence <ArrowRight size={14} strokeWidth={1.5} />
          </button>
          <button type="button" onClick={() => go("FACADE")} aria-label="Facade close-up" title="Facade close-up" className="round-btn h-11 w-11"><ScanSearch size={16} strokeWidth={1.25} /></button>
        </div>
        <p className="mt-3 text-[0.56rem] leading-relaxed tracking-[0.06em] text-cream/50">
          Concept preview, not live inventory. Levels are counted on the render; final floor numbers and availability are confirmed by the sales team.
        </p>
      </section>
    </div>
  );
}

/** Building close-up: a slow rise up the original elevation render. */
export function FacadeOverlay() {
  const go = useScene((s) => s.go);
  return (
    <div className="absolute inset-0">
      <section className="glass panel absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] rounded-2xl p-5 sm:inset-x-auto sm:bottom-10 sm:left-9 sm:w-[19.5rem] sm:p-6">
        <p className="eyebrow">The facade</p>
        <p className="mt-3 font-display text-2xl uppercase tracking-[0.08em]">{project.architecture}</p>
        <p className="mt-2 text-xs leading-relaxed text-cream/70">Arched bays, a carved central spine and a colonnaded crown, built with {project.construction} construction technology.</p>
        <button type="button" onClick={() => go("BUILDING_EXPLORER")} className="btn-line mt-5 w-full">
          <ArrowLeft size={14} strokeWidth={1.5} /> Back to the tower
        </button>
      </section>
    </div>
  );
}
