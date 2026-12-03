"use client";

import { Menu } from "lucide-react";
import { Wordmark } from "@/components/common/Wordmark";
import { useScene } from "@/scene/store";
import type { SceneId } from "@/scene/types";

const GROUP: Record<string, SceneId[]> = {
  Explore: ["INTRO", "CLOUD_FLIGHT", "CITY_APPROACH", "TOWER_REVEAL"],
  Residences: ["BUILDING_EXPLORER", "FLOOR_SELECTION", "FACADE", "FLOOR_FLY_IN", "INTERIOR_TOUR", "FLOOR_PLATE", "UNIT_DETAILS"],
  Lifestyle: ["LIFESTYLE"],
  Location: ["LOCATION"],
  Contact: ["CONTACT"],
};

/** Narrow floating bar that stays put while the scenes change behind it. */
export function FloatingNav() {
  const scene = useScene((s) => s.scene);
  const go = useScene((s) => s.go);
  const start = useScene((s) => s.start);
  const setMenu = useScene((s) => s.setMenu);
  const menuOpen = useScene((s) => s.menuOpen);

  const item = (label: keyof typeof GROUP, onClick: () => void, extra = "") => (
    <button type="button" onClick={onClick} aria-current={GROUP[label].includes(scene) ? "page" : undefined} className={`nav-item ${extra}`}>
      {label}
    </button>
  );
  const explore = () => {
    if (scene !== "INTRO") go("INTRO");
    else start();
  };

  return (
    <header className="pointer-events-none absolute inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-5">
      <nav aria-label="Primary" className="glass pointer-events-auto grid h-12 w-full max-w-[70rem] grid-cols-[1fr_auto_1fr] items-center rounded-full px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-5">
          <span className="hidden items-center gap-5 lg:flex xl:gap-7">
            {item("Explore", explore)}
            {item("Residences", () => go("BUILDING_EXPLORER"))}
            {item("Lifestyle", () => go("LIFESTYLE"))}
            {item("Location", () => go("LOCATION"))}
          </span>
          {item("Residences", () => go("BUILDING_EXPLORER"), "lg:hidden")}
        </div>
        <button type="button" onClick={() => go("INTRO")} aria-label="Ellington 86, back to the opening" className="px-2 text-cream">
          <Wordmark className="text-[0.95rem] sm:text-[1.1rem]" />
        </button>
        <div className="flex items-center justify-end gap-4 sm:gap-6">
          {item("Contact", () => go("CONTACT"))}
          <button type="button" onClick={() => setMenu(!menuOpen)} aria-label="Menu" aria-expanded={menuOpen} className="-mr-1 flex h-9 w-9 items-center justify-center text-cream">
            <Menu size={18} strokeWidth={1.25} />
          </button>
        </div>
      </nav>
    </header>
  );
}
