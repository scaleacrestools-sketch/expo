"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Stall, StallPackage, StallStatus } from "@/lib/types";
import { formatInr, stallStatusLabels } from "@/data/events";

const FILL = { basic: "#ffd400", corner: "#c8104f" } as const;
const TEXT = { basic: "#2a2140", corner: "#fff" } as const;
type Filter = "all" | "basic" | "corner";
const UNAVAILABLE: StallStatus[] = ["booked", "fully-paid", "booking-amount-received", "blocked", "temporarily-reserved"];

export function FloorPlan({ eventId, stalls: initial, packages, enquireHref }: { eventId: string; stalls: Stall[]; packages: StallPackage[]; enquireHref: string; approved: boolean }) {
  const [stalls, setStalls] = useState(initial);
  const [live, setLive] = useState<boolean | null>(null);
  const [sel, setSel] = useState<Stall | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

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
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-tint-2 p-3" role="group" aria-label="Highlight a stall type">
        {([["all", "All stalls"], ["basic", "Basic Stall"], ["corner", "Premium Stall"]] as [Filter, string][]).map(([z, label]) => (
          <button key={z} type="button" aria-pressed={filter === z} onClick={() => setFilter(z)}
            className={`flex min-h-[40px] items-center gap-2 rounded-md border px-3 text-sm font-bold ${filter === z ? "border-indigo bg-indigo text-white" : "border-line bg-white text-indigo hover:bg-tint"}`}>
            {z !== "all" && <span className="h-3 w-3 rounded-sm" style={{ background: FILL[z] }} aria-hidden />}{label}
          </button>
        ))}
      </div>

      <div className="relative bg-[#fbf3fa]">
        <div className="overflow-x-auto">
          <svg viewBox="0 0 1000 640" className="block h-auto w-full min-w-[640px]" role="group" aria-label="Exhibition floor plan with 45 numbered stalls of 2 metres by 2 metres">
            <rect x="12" y="12" width="976" height="616" rx="14" fill="#fdf0fb" stroke="#8f1d6d" strokeWidth="4" />
            {/* stage & common meeting area with seating */}
            <rect x="40" y="170" width="110" height="150" rx="10" fill="#8fd0f5" />
            <g fontFamily="var(--font-head)" fontWeight="700" textAnchor="middle" fill="#1d3a66" fontSize="14" letterSpacing="0.5"><text x="95" y="226">STAGE &amp;</text><text x="95" y="243">COMMON</text><text x="95" y="260">MEETING</text><text x="95" y="277">AREA</text></g>
            <g fill="none" stroke="#6a4a86" strokeWidth="1.6">{Array.from({ length: 3 }).flatMap((_, c) => Array.from({ length: 8 }).map((__, r) => <rect key={`${c}-${r}`} x={166 + c * 26} y={172 + r * 18.5} width="16" height="13" rx="2" />))}</g>
            {/* gaming zone */}
            <rect x="330" y="444" width="424" height="128" rx="10" fill="#fbe9f8" stroke="#8f1d6d" strokeWidth="2.5" />
            <text x="510" y="514" textAnchor="middle" fill="#4b1d5e" fontFamily="var(--font-head)" fontWeight="700" fontSize="20" letterSpacing="1.5">GAMING ZONE</text>
            {/* entries and registration desk */}
            <g fontFamily="var(--font-head)" fontWeight="700" textAnchor="middle" fontSize="13" letterSpacing="0.6">
              <rect x="110" y="586" width="130" height="30" rx="5" fill="#1f8a2e" /><text x="175" y="606" fill="#fff">ENTRY &amp; EXIT</text>
              <rect x="470" y="584" width="160" height="34" rx="5" fill="#4b1d5e" /><text x="550" y="606" fill="#fff">REGISTRATION DESK</text>
              <rect x="640" y="576" width="126" height="28" rx="5" fill="#1f8a2e" /><text x="703" y="595" fill="#fff">ENTRY &amp; EXIT</text>
            </g>
            {/* stalls */}
            {stalls.map((s) => {
              const dim = filter !== "all" && filter !== s.category;
              const taken = UNAVAILABLE.includes(s.status);
              const kind = s.category === "corner" ? "Premium" : "Basic";
              return (
                <g key={s.number} role="button" tabIndex={0} aria-label={`Stall ${s.number}, ${kind} stall, 2 metres by 2 metres${live ? `, ${stallStatusLabels[s.status]}` : ""}`}
                  onClick={() => setSel(s)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(s); } }}
                  className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#36315f] [&:focus-visible>rect]:[stroke-width:4] [&:hover>rect]:brightness-110" opacity={dim ? 0.22 : 1}>
                  <rect x={s.x + 2} y={s.y + 2} width={s.w - 4} height={s.h - 4} rx="6" fill={taken ? "#9aa3b5" : FILL[s.category]} stroke={sel?.number === s.number ? "#36315f" : "#fff"} strokeWidth={sel?.number === s.number ? 4 : 1.5} />
                  <text x={s.x + s.w / 2} y={s.y + 19} textAnchor="middle" fill={taken ? "#fff" : TEXT[s.category]} fontSize="9.5" fontWeight="600" pointerEvents="none">2x2m</text>
                  <text x={s.x + s.w / 2} y={s.y + 41} textAnchor="middle" fill={taken ? "#fff" : TEXT[s.category]} fontFamily="var(--font-head)" fontWeight="700" fontSize="21" pointerEvents="none">{s.number}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {selCur && (
          <aside role="dialog" aria-label={`Stall ${selCur.number} details`} className="absolute inset-x-3 bottom-3 rounded-[var(--radius-card)] border border-line border-t-4 border-t-orange bg-white p-4 shadow-[var(--shadow-lg)] sm:inset-x-auto sm:right-3 sm:top-3 sm:bottom-auto sm:w-72">
            <button type="button" onClick={() => setSel(null)} aria-label="Close stall details" className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full text-indigo hover:bg-tint"><X size={18} /></button>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-text">{pkg(selCur).name}</p>
            <h3 className="text-3xl">Stall {selCur.number}</h3>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-ink-2">Category</dt><dd className="font-semibold">{pkg(selCur).openSides}</dd>
              <dt className="text-ink-2">Dimensions</dt><dd className="font-semibold">{pkg(selCur).size}, {pkg(selCur).height} high</dd>
              <dt className="text-ink-2">Price</dt><dd className="font-semibold">{formatInr(pkg(selCur).basePriceInr ?? 0)} + 18% GST <span className="font-normal text-ink-2">· total {formatInr(pkg(selCur).priceInr ?? 0)}</span></dd>
              <dt className="text-ink-2">Status</dt><dd className="font-semibold">{live ? stallStatusLabels[selCur.status] : "Ask the organiser"}</dd>
            </dl>
            {!live && <p className="mt-2 text-xs text-ink-2">Live availability is not shown on this preview.</p>}
            <Link href={`${enquireHref}?stall=${selCur.number}&package=${selCur.category}`} className="btn btn-primary btn-block mt-3">Enquire About Stall {selCur.number}</Link>
          </aside>
        )}
      </div>

      <div className="grid gap-3 border-t border-line p-4 text-sm md:grid-cols-[1fr_auto] md:items-center">
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-ink">
          <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-sm bg-[#ffd400]" aria-hidden />Basic Stall (one side open)</li>
          <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-sm bg-[#c8104f]" aria-hidden />Premium Stall (two sides open, limited)</li>
          <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-sm bg-[#9aa3b5]" aria-hidden />Not available</li>
          <li className="text-ink-2">Tap a stall for details.</li>
        </ul>
        <p className="text-ink-2"><strong className="text-indigo">As per the exhibitor brochure — not to scale.</strong> 50 stalls in total, 5 held in reserve. Stall numbers are allotted on full payment.</p>
      </div>
    </div>
  );
}
