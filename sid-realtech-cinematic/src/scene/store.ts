"use client";

import { create } from "zustand";
import { AMENITIES, ARRIVAL_ROOM, ROOMS, type TimeOfDay } from "./content";
import { LEVELS } from "./floors";
import type { Mode, SceneId, TransitionState, UnitId, Variant } from "./types";

/** The opening journey, in order. Everything after the reveal is driven by clicks. */
const JOURNEY: SceneId[] = ["INTRO", "CLOUD_FLIGHT", "CITY_APPROACH", "TOWER_REVEAL", "BUILDING_EXPLORER"];
const TOP = LEVELS[LEVELS.length - 1].n;

interface SceneState {
  scene: SceneId;
  /** Scene the stage is heading to while a transition is in flight. */
  targetScene: SceneId;
  /** Where "back" returns to from a secondary scene. */
  returnTo: SceneId;
  transition: TransitionState;
  /** 0..1 progress through the current one-shot clip. */
  progress: number;
  level: number | null;
  hoverLevel: number | null;
  unit: UnitId | null;
  /** Residence picked on the demonstration floor plate (1-4). */
  residence: number | null;
  room: number;
  /** Direction to face on entering the room; null = the room's default view. */
  roomYaw: number | null;
  /** Full view: header and panel hidden so only the panorama and its controls remain. */
  immersive: boolean;
  roomPhase: "arrival" | "loop";
  amenity: number;
  variant: Variant | null;
  mode: Mode;
  /** Letterbox instead of crop on very wide or squarish screens so the whole tower stays in frame. */
  contain: boolean;
  menuOpen: boolean;
  /** The flight is paused by the visitor. */
  paused: boolean;
  /** Illustrative lighting inside the residence. "afternoon" = the render as published. */
  timeOfDay: TimeOfDay;
  /** Information panel: open, minimised to its header, or hidden behind a small reopen button. */
  sheet: "open" | "mini" | "closed";

  setDevice: (d: { variant: Variant; mode: Mode; contain: boolean }) => void;
  setTransition: (t: TransitionState) => void;
  setProgress: (p: number) => void;
  setMenu: (open: boolean) => void;
  togglePaused: () => void;
  go: (scene: SceneId) => void;
  start: () => void;
  skipIntro: () => void;
  forward: () => void;
  backward: () => void;
  back: () => void;
  clipEnded: (clipId: string) => void;
  selectLevel: (n: number | null) => void;
  hover: (n: number | null) => void;
  stepLevel: (d: 1 | -1) => void;
  exploreResidence: () => void;
  setRoom: (i: number, yaw?: number | null) => void;
  setImmersive: (on: boolean) => void;
  setAmenity: (i: number) => void;
  selectUnit: (u: UnitId | null) => void;
  setResidence: (n: number | null) => void;
  setTime: (t: TimeOfDay) => void;
  setSheet: (s: "open" | "mini" | "closed") => void;
  openPlans: (from: SceneId) => void;
}

const SECONDARY: SceneId[] = ["LIFESTYLE", "LOCATION", "ABOUT", "CONTACT"];
const wrap = (i: number, n: number) => ((i % n) + n) % n;

export const useScene = create<SceneState>((set, get) => ({
  scene: "INTRO",
  targetScene: "INTRO",
  returnTo: "BUILDING_EXPLORER",
  transition: "idle",
  progress: 0,
  level: null,
  hoverLevel: null,
  unit: null,
  residence: null,
  room: ARRIVAL_ROOM,
  roomYaw: null,
  immersive: false,
  roomPhase: "loop",
  amenity: 0,
  variant: null,
  mode: "video",
  contain: false,
  menuOpen: false,
  paused: false,
  timeOfDay: "afternoon",
  sheet: "open",

  setDevice: (d) => set(d),
  setTransition: (transition) => set({ transition }),
  setProgress: (progress) => set({ progress }),
  setMenu: (menuOpen) => set({ menuOpen }),
  togglePaused: () => set((s) => ({ paused: !s.paused })),

  go: (scene) => {
    const s = get();
    if (scene === s.scene) return set({ menuOpen: false });
    const patch: Partial<SceneState> = { scene, targetScene: scene, progress: 0, menuOpen: false, hoverLevel: null, sheet: "open", immersive: false, paused: false };
    if (SECONDARY.includes(scene) && !SECONDARY.includes(s.scene)) {
      patch.returnTo = JOURNEY.includes(s.scene) || s.scene === "FLOOR_FLY_IN" || s.scene === "FACADE" ? "BUILDING_EXPLORER" : s.scene;
    }
    if (scene === "BUILDING_EXPLORER") patch.scene = patch.targetScene = s.level ? "FLOOR_SELECTION" : "BUILDING_EXPLORER";
    if (scene === "INTERIOR_TOUR") patch.roomPhase = "loop";
    if (scene === "FLOOR_PLATE") patch.unit = null;
    if (scene === "FLOOR_PLATE" && (s.scene === "INTERIOR_TOUR")) patch.returnTo = "INTERIOR_TOUR";
    if (scene === "INTRO") Object.assign(patch, { level: null, unit: null, room: ARRIVAL_ROOM, roomYaw: null });
    set(patch);
  },

  start: () => {
    // Reduced motion / data saver: no flight, go straight to the building.
    if (get().mode === "poster") return get().go("BUILDING_EXPLORER");
    get().go("CLOUD_FLIGHT");
  },
  skipIntro: () => get().go("BUILDING_EXPLORER"),

  forward: () => {
    const s = get();
    const i = JOURNEY.indexOf(s.scene);
    if (s.scene === "INTRO") return s.start();
    if (i > 0 && i < JOURNEY.length - 1) return s.go(JOURNEY[i + 1]);
    if (s.scene === "BUILDING_EXPLORER" || s.scene === "FLOOR_SELECTION") return s.stepLevel(-1);
    if (s.scene === "INTERIOR_TOUR") return s.setRoom(s.room + 1);
    if (s.scene === "LIFESTYLE") return s.setAmenity(s.amenity + 1);
  },
  backward: () => {
    const s = get();
    if (s.scene === "BUILDING_EXPLORER" || s.scene === "FLOOR_SELECTION") return s.stepLevel(1);
    if (s.scene === "INTERIOR_TOUR") return s.setRoom(s.room - 1);
    if (s.scene === "LIFESTYLE") return s.setAmenity(s.amenity - 1);
  },

  back: () => {
    const s = get();
    if (s.menuOpen) return set({ menuOpen: false });
    if (s.immersive) return set({ immersive: false });
    switch (s.scene) {
      case "UNIT_DETAILS":
        return s.go("FLOOR_PLATE");
      case "FLOOR_PLATE":
        return s.go(s.returnTo === "INTERIOR_TOUR" ? "INTERIOR_TOUR" : "BUILDING_EXPLORER");
      case "FLOOR_SELECTION":
        return set({ level: null, scene: "BUILDING_EXPLORER", targetScene: "BUILDING_EXPLORER" });
      case "INTERIOR_TOUR":
      case "FACADE":
      case "FLOOR_FLY_IN":
        return s.go("BUILDING_EXPLORER");
      case "LIFESTYLE":
      case "LOCATION":
      case "ABOUT":
      case "CONTACT":
        return s.go(s.returnTo);
      case "CLOUD_FLIGHT":
      case "CITY_APPROACH":
      case "TOWER_REVEAL":
        return s.go("INTRO");
    }
  },

  clipEnded: (clipId) => {
    const s = get();
    if (clipId === "c02-cloud-flight" && s.scene === "CLOUD_FLIGHT") return s.go("CITY_APPROACH");
    if (clipId === "c03-aerial-approach" && s.scene === "CITY_APPROACH") return s.go("TOWER_REVEAL");
    if (clipId === "c04-tower-reveal" && s.scene === "TOWER_REVEAL") return s.go("BUILDING_EXPLORER");
    if (clipId.startsWith("c07-flyin") && s.scene === "FLOOR_FLY_IN") {
      return set({ scene: "INTERIOR_TOUR", targetScene: "INTERIOR_TOUR", room: ARRIVAL_ROOM, roomYaw: null, roomPhase: "arrival", progress: 0 });
    }
    if (clipId === "c08-interior-arrival" && s.scene === "INTERIOR_TOUR") return set({ roomPhase: "loop" });
  },

  selectLevel: (n) =>
    set((s) =>
      s.scene === "BUILDING_EXPLORER" || s.scene === "FLOOR_SELECTION"
        ? { level: n, scene: n ? "FLOOR_SELECTION" : "BUILDING_EXPLORER", targetScene: n ? "FLOOR_SELECTION" : "BUILDING_EXPLORER" }
        : { level: n },
    ),
  hover: (hoverLevel) => set({ hoverLevel }),
  stepLevel: (d) => {
    const { level, selectLevel } = get();
    selectLevel(level === null ? (d === 1 ? 1 : TOP) : Math.min(TOP, Math.max(1, level + d)));
  },
  exploreResidence: () => {
    const s = get();
    if (!s.level) return;
    set({ scene: "FLOOR_FLY_IN", targetScene: "FLOOR_FLY_IN", progress: 0, room: ARRIVAL_ROOM, roomYaw: null, hoverLevel: null });
  },
  setRoom: (i, yaw = null) => set({ room: wrap(i, ROOMS.length), roomYaw: yaw, roomPhase: "loop" }),
  setImmersive: (immersive) => set({ immersive }),
  setAmenity: (i) => set({ amenity: wrap(i, AMENITIES.length) }),
  selectUnit: (unit) => set({ unit, sheet: "open", scene: unit ? "UNIT_DETAILS" : "FLOOR_PLATE", targetScene: unit ? "UNIT_DETAILS" : "FLOOR_PLATE" }),
  setResidence: (residence) => set({ residence }),
  setTime: (timeOfDay) => set({ timeOfDay }),
  setSheet: (sheet) => set({ sheet }),
  openPlans: (from) => {
    set({ returnTo: from === "INTERIOR_TOUR" ? "INTERIOR_TOUR" : "BUILDING_EXPLORER" });
    get().go("FLOOR_PLATE");
  },
}));
