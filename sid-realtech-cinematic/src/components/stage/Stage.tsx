"use client";

import { LifestyleOverlay, LocationOverlay } from "@/components/overlays/SecondaryOverlays";
import { ExplorerOverlay, FacadeOverlay } from "@/components/overlays/ExplorerOverlay";
import { FloorPlateOverlay, UnitOverlay } from "@/components/overlays/PlanOverlays";
import { FlightOverlay, IntroOverlay } from "@/components/overlays/JourneyOverlays";
import { InteriorOverlay } from "@/components/overlays/InteriorOverlay";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { SiteHeader } from "@/components/nav/SiteHeader";
import { useScene } from "@/scene/store";
import type { SceneId } from "@/scene/types";
import { useStageInput } from "./useStageInput";
import { VideoEngine } from "./VideoEngine";
import { PanoramaViewer } from "@/components/pano/PanoramaViewer";

const CREDIT: Partial<Record<SceneId, string>> = {
  INTRO: "Illustrative sky sequence",
  CLOUD_FLIGHT: "Illustrative sky sequence",
  CITY_APPROACH: "Artist's impression · illustrative approach",
  TOWER_REVEAL: "Artist's impression",
  BUILDING_EXPLORER: "Artist's impression · concept floor preview",
  FLOOR_SELECTION: "Artist's impression · concept floor preview",
  FACADE: "Artist's impression",
  FLOOR_FLY_IN: "Illustrative transition",
  LIFESTYLE: "Artist's impression",
  LOCATION: "Artist's impression · not a survey view",
};

/** Overlays that should not remount when the scene changes within the group. */
const overlayKey = (s: SceneId) => (s === "FLOOR_SELECTION" ? "BUILDING_EXPLORER" : s);

/** The single persistent 100dvh viewport. Scenes change inside it; the page never scrolls. */
export function Stage() {
  useStageInput();
  const scene = useScene((s) => s.scene);
  const transition = useScene((s) => s.transition);
  const progress = useScene((s) => s.progress);
  const roomPhase = useScene((s) => s.roomPhase);
  const immersive = useScene((s) => s.immersive);
  const go = useScene((s) => s.go);
  const menuOpen = useScene((s) => s.menuOpen);
  const setMenu = useScene((s) => s.setMenu);
  const { open } = useEnquiry();
  const dim = scene === "FLOOR_PLATE" || scene === "UNIT_DETAILS";
  const tour = scene === "INTERIOR_TOUR";
  /** Mounted from the fly-in onwards so the first panorama is ready before the camera arrives. */
  const panoMounted = tour || scene === "FLOOR_FLY_IN" || scene === "FLOOR_PLATE" || scene === "UNIT_DETAILS";
  const oneShot = ["CLOUD_FLIGHT", "CITY_APPROACH", "TOWER_REVEAL", "FLOOR_FLY_IN", "FACADE"].includes(scene);
  const journeyPct = { CLOUD_FLIGHT: 0, CITY_APPROACH: 1, TOWER_REVEAL: 2 }[scene as string];

  return (
    <main id="stage" data-scene={scene} data-transition={transition} data-immersive={immersive} className="fixed inset-0 h-[100dvh] w-screen select-none overflow-hidden bg-ink text-cream">
      <div className="absolute inset-0">
        <VideoEngine />
      </div>
      {panoMounted && <PanoramaViewer active={tour && roomPhase === "loop"} />}
      <div aria-hidden className={`stage-shade pointer-events-none absolute inset-0 ${scene === "INTRO" || tour ? "opacity-0" : "opacity-100"}`} />
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-ink/80 backdrop-blur-md transition-opacity duration-700 ${dim ? "opacity-100" : "opacity-0"}`} />

      <div key={overlayKey(scene)} className={`overlay-in absolute inset-0 ${tour ? "pointer-events-none" : ""}`}>
        {scene === "INTRO" && <IntroOverlay />}
        {(scene === "CLOUD_FLIGHT" || scene === "CITY_APPROACH" || scene === "TOWER_REVEAL") && <FlightOverlay scene={scene} />}
        {(scene === "BUILDING_EXPLORER" || scene === "FLOOR_SELECTION") && <ExplorerOverlay />}
        {scene === "FACADE" && <FacadeOverlay />}
        {scene === "INTERIOR_TOUR" && <InteriorOverlay />}
        {scene === "FLOOR_PLATE" && <FloorPlateOverlay />}
        {scene === "UNIT_DETAILS" && <UnitOverlay />}
        {scene === "LIFESTYLE" && <LifestyleOverlay />}
        {scene === "LOCATION" && <LocationOverlay />}
      </div>

      {CREDIT[scene] && !immersive && (
        <p className={`pointer-events-none absolute left-3 top-[max(4.6rem,calc(env(safe-area-inset-top)+4.2rem))] [@media(orientation:landscape)_and_(max-height:500px)]:left-auto [@media(orientation:landscape)_and_(max-height:500px)]:right-3 rounded-full px-3 py-1 text-xs font-medium sm:left-6 sm:top-[5.6rem] ${scene === "INTRO" ? "bg-white/60 text-[#1f1812]" : "bg-ink/70 text-cream"}`}>
          {CREDIT[scene]}
        </p>
      )}

      {oneShot && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-cream/15">
          <div className="h-full origin-left bg-gold-light transition-transform duration-200 ease-linear" style={{ transform: `scaleX(${journeyPct === undefined ? progress : (journeyPct + progress) / 3})` }} />
        </div>
      )}
      <div role="status" aria-live="polite" className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ${transition === "loading" ? "opacity-100" : "opacity-0"}`}>
        <span className="loader" />
        <span className="sr-only">{transition === "loading" ? "Loading scene" : ""}</span>
      </div>

      {!immersive && <SiteHeader onScene={go} scene={scene} onBook={open} menuOpen={menuOpen} setMenuOpen={setMenu} />}
    </main>
  );
}
