export type SceneId =
  | "INTRO"
  | "CLOUD_FLIGHT"
  | "CITY_APPROACH"
  | "TOWER_REVEAL"
  | "BUILDING_EXPLORER"
  | "FLOOR_SELECTION"
  | "FACADE"
  | "FLOOR_FLY_IN"
  | "INTERIOR_TOUR"
  | "FLOOR_PLATE"
  | "UNIT_DETAILS"
  | "LIFESTYLE"
  | "LOCATION"
  | "ABOUT"
  | "CONTACT";

export type Variant = "desktop" | "mobile";
/** video: full experience. poster: reduced motion / data saver, stills only. */
export type Mode = "video" | "poster";
export type TransitionState = "idle" | "loading" | "transitioning";
export type UnitId = "3bhk" | "4bhk";

export interface ClipSpec {
  /** File stem under /videos/{variant}/ and /assets/posters/. */
  id: string;
  loop: boolean;
  /** Crossfade length in seconds. 0 = matched cut (last frame of the previous clip equals this clip's first frame). */
  fade: number;
  /** Stage is dimmed behind an architectural panel. */
  dim?: boolean;
}
