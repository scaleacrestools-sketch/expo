"use client";

import { useEffect } from "react";
import { ArrowLeft, CalendarCheck, ChevronLeft, ChevronRight, LayoutGrid, Lock } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { Sheet } from "@/components/ui/Sheet";
import { usePortraitPhone } from "@/components/ui/usePortraitPhone";
import { PENDING_ROOMS, ROOMS, TIMES } from "@/scene/content";
import { pad2 } from "@/scene/floors";
import { useScene } from "@/scene/store";

export function TimeOfDay() {
  const time = useScene((s) => s.timeOfDay);
  const setTime = useScene((s) => s.setTime);
  return (
    <div>
      <div role="radiogroup" aria-label="Time of day (illustrative lighting)" className="seg">
        {TIMES.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={time === t.id} onClick={() => setTime(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-cream/75">{time === "afternoon" ? "Lighting as rendered." : "Illustrative lighting simulation on the original render."}</p>
    </div>
  );
}

/** Scene 07: the residence, room by room. */
export function InteriorOverlay() {
  const room = useScene((s) => s.room);
  const level = useScene((s) => s.level);
  const setRoom = useScene((s) => s.setRoom);
  const openPlans = useScene((s) => s.openPlans);
  const go = useScene((s) => s.go);
  const setSheet = useScene((s) => s.setSheet);
  const { open } = useEnquiry();
  const portrait = usePortraitPhone();
  useEffect(() => {
    if (portrait) setSheet("mini");
  }, [portrait, setSheet]);
  const r = ROOMS[room];

  return (
    <div className="absolute inset-0">
      <button type="button" onClick={() => setRoom(room - 1)} aria-label="Previous room" className="glass absolute right-[5.5rem] top-[5.5rem] hidden h-14 w-14 items-center justify-center rounded-full text-white lg:right-auto lg:left-[27.5rem] lg:top-1/2 lg:flex lg:-translate-y-1/2"><ChevronLeft size={24} strokeWidth={1.5} /></button>
      <button type="button" onClick={() => setRoom(room + 1)} aria-label="Next room" className="glass absolute right-5 top-[5.5rem] hidden h-14 w-14 items-center justify-center rounded-full text-white lg:top-1/2 lg:flex lg:-translate-y-1/2"><ChevronRight size={24} strokeWidth={1.5} /></button>

      <Sheet
        label="Room information"
        eyebrow={`Representative residence · Room ${room + 1} of ${ROOMS.length}`}
        title={r.name}
        actions={
          <div className="grid gap-2">
            <TimeOfDay />
            <div className="flex gap-2">
              <button type="button" onClick={() => setRoom(room - 1)} aria-label="Previous room" className="round-btn"><ChevronLeft size={20} strokeWidth={1.5} /></button>
              <button type="button" onClick={() => openPlans("INTERIOR_TOUR")} className="btn-gold flex-1"><LayoutGrid size={16} strokeWidth={1.5} /> Explore Floor Plan</button>
              <button type="button" onClick={() => setRoom(room + 1)} aria-label="Next room" className="round-btn"><ChevronRight size={20} strokeWidth={1.5} /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => go("BUILDING_EXPLORER")} className="btn-line"><ArrowLeft size={16} strokeWidth={1.5} /> Building</button>
              <button type="button" onClick={open} className="btn-line"><CalendarCheck size={16} strokeWidth={1.5} /> Book a Visit</button>
            </div>
          </div>
        }
      >
        <p className="copy">{r.line}</p>
        <p className="dt mt-3">Rooms</p>
        <div role="tablist" aria-label="Rooms" className="mt-1.5 flex flex-wrap gap-1.5">
          {ROOMS.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === room} type="button" onClick={() => setRoom(i)} className={`chip ${i === room ? "chip-on" : ""}`}>
              {x.name}
            </button>
          ))}
          {PENDING_ROOMS.map((name) => (
            <button key={name} type="button" disabled className="chip" title="Awaiting an official render from SID Realtech">
              <Lock size={13} strokeWidth={1.5} /> {name}
            </button>
          ))}
        </div>
        <p className="note mt-2">Locked rooms are awaiting official renders from SID Realtech; nothing is shown in their place.</p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-cream/15 pt-3">
          <div><dt className="dt">Level</dt><dd className="dd">{level ? pad2(level) : "Not selected"}</dd></div>
          <div><dt className="dt">Residences</dt><dd className="dd">3 &amp; 4 BHK</dd></div>
        </dl>
        <p className="note mt-3">{r.source}. A representative interior, not the layout or view of a specific residence or floor.</p>
      </Sheet>
    </div>
  );
}
