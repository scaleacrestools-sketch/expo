"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, Building2, CalendarCheck, ChevronDown, ChevronUp, Maximize2, MessageCircle, Minimize2, Minus, Phone, Plus, RotateCcw } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { developer, project } from "@/data/project";
import { NavigationDiagram } from "@/components/pano/NavigationDiagram";
import { UNITS } from "@/scene/content";
import { LEVELS, pad2 } from "@/scene/floors";
import { useScene } from "@/scene/store";

const PLAN = "/assets/floorplans/published-layout-plan-blurred.webp";

/**
 * Plan viewer: zoom (buttons, wheel, pinch), drag to pan, and a full-screen view.
 * It shows the developer's published plan image exactly as published.
 */
type PlanTab = "rooms" | "plate" | "published";
const TABS: { id: PlanTab; label: string }[] = [
  { id: "rooms", label: "Room navigation" },
  { id: "plate", label: "Floor plate" },
  { id: "published", label: "Published plan" },
];
const CAPTION: Record<PlanTab, string> = {
  rooms: "Conceptual navigation diagram. Select a room to open its 360° view. Not a floor plan, not to scale, no dimensions.",
  plate: "Demonstration floor plate: a schematic of four residences around a core, for navigation only. Positions, shapes and sizes are not those of the approved drawing.",
  published: "Published layout image, shown exactly as released by SID Realtech (detail withheld by the developer). Detailed plans are shared on request.",
};

/** Schematic four-residence plate. Demonstration data: it only lets a visitor pick a residence to enquire about. */
function PlateDiagram() {
  const residence = useScene((s) => s.residence);
  const setResidence = useScene((s) => s.setResidence);
  const cells = [
    { n: 1, x: 60, y: 30 }, { n: 2, x: 300, y: 30 }, { n: 3, x: 60, y: 165 }, { n: 4, x: 300, y: 165 },
  ];
  return (
    <svg viewBox="0 0 600 330" role="group" aria-label="Demonstration floor plate with four residences" className="block h-full w-full">
      {cells.map((c) => {
        const on = residence === c.n;
        return (
          <g key={c.n} role="button" tabIndex={0} aria-pressed={on} aria-label={`Residence ${c.n} (demonstration)`} data-residence={c.n} className="plate-cell cursor-pointer outline-none"
            onClick={() => setResidence(on ? null : c.n)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setResidence(on ? null : c.n); } }}>
            <rect x={c.x + 3} y={c.y + 3} width={234} height={129} rx={6} className={on ? "plate-on" : "plate-off"} />
            <text x={c.x + (c.x < 200 ? 95 : 145)} y={c.y + (c.y < 100 ? 55 : 90)} textAnchor="middle" fontSize={20} fontWeight={600} fill={on ? "#17120c" : "#2b2118"} pointerEvents="none">Residence {c.n}</text>
            <text x={c.x + (c.x < 200 ? 95 : 145)} y={c.y + (c.y < 100 ? 77 : 112)} textAnchor="middle" fontSize={13} fill={on ? "#17120c" : "#4a3d30"} pointerEvents="none">{on ? "Selected" : "Select"}</text>
          </g>
        );
      })}
      <rect x={235} y={115} width={130} height={100} rx={6} fill="#cfc5b6" stroke="#8a7a66" strokeWidth={1.5} />
      <text x={300} y={160} textAnchor="middle" fontSize={13} fontWeight={600} fill="#2b2118">Core</text>
      <text x={300} y={178} textAnchor="middle" fontSize={11} fill="#4a3d30">indicative</text>
      <text x={300} y={320} textAnchor="middle" fontSize={12} fill="#4a3d30">Demonstration data · not the approved floor plate</text>
    </svg>
  );
}

export function PlanViewer({ label, initial = "rooms" }: { label: string; initial?: PlanTab }) {
  const [tab, setTabRaw] = useState<PlanTab>(initial);
  const setRoom = useScene((s) => s.setRoom);
  const go = useScene((s) => s.go);
  const [z, setZ] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [full, setFull] = useState(false);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const pinch = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinch0 = useRef<{ d: number; z: number } | null>(null);
  const zoom = useCallback((next: number) => {
    const v = Math.min(4, Math.max(1, Math.round(next * 100) / 100));
    setZ(v);
    if (v === 1) setPos({ x: 0, y: 0 });
  }, []);
  const setTab = (t: PlanTab) => {
    setTabRaw(t);
    zoom(1);
  };
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setFull(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [full]);

  const viewer = (
    <figure role={full ? "dialog" : undefined} aria-modal={full || undefined} aria-label={full ? `${label}, full screen` : undefined} className={`${full ? "fixed inset-0 z-[100] rounded-none" : "relative min-h-0 flex-1 rounded-2xl"} flex flex-col overflow-hidden border border-cream/15 bg-[#f4efe8]`}>
      <div
        data-scrollable
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
        onWheel={(e) => zoom(z * (e.deltaY < 0 ? 1.12 : 0.89))}
        onPointerDown={(e) => {
          pinch.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pinch.current.size === 2) {
            const [a, b] = [...pinch.current.values()];
            pinch0.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z };
            drag.current = null;
          } else drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
        }}
        onPointerMove={(e) => {
          if (pinch.current.has(e.pointerId)) pinch.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pinch0.current && pinch.current.size === 2) {
            const [a, b] = [...pinch.current.values()];
            zoom(pinch0.current.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch0.current.d));
            return;
          }
          // Capture only once a drag has really started, so a plain click still reaches the rooms in the diagram.
          if (drag.current && z > 1 && Math.hypot(e.clientX - drag.current.x, e.clientY - drag.current.y) > 4 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
          if (drag.current && z > 1) setPos({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y });
        }}
        onPointerUp={(e) => {
          pinch.current.delete(e.pointerId);
          if (pinch.current.size < 2) pinch0.current = null;
          drag.current = null;
        }}
        onPointerCancel={(e) => {
          pinch.current.delete(e.pointerId);
          pinch0.current = null;
          drag.current = null;
        }}
      >
        <div data-plan-tab={tab} className="absolute inset-0 transition-transform duration-150" style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${z})` }}>
          {tab === "published" && <img src={PLAN} alt={`${label}: published layout image, blurred by the developer`} draggable={false} className="absolute inset-0 h-full w-full select-none object-contain p-3" />}
          {tab === "plate" && <div className="absolute inset-0 px-3 pb-16 pt-[4.25rem]"><PlateDiagram /></div>}
          {tab === "rooms" && (
            <div className="plan-dark absolute inset-0 flex items-center justify-center px-3 pb-16 pt-[4.25rem]">
              <div className="plan-fit w-full max-w-[46rem]"><NavigationDiagram current={null} onSelect={(i) => { setFull(false); setRoom(i); go("INTERIOR_TOUR"); }} /></div>
            </div>
          )}
        </div>
      </div>
      <div role="tablist" aria-label="Plan views" className={`absolute left-3 flex max-w-[calc(100%-1.5rem)] gap-1 rounded-full bg-ink/85 p-1 ${full ? "top-[max(0.75rem,env(safe-area-inset-top))]" : "top-3"}`}>
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`min-h-11 rounded-full px-3 text-[0.8125rem] font-medium leading-tight sm:px-4 sm:text-sm ${tab === t.id ? "bg-gold-light text-[#17120c]" : "text-white"}`}>{t.label}</button>
        ))}
      </div>
      <div className={`absolute right-3 flex gap-1.5 ${full ? "bottom-[max(4.5rem,calc(env(safe-area-inset-bottom)+4rem))]" : "bottom-3 [@media(min-height:701px)]:bottom-16 landscape:bottom-3"}`}>
        <button type="button" onClick={() => zoom(z - 0.5)} disabled={z <= 1} aria-label="Zoom out" className="round-btn-dark disabled:opacity-40"><Minus size={18} /></button>
        <span className="flex h-11 min-w-14 items-center justify-center rounded-full bg-ink/80 px-2 text-sm text-white tabular-nums" aria-live="polite">{Math.round(z * 100)}%</span>
        <button type="button" onClick={() => zoom(z + 0.5)} disabled={z >= 4} aria-label="Zoom in" className="round-btn-dark disabled:opacity-40"><Plus size={18} /></button>
        <button type="button" onClick={() => zoom(1)} aria-label="Reset zoom" className="round-btn-dark"><RotateCcw size={16} /></button>
        <button type="button" onClick={() => setFull(!full)} aria-label={full ? "Exit full screen" : "Full screen"} className="round-btn-dark">{full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
      </div>
      <figcaption className={`border-t border-black/10 bg-[#ebe4da] px-4 py-2.5 text-sm leading-snug text-[#2b2118] ${full ? "" : "[@media(max-height:700px)_and_(orientation:portrait)]:hidden"}`}>
        {CAPTION[tab]}
      </figcaption>
    </figure>
  );
  // Full screen is portalled to <body> so it sits above the site header and every overlay.
  return full && typeof document !== "undefined" ? createPortal(viewer, document.body) : viewer;
}

function PlanLayout({ label, children, initial }: { label: string; children: React.ReactNode; initial?: PlanTab }) {
  return (
    <div className="absolute inset-0 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[4.5rem] sm:px-6 sm:pb-6 sm:pt-24">
      <div className="grid h-full w-full max-w-6xl grid-rows-[minmax(18rem,1fr)_auto] gap-3 md:grid-cols-[minmax(0,1fr)_22rem] md:grid-rows-1 md:gap-5 landscape:max-md:grid-cols-[minmax(0,1fr)_18rem] landscape:max-md:grid-rows-1">
        <PlanViewer label={label} initial={initial} />
        <section data-scrollable className="glass panel flex max-h-[38dvh] flex-col overflow-y-auto rounded-2xl p-4 md:max-h-none md:p-6 landscape:max-md:max-h-none">
          {children}
        </section>
      </div>
    </div>
  );
}

function LevelStepper() {
  const level = useScene((s) => s.level);
  const stepLevel = useScene((s) => s.stepLevel);
  const top = LEVELS[LEVELS.length - 1].n;
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="scene-title">{level ? `Level ${pad2(level)}` : "All levels"}</h2>
      <div className="flex gap-1.5">
        <button type="button" onClick={() => stepLevel(-1)} disabled={level === 1} aria-label="Floor below" className="round-btn"><ChevronDown size={20} strokeWidth={1.5} /></button>
        <button type="button" onClick={() => stepLevel(1)} disabled={level === top} aria-label="Floor above" className="round-btn"><ChevronUp size={20} strokeWidth={1.5} /></button>
      </div>
    </div>
  );
}

/** Scene 08: the floor plan explorer. Rooms open the 360° tour; the plate is demonstration data until the approved drawing is supplied. */
export function FloorPlateOverlay() {
  const selectUnit = useScene((s) => s.selectUnit);
  const returnTo = useScene((s) => s.returnTo);
  const residence = useScene((s) => s.residence);
  const level = useScene((s) => s.level);
  const go = useScene((s) => s.go);
  const { open } = useEnquiry();
  return (
    <PlanLayout label="Residence layout" initial={returnTo === "INTERIOR_TOUR" ? "rooms" : "plate"}>
      <p className="eyebrow">Floor plans</p>
      <div className="mt-1.5"><LevelStepper /></div>
      <p className="copy mt-2">{project.residencesPerFloor} residences per floor, in 3 and 4 BHK configurations. Pick a floor, then a residence on the plate or a room to walk into.</p>
      <div aria-live="polite" className="mt-3 rounded-xl border border-cream/20 p-3">
        <p className="dt">Selected residence</p>
        {residence ? (
          <>
            <p className="dd mt-1">Residence {residence}{level ? ` · Level ${pad2(level)}` : ""}</p>
            <p className="note mt-1">Demonstration selection. Type, area, orientation and availability of this residence are not shown here; the sales team confirms them.</p>
            <button type="button" onClick={open} className="btn-gold mt-2 w-full"><CalendarCheck size={16} strokeWidth={1.5} /> Enquire about this residence</button>
          </>
        ) : (
          <p className="note mt-1">None yet. Select one of the four residences on the Floor plate tab.</p>
        )}
      </div>
      <p className="dt mt-3">Residence types</p>
      <div className="mt-1.5 grid grid-cols-2 gap-2 md:grid-cols-1">
        {UNITS.map((u) => (
          <button key={u.id} type="button" onClick={() => selectUnit(u.id)} className="unit-card group">
            <span className="font-display text-2xl uppercase tracking-[0.05em] text-white">{u.type}</span>
            <span className="text-sm text-cream/85">View details</span>
            <ArrowRight size={18} strokeWidth={1.5} className="absolute right-4 top-1/2 hidden -translate-y-1/2 text-gold-light md:block" />
          </button>
        ))}
      </div>
      <p className="note mt-3 flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-[#f3c969]" /> The approved floor-plate drawing has not been released. The plate and room diagram are demonstration navigation aids, without dimensions.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 md:mt-auto md:pt-4">
        <button type="button" onClick={() => go("INTERIOR_TOUR")} className="btn-line">{returnTo === "INTERIOR_TOUR" ? "Back to interior" : "360° tour"}</button>
        <button type="button" onClick={() => go("BUILDING_EXPLORER")} className="btn-line"><Building2 size={16} strokeWidth={1.5} /> Building</button>
      </div>
    </PlanLayout>
  );
}

/** Scene 09: one residence type, with only the details the developer has published. */
export function UnitOverlay() {
  const unit = useScene((s) => s.unit);
  const level = useScene((s) => s.level);
  const go = useScene((s) => s.go);
  const selectUnit = useScene((s) => s.selectUnit);
  const { open } = useEnquiry();
  const u = UNITS.find((x) => x.id === unit) ?? UNITS[0];
  return (
    <PlanLayout label={`${u.type} residence`}>
      <p className="eyebrow">Residence{level ? ` · Level ${pad2(level)}` : ""}</p>
      <h2 className="scene-title mt-1.5">{u.type}</h2>
      <div className="mt-2 flex gap-1.5">
        {UNITS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === u.id} onClick={() => selectUnit(x.id)} className={`chip ${x.id === u.id ? "chip-on" : ""}`}>{x.type}</button>
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-cream/15 pt-3">
        <div><dt className="dt">Carpet area</dt><dd className="dd">To be confirmed</dd></div>
        <div><dt className="dt">Price from</dt><dd className="dd">{project.priceFrom}</dd></div>
        <div><dt className="dt">Level</dt><dd className="dd">{level ? pad2(level) : "On request"}</dd></div>
        <div><dt className="dt">Orientation</dt><dd className="dd">To be confirmed</dd></div>
      </dl>
      <p className="note mt-3"><span className="flag">Client review</span> Carpet areas are not shown: the figures on sidrealtech.com ({UNITS.map((x) => x.area).join(" and ")}) differ from the RERA registration, which records carpet areas of {project.rera.apartmentTypes.map((t) => t.carpetSqM).join(", ")} sq m. Confirm the area of a specific residence with the sales team.</p>
      <div className="mt-3 grid gap-2 md:mt-auto md:pt-4">
        <button type="button" onClick={() => go("INTERIOR_TOUR")} className="btn-gold">Explore Interior in 360° <ArrowRight size={16} strokeWidth={1.5} /></button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => selectUnit(null)} className="btn-line"><ArrowLeft size={16} strokeWidth={1.5} /> Floor plate</button>
          <button type="button" onClick={() => go("BUILDING_EXPLORER")} className="btn-line"><Building2 size={16} strokeWidth={1.5} /> Building</button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <a href={developer.phoneHref} className="btn-line px-2" aria-label={`Call ${developer.phoneDisplay}`}><Phone size={16} strokeWidth={1.5} /> Call</a>
          <a href={developer.whatsappHref} target="_blank" rel="noopener" className="btn-line px-2"><MessageCircle size={16} strokeWidth={1.5} /> Chat</a>
          <button type="button" onClick={open} className="btn-line px-2"><CalendarCheck size={16} strokeWidth={1.5} /> Visit</button>
        </div>
      </div>
    </PlanLayout>
  );
}
