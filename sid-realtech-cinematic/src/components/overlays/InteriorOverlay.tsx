"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { ROOMS } from "@/scene/content";
import { pad2 } from "@/scene/floors";
import { useScene } from "@/scene/store";

/** Scene 07: the residence. One small panel; the room fills the screen. */
export function InteriorOverlay() {
  const room = useScene((s) => s.room);
  const level = useScene((s) => s.level);
  const setRoom = useScene((s) => s.setRoom);
  const go = useScene((s) => s.go);
  const r = ROOMS[room];
  const toPlans = () => {
    useScene.setState({ returnTo: "INTERIOR_TOUR" });
    go("FLOOR_PLATE");
  };
  return (
    <div className="absolute inset-0">
      <button type="button" onClick={() => setRoom(room - 1)} aria-label="Previous room" className="round-btn glass absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 sm:flex"><ChevronLeft size={18} strokeWidth={1.25} /></button>
      <button type="button" onClick={() => setRoom(room + 1)} aria-label="Next room" className="round-btn glass absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 sm:flex"><ChevronRight size={18} strokeWidth={1.25} /></button>

      <section aria-label="Residence tour" className="glass panel absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] rounded-2xl p-4 sm:inset-x-auto sm:bottom-10 sm:left-9 sm:w-[19.5rem] sm:p-6">
        <p className="eyebrow">Representative residence</p>
        <p className="mt-2 font-display text-2xl uppercase tracking-[0.08em] sm:mt-3 sm:text-3xl" aria-live="polite">{r.name}</p>
        <dl className="mt-3 grid grid-cols-3 gap-x-3 border-t border-cream/10 pt-3 sm:mt-4 sm:pt-4">
          <div><dt className="dt">Level</dt><dd className="dd">{level ? pad2(level) : "—"}</dd></div>
          <div><dt className="dt">Residence</dt><dd className="dd">3 &amp; 4 BHK</dd></div>
          <div><dt className="dt">Room</dt><dd className="dd">{room + 1} / {ROOMS.length}</dd></div>
        </dl>
        <div role="tablist" aria-label="Rooms" className="mt-3 flex gap-1.5 sm:mt-4">
          {ROOMS.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === room} type="button" onClick={() => setRoom(i)} className={`chip flex-1 ${i === room ? "chip-on" : ""}`}>
              {x.name.split(" ")[0]}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2 sm:mt-5">
          <button type="button" onClick={toPlans} className="btn-gold flex-1"><LayoutGrid size={14} strokeWidth={1.5} /> Explore Floor Plan</button>
          <button type="button" onClick={() => go("BUILDING_EXPLORER")} aria-label="Return to building" title="Return to building" className="round-btn h-11 w-11"><ArrowLeft size={16} strokeWidth={1.25} /></button>
        </div>
        <p className="mt-3 text-[0.56rem] leading-relaxed tracking-[0.06em] text-cream/50">
          {r.source}. Shown as a representative interior, not the view or layout of a specific residence.
        </p>
      </section>
    </div>
  );
}
