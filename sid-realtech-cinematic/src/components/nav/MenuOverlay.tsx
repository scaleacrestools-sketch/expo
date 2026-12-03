"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { developer } from "@/data/project";
import { logos } from "@/lib/assets";
import { useScene } from "@/scene/store";
import type { SceneId } from "@/scene/types";

const ITEMS: { label: string; note: string; scene: SceneId }[] = [
  { label: "The Journey", note: "Replay the arrival", scene: "INTRO" },
  { label: "Building Explorer", note: "Pick your floor", scene: "BUILDING_EXPLORER" },
  { label: "Residence Tour", note: "Representative interiors", scene: "INTERIOR_TOUR" },
  { label: "Floor Plans", note: "3 & 4 BHK", scene: "FLOOR_PLATE" },
  { label: "Lifestyle", note: "Clubhouse & amenities", scene: "LIFESTYLE" },
  { label: "Location", note: "Sector 86, Faridabad", scene: "LOCATION" },
  { label: "About SID Realtech", note: "The developer", scene: "ABOUT" },
  { label: "Contact", note: "Arrange a visit", scene: "CONTACT" },
];

export function MenuOverlay() {
  const open = useScene((s) => s.menuOpen);
  const go = useScene((s) => s.go);
  const setMenu = useScene((s) => s.setMenu);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) first.current?.focus();
  }, [open]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      className={`absolute inset-0 z-50 flex flex-col bg-ink/85 backdrop-blur-xl transition-opacity duration-500 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className="flex items-center justify-between px-6 pt-6 sm:px-12 sm:pt-8">
        <img src={logos.light} alt="SID Realtech" className="h-12 w-auto sm:h-14" />
        <button ref={first} type="button" onClick={() => setMenu(false)} aria-label="Close menu" className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20">
          <X size={18} strokeWidth={1.25} />
        </button>
      </div>
      <ul data-scrollable className="mx-auto grid w-full max-w-4xl flex-1 content-center gap-x-16 overflow-y-auto px-6 py-6 sm:grid-cols-2 sm:px-12">
        {ITEMS.map((it, i) => (
          <li key={it.label} className="border-b border-cream/10">
            <button type="button" onClick={() => go(it.scene)} className="group flex w-full items-baseline gap-4 py-3.5 text-left sm:py-5">
              <span className="w-6 text-[0.6rem] tracking-[0.2em] text-gold">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-xl uppercase tracking-[0.08em] transition-colors group-hover:text-gold sm:text-2xl">{it.label}</span>
              <span className="ml-auto hidden text-[0.62rem] uppercase tracking-[0.22em] text-cream/50 sm:block">{it.note}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="px-6 pb-6 text-center text-[0.62rem] uppercase tracking-[0.24em] text-cream/55 sm:pb-8">
        <a href={developer.phoneHref} className="hover:text-cream">{developer.phoneDisplay}</a>
        <span className="mx-3 text-gold">·</span>
        {developer.office}
      </p>
    </div>
  );
}
