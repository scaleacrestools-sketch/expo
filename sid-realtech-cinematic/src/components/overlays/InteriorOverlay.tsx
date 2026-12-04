"use client";

import { useEffect } from "react";
import { ArrowLeft, CalendarCheck, ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { Sheet } from "@/components/ui/Sheet";
import { usePortraitPhone } from "@/components/ui/usePortraitPhone";
import { ROOM_INDEX, ROOMS, TIMES } from "@/scene/content";
import { pad2 } from "@/scene/floors";
import { useScene } from "@/scene/store";

/** Time-of-day slider. The panorama keeps its viewpoint and viewing direction while the lighting blends. */
export function TimeOfDay() {
  const time = useScene((s) => s.timeOfDay);
  const setTime = useScene((s) => s.setTime);
  const i = TIMES.findIndex((t) => t.id === time);
  return (
    <div className="tod-slider">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor="tod" className="dt">Time of day</label>
        <span className="text-xs text-cream/80">Illustrative lighting</span>
      </div>
      <input
        id="tod"
        type="range"
        min={0}
        max={TIMES.length - 1}
        step={1}
        value={i}
        onChange={(e) => setTime(TIMES[Number(e.target.value)].id)}
        aria-valuetext={TIMES[i].label}
        className="tod-range mt-1.5 w-full"
        style={{ "--pct": `${(i / (TIMES.length - 1)) * 100}%` } as React.CSSProperties}
      />
      <div className="mt-0.5 grid grid-cols-4">
        {TIMES.map((t, k) => (
          <button key={t.id} type="button" onClick={() => setTime(t.id)} aria-pressed={time === t.id} className={`min-h-9 text-[0.8125rem] ${k === 0 ? "text-left" : k === TIMES.length - 1 ? "text-right" : "text-center"} ${time === t.id ? "font-semibold text-gold-light" : "text-cream/85"}`}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Scene 07: the residence as a 360° tour. The panorama itself is drawn by PanoramaViewer on the stage. */
export function InteriorOverlay() {
  const room = useScene((s) => s.room);
  const level = useScene((s) => s.level);
  const setRoom = useScene((s) => s.setRoom);
  const openPlans = useScene((s) => s.openPlans);
  const go = useScene((s) => s.go);
  const setSheet = useScene((s) => s.setSheet);
  const immersive = useScene((s) => s.immersive);
  const { open } = useEnquiry();
  const portrait = usePortraitPhone();
  useEffect(() => {
    if (portrait) setSheet("mini");
  }, [portrait, setSheet]);
  const r = ROOMS[room];
  if (immersive) return null;

  return (
    <div className="pointer-events-none absolute inset-0">
      <Sheet
        label="Room information"
        eyebrow={`360° tour · Room ${room + 1} of ${ROOMS.length}`}
        title={r.name}
        actions={
          <div className="grid gap-2.5">
            <TimeOfDay />
            <div className="flex gap-2">
              <button type="button" onClick={() => setRoom(room - 1)} aria-label="Previous room" className="round-btn"><ChevronLeft size={20} strokeWidth={1.5} /></button>
              <button type="button" onClick={() => openPlans("INTERIOR_TOUR")} className="btn-gold flex-1"><LayoutGrid size={16} strokeWidth={1.5} /> Floor Plan</button>
              <button type="button" onClick={() => setRoom(room + 1)} aria-label="Next room" className="round-btn"><ChevronRight size={20} strokeWidth={1.5} /></button>
            </div>
          </div>
        }
      >
        <p className="copy">{r.line}</p>
        <p className={`mt-2 rounded-lg border px-3 py-2 text-sm leading-snug ${r.kind === "official" ? "border-cream/25 text-cream/90" : "border-gold-light/60 text-cream"}`}>
          <strong className="font-semibold">{r.kind === "official" ? "Official visual + illustrative 360° extension. " : "Illustrative prototype visual. "}</strong>
          {r.source}.
        </p>
        <p className="dt mt-3">Rooms</p>
        <div role="tablist" aria-label="Rooms" className="mt-1.5 flex flex-wrap gap-1.5">
          {ROOMS.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === room} type="button" onClick={() => setRoom(i)} className={`chip ${i === room ? "chip-on" : ""}`}>
              {x.name}
            </button>
          ))}
        </div>
        <p className="dt mt-3">Doorways from here</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {r.hotspots.map((h) => (
            <button key={h.to} type="button" data-door={h.to} onClick={() => setRoom(ROOM_INDEX[h.to], (ROOMS[ROOM_INDEX[h.to]].hotspots.find((b) => b.to === r.id)?.yaw ?? 180) + 180)} className="chip">
              {h.label} <ChevronRight size={14} strokeWidth={1.5} />
            </button>
          ))}
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-cream/15 pt-3">
          <div><dt className="dt">Level</dt><dd className="dd">{level ? pad2(level) : "Not selected"}</dd></div>
          <div><dt className="dt">Residences</dt><dd className="dd">3 &amp; 4 BHK</dd></div>
        </dl>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => go("BUILDING_EXPLORER")} className="btn-line"><ArrowLeft size={16} strokeWidth={1.5} /> Building</button>
          <button type="button" onClick={open} className="btn-line"><CalendarCheck size={16} strokeWidth={1.5} /> Book a Visit</button>
        </div>
        <p className="note mt-3">A representative residence for this prototype. Room arrangement, finishes and outlook are not those of a specific apartment or floor, and the windows show a plain sky rather than a real view.</p>
      </Sheet>
    </div>
  );
}
