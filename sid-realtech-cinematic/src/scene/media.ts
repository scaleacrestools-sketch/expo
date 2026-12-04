import { AMENITIES, ARRIVAL_ROOM } from "./content";
import { levelByNumber } from "./floors";
import type { ClipSpec, SceneId, Variant } from "./types";

export interface MediaState {
  scene: SceneId;
  level: number | null;
  room: number;
  roomPhase: "arrival" | "loop";
  amenity: number;
}

const flyClip = (level: number | null) => `c07-flyin-z${levelByNumber(level)?.zone ?? 3}`;

/** Which clip the stage shows for a given state. */
export function clipFor(s: MediaState): ClipSpec {
  switch (s.scene) {
    case "INTRO":
      return { id: "c01-cloud-opening", loop: true, fade: 1.2 };
    case "CLOUD_FLIGHT":
      return { id: "c02-cloud-flight", loop: false, fade: 0.9 };
    case "CITY_APPROACH":
      return { id: "c03-aerial-approach", loop: false, fade: 0 };
    case "TOWER_REVEAL":
      return { id: "c04-tower-reveal", loop: false, fade: 0 };
    case "BUILDING_EXPLORER":
    case "FLOOR_SELECTION":
      return { id: "c05-building-idle", loop: true, fade: 0.9 };
    case "FACADE":
      return { id: "c06-building-closeup", loop: false, fade: 1.0 };
    case "FLOOR_FLY_IN":
      return { id: flyClip(s.level), loop: false, fade: 0.25 };
    case "INTERIOR_TOUR":
      if (s.room === ARRIVAL_ROOM && s.roomPhase === "arrival") return { id: "c08-interior-arrival", loop: false, fade: 0 };
      // The 360° panorama is drawn above the stage; this clip only sits behind it while it loads.
      return { id: "c09-room-living", loop: true, fade: 0.9 };
    case "FLOOR_PLATE":
    case "UNIT_DETAILS":
      return { id: "c05-building-idle", loop: true, fade: 0.9, dim: true };
    case "LIFESTYLE":
      return { id: AMENITIES[s.amenity].clip, loop: true, fade: 1.0 };
    case "LOCATION":
      return { id: "c11-location-aerial", loop: true, fade: 1.0 };
    case "ABOUT":
      return { id: "c13-about-street", loop: true, fade: 1.0 };
    case "CONTACT":
      return { id: "c12-closing-evening", loop: true, fade: 1.0 };
  }
}

/** Matched cuts: the previous clip's last frame equals the next clip's first frame. */
const CUT_AFTER: Record<string, string> = {
  "c03-aerial-approach": "c02-cloud-flight",
  "c04-tower-reveal": "c03-aerial-approach",
  "c05-building-idle": "c04-tower-reveal",
  "c08-interior-arrival": "c07-flyin",
  "c09-room-living": "c08-interior-arrival",
};
export function fadeBetween(from: string | null, to: ClipSpec) {
  if (from && CUT_AFTER[to.id] && from.startsWith(CUT_AFTER[to.id])) return 0;
  return to.fade || 0.6;
}

/** The clip most likely to be needed next; it is preloaded into the idle video layer. */
export function predictNext(s: MediaState): string | null {
  switch (s.scene) {
    case "INTRO":
      return "c02-cloud-flight";
    case "CLOUD_FLIGHT":
      return "c03-aerial-approach";
    case "CITY_APPROACH":
      return "c04-tower-reveal";
    case "TOWER_REVEAL":
      return "c05-building-idle";
    case "BUILDING_EXPLORER":
    case "FLOOR_SELECTION":
      return flyClip(s.level);
    case "FLOOR_FLY_IN":
      return "c08-interior-arrival";
    case "INTERIOR_TOUR":
      return "c09-room-living";
    case "LIFESTYLE":
      return AMENITIES[(s.amenity + 1) % AMENITIES.length].clip;
    default:
      return "c05-building-idle";
  }
}

export const videoSrc = (id: string, v: Variant) => `/videos/${v}/${id}.mp4`;
export const posterSrc = (id: string, v: Variant, end = false) => `/assets/posters/${id}-${v}${end ? "-end" : ""}.webp`;
