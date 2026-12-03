"use client";

import { AboutOverlay, ContactOverlay, LifestyleOverlay, LocationOverlay } from "@/components/overlays/SecondaryOverlays";
import { ExplorerOverlay, FacadeOverlay } from "@/components/overlays/ExplorerOverlay";
import { FloorPlateOverlay, UnitOverlay } from "@/components/overlays/PlanOverlays";
import { FlightOverlay, IntroOverlay } from "@/components/overlays/JourneyOverlays";
import { InteriorOverlay } from "@/components/overlays/InteriorOverlay";
import { FloatingNav } from "@/components/nav/FloatingNav";
import { MenuOverlay } from "@/components/nav/MenuOverlay";
import { useScene } from "@/scene/store";
import type { SceneId } from "@/scene/types";
import { useStageInput } from "./useStageInput";
import { VideoEngine } from "./VideoEngine";

const CREDIT: Partial<Record<SceneId, string>> = {
  INTRO: "Illustrative sky sequence",
  CLOUD_FLIGHT: "Illustrative sky sequence",
  CITY_APPROACH: "Artist's impression · illustrative approach",
  TOWER_REVEAL: "Artist's impression",
  BUILDING_EXPLORER: "Artist's impression",
  FLOOR_SELECTION: "Artist's impression",
  FACADE: "Artist's impression",
  FLOOR_FLY_IN: "Illustrative transition",
  INTERIOR_TOUR: "Artist's impression · representative residence",
  LIFESTYLE: "Artist's impression",
  LOCATION: "Artist's impression · not a survey view",
  ABOUT: "Artist's impression",
  CONTACT: "Artist's impression",
};

/** The single persistent 100dvh viewport. Scenes change inside it; the page never scrolls. */
export function Stage() {
  useStageInput();
  const scene = useScene((s) => s.scene);
  const transition = useScene((s) => s.transition);
  const progress = useScene((s) => s.progress);
  const dim = scene === "FLOOR_PLATE" || scene === "UNIT_DETAILS";
  const oneShot = ["CLOUD_FLIGHT", "CITY_APPROACH", "TOWER_REVEAL", "FLOOR_FLY_IN", "FACADE"].includes(scene);
  const journeyPct = { CLOUD_FLIGHT: 0, CITY_APPROACH: 1, TOWER_REVEAL: 2 }[scene as string];

  return (
    <main id="stage" data-scene={scene} data-transition={transition} className="fixed inset-0 h-[100dvh] w-screen select-none overflow-hidden bg-ink text-cream">
      <VideoEngine />
      <div aria-hidden className={`stage-shade pointer-events-none absolute inset-0 ${scene === "INTRO" ? "opacity-0" : "opacity-100"}`} />
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-ink/75 backdrop-blur-md transition-opacity duration-700 ${dim ? "opacity-100" : "opacity-0"}`} />

      <div key={scene} className="overlay-in absolute inset-0">
        {scene === "INTRO" && <IntroOverlay />}
        {(scene === "CLOUD_FLIGHT" || scene === "CITY_APPROACH" || scene === "TOWER_REVEAL") && <FlightOverlay scene={scene} />}
        {(scene === "BUILDING_EXPLORER" || scene === "FLOOR_SELECTION") && <ExplorerOverlay />}
        {scene === "FACADE" && <FacadeOverlay />}
        {scene === "INTERIOR_TOUR" && <InteriorOverlay />}
        {scene === "FLOOR_PLATE" && <FloorPlateOverlay />}
        {scene === "UNIT_DETAILS" && <UnitOverlay />}
        {scene === "LIFESTYLE" && <LifestyleOverlay />}
        {scene === "LOCATION" && <LocationOverlay />}
        {scene === "ABOUT" && <AboutOverlay />}
        {scene === "CONTACT" && <ContactOverlay />}
      </div>

      {CREDIT[scene] && (
        <p className={`pointer-events-none absolute left-4 top-[4.6rem] text-[0.58rem] uppercase tracking-[0.24em] sm:left-8 ${scene === "INTRO" ? "text-[#2b2118]/60" : "text-cream/60"}`}>
          {CREDIT[scene]}
        </p>
      )}

      {oneShot && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-cream/10">
          <div
            className="h-full origin-left bg-gold transition-transform duration-200 ease-linear"
            style={{ transform: `scaleX(${journeyPct === undefined ? progress : (journeyPct + progress) / 3})` }}
          />
        </div>
      )}
      <div role="status" aria-live="polite" className={`pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 transition-opacity duration-300 ${transition === "loading" ? "opacity-100" : "opacity-0"}`}>
        <span className="loader" />
        <span className="sr-only">{transition === "loading" ? "Loading scene" : ""}</span>
      </div>

      <FloatingNav />
      <MenuOverlay />
    </main>
  );
}
