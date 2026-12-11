"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Stall, StallPackage, StallStatus, StallZone } from "@/lib/types";
import { formatInr, stallStatusLabels, zoneLabels } from "@/data/events";

const ZONE_FILL: Record<StallZone, string> = { day: "#8f1d6d", boarding: "#36315f", preschool: "#b13f85", sponsor: "#f2c100" };
const ZONE_TEXT: Record<StallZone, string> = { day: "#fff", boarding: "#fff", preschool: "#fff", sponsor: "#4b325f" };
const UNAVAILABLE: StallStatus[] = ["booked", "fully-paid", "booking-amount-received", "blocked", "temporarily-reserved"];

export function FloorPlan({ eventId, stalls: initial, packages, enquireHref, approved }: { eventId: string; stalls: Stall[]; packages: StallPackage[]; enquireHref: string; approved: boolean }) {
  const [stalls, setStalls] = useState(initial);
  const [live, setLive] = useState<boolean | null>(null);
  const [sel, setSel] = useState<Stall | null>(null);
  const [zone, setZone] = useState<StallZone | "all">("all");

  useEffect(() => {
    let dead = false;
    if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1") { setLive(false); return; }
    fetch(`/api/stalls?event=${eventId}`).then((r) => r.json()).then((d: { ok: boolean; live: boolean; stalls: { number: number; status: StallStatus }[] }) => {
      if (dead || !d.ok) return;
      setLive(d.live);
      const m = new Map(d.stalls.map((s) => [s.number, s.status]));
      setStalls((cur) => cur.map((s) => ({ ...s, status: m.get(s.number) ?? s.status })));
    }).catch(() => setLive(false));
    return () => { dead = true; };
  }, [eventId]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSel(null);
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pkg = (s: Stall) => packages.find((p) => p.id === s.category)!;
  const selCur = sel ? stalls.find((s) => s.number === sel.number) ?? sel : null;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-tint-2 p-3" role="group" aria-label="Highlight a zone">
        {(["all", "day", "boarding", "preschool", "sponsor"] as const).map((z) => (
          <button key={z} type="button" aria-pressed={zone === z} onClick={() => setZone(z)}
            className={`flex min-h-[40px] items-center gap-2 rounded-md border px-3 text-sm font-bold ${zone === z ? "border-indigo bg-indigo text-white" : "border-line bg-white text-indigo hover:bg-tint"}`}>
            {z !== "all" && <span className="h-3 w-3 rounded-sm" style={{ background: ZONE_FILL[z] }} aria-hidden />}{z === "all" ? "All zones" : zoneLabels[z]}
          </button>
        ))}
      </div>

      <div className="relative bg-[#fbfcff]">
        <div className="overflow-x-auto">
          <svg viewBox="0 0 1000 640" className="block h-auto w-full min-w-[640px]" role="group" aria-label="Indicative exhibition floor plan with 50 stalls">
            <rect x="12" y="12" width="976" height="616" rx="10" fill="#fff" stroke="#36315f" strokeWidth="3" />
            {/* aisles */}
            <g fill="none" stroke="#c9d1e4" strokeWidth="2" strokeDasharray="6 8">
              <path d="M120 130H870M120 310H430M120 500H870M120 130V500M440 150V490" />
            </g>
            <g fontFamily="var(--font-head)" fontWeight="700" textAnchor="middle" fill="#4c566b" fontSize="13" letterSpacing="1.5">
              <text x="495" y="124">WALKING AISLE</text><text x="495" y="518">WALKING AISLE</text>
            </g>
            {/* stage + seating */}
            <rect x="760" y="170" width="110" height="208" rx="6" fill="#4b325f" /><text x="815" y="270" textAnchor="middle" fill="#f07a3f" fontFamily="var(--font-head)" fontWeight="700" fontSize="22" letterSpacing="2">STAGE</text>
            <text x="815" y="292" textAnchor="middle" fill="#fff" fontSize="11">Panels · Awards</text>
            <rect x="470" y="170" width="270" height="208" rx="6" fill="#f1f4fc" stroke="#dfe5f3" />
            <g fill="#b9c4de">{Array.from({ length: 5 }).flatMap((_, r) => Array.from({ length: 9 }).map((__, c) => <rect key={`${r}-${c}`} x={488 + c * 27} y={206 + r * 30} width="18" height="14" rx="3" />))}</g>
            <text x="605" y="194" textAnchor="middle" fill="#36315f" fontFamily="var(--font-head)" fontWeight="700" fontSize="15" letterSpacing="2">SEATING</text>
            {/* refreshments / lounge */}
            <rect x="470" y="396" width="400" height="76" rx="6" fill="#fff8d6" stroke="#f2c100" /><text x="670" y="440" textAnchor="middle" fill="#4b325f" fontFamily="var(--font-head)" fontWeight="700" fontSize="15" letterSpacing="2">PARENT LOUNGE &amp; HELP DESK</text>
            {/* entrance / registration / exit */}
            <rect x="40" y="548" width="200" height="52" rx="6" fill="#36315f" /><text x="140" y="571" textAnchor="middle" fill="#fff" fontFamily="var(--font-head)" fontWeight="700" fontSize="15" letterSpacing="1.5">REGISTRATION</text>
            <text x="140" y="589" textAnchor="middle" fill="#f07a3f" fontSize="11" fontWeight="700">ENTRANCE ▲</text>
            <path d="M988 420v70" stroke="#b13f85" strokeWidth="8" /><text x="940" y="448" textAnchor="middle" fill="#c40f66" fontFamily="var(--font-head)" fontWeight="700" fontSize="12">KIDS</text><text x="940" y="463" textAnchor="middle" fill="#c40f66" fontFamily="var(--font-head)" fontWeight="700" fontSize="12">CARNIVAL</text><text x="940" y="478" textAnchor="middle" fill="#c40f66" fontFamily="var(--font-head)" fontWeight="700" fontSize="12">EXIT ▶</text>
            {/* stalls */}
            {stalls.map((s) => {
              const dim = zone !== "all" && zone !== s.zone;
              const taken = UNAVAILABLE.includes(s.status);
              return (
                <g key={s.number} role="button" tabIndex={0} aria-label={`Stall ${s.number}, ${s.category === "corner" ? "corner" : "basic"} stall, ${zoneLabels[s.zone]}${live ? `, ${stallStatusLabels[s.status]}` : ""}`}
                  onClick={() => setSel(s)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(s); } }}
                  className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#b13f85] [&:focus-visible>rect]:[stroke-width:4] [&:hover>rect]:brightness-125" opacity={dim ? 0.22 : 1}>
                  <rect x={s.x + 2} y={s.y + 2} width={s.w - 4} height={s.h - 4} rx="4" fill={taken ? "#9aa3b5" : ZONE_FILL[s.zone]} stroke={sel?.number === s.number ? "#b13f85" : s.category === "corner" ? "#f07a3f" : "#fff"} strokeWidth={sel?.number === s.number ? 4 : s.category === "corner" ? 3.5 : 1} />
                  <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 6} textAnchor="middle" fill={taken ? "#fff" : ZONE_TEXT[s.zone]} fontFamily="var(--font-head)" fontWeight="700" fontSize="18" pointerEvents="none">{s.number}</text>
                  {s.category === "corner" && <circle cx={s.x + s.w - 9} cy={s.y + 9} r="4" fill="#f07a3f" pointerEvents="none" />}
                </g>
              );
            })}
          </svg>
        </div>

        {selCur && (
          <aside role="dialog" aria-label={`Stall ${selCur.number} details`} className="absolute inset-x-3 bottom-3 rounded-[var(--radius-card)] border border-line border-t-4 border-t-orange bg-white p-4 shadow-[var(--shadow-lg)] sm:inset-x-auto sm:right-3 sm:top-3 sm:bottom-auto sm:w-72">
            <button type="button" onClick={() => setSel(null)} aria-label="Close stall details" className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full text-indigo hover:bg-tint"><X size={18} /></button>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-text">{zoneLabels[selCur.zone]}</p>
            <h3 className="text-3xl">Stall {selCur.number}</h3>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-ink-2">Category</dt><dd className="font-semibold">{pkg(selCur).name} · {pkg(selCur).openSides.toLowerCase()}</dd>
              <dt className="text-ink-2">Dimensions</dt><dd className="font-semibold">{pkg(selCur).size}, {pkg(selCur).height} high</dd>
              <dt className="text-ink-2">Price</dt><dd className="font-semibold">{formatInr(pkg(selCur).priceInr)} <span className="font-normal text-ink-2">incl. GST</span></dd>
              <dt className="text-ink-2">Status</dt><dd className="font-semibold">{selCur.zone === "sponsor" ? stallStatusLabels[selCur.status] : live ? stallStatusLabels[selCur.status] : "Ask the organiser"}</dd>
            </dl>
            {!live && <p className="mt-2 text-xs text-ink-2">Live availability is not shown on this preview.</p>}
            <Link href={selCur.zone === "sponsor" ? "/sponsorship#enquire" : `${enquireHref}?stall=${selCur.number}&package=${selCur.category}`} className="btn btn-primary btn-block mt-3">{selCur.zone === "sponsor" ? "Sponsorship Enquiry" : `Enquire About Stall ${selCur.number}`}</Link>
          </aside>
        )}
      </div>

      <div className="grid gap-3 border-t border-line p-4 text-sm md:grid-cols-[1fr_auto] md:items-center">
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-ink">
          <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-sm border-2 border-orange bg-indigo" aria-hidden />Corner stall (two open sides)</li>
          <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-sm bg-[#9aa3b5]" aria-hidden />Not available</li>
          <li className="text-ink-2">Tap a stall for details.</li>
        </ul>
        <p className="text-ink-2"><strong className="text-indigo">{approved ? "Floor plan" : "Indicative layout — not to scale."}</strong> {approved ? "" : "Final positions are confirmed by the organiser."}</p>
      </div>
    </div>
  );
}
