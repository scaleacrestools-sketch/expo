/**
 * Scene content. Every name and line below comes from SID Realtech's own published
 * material: the project page, its amenities gallery, or captions in the official film.
 * `source` says which, and is shown on screen.
 */

import PANO from "./panoramas.json";

export interface Hotspot {
  /** Room id this hotspot leads to. */
  to: string;
  label: string;
  /** Direction of the hotspot inside the panorama, in degrees. Yaw 0 is the room's default view. */
  yaw: number;
  pitch: number;
}

export interface Room {
  id: string;
  name: string;
  line: string;
  /**
   * official: an official SID Realtech visual, projected into the forward view and continued with an illustrative 3D surround.
   * concept: a fully illustrative 3D concept room. Not an approved render and not a verified layout.
   */
  kind: "official" | "concept";
  source: string;
  /** Default viewing direction (degrees). */
  yaw: number;
  hotspots: Hotspot[];
  /** Still used on the Residences page. */
  image?: string;
  /** Position on the conceptual navigation diagram: x, y, w, h in diagram units, and how the room is turned on it. */
  plan: { x: number; y: number; w: number; h: number; rot: number };
}

type PanoMeta = Record<string, { yaw: number; hot: Hotspot[] }>;
const P = PANO as unknown as PanoMeta;
const OFFICIAL_RENDER = "Forward view: official interior render. Surroundings: illustrative 3D extension";
const OFFICIAL_FILM = "Forward view: frame from the official project film. Surroundings: illustrative 3D extension";
const CONCEPT = "Illustrative 3D concept room. Not an approved render or a verified layout";

const room = (id: string, name: string, line: string, kind: Room["kind"], source: string, plan: Room["plan"], image?: string): Room => ({
  id, name, line, kind, source, plan, image, yaw: P[id].yaw, hotspots: P[id].hot,
});

/** The representative residence, room by room. Each room is a true 360° panorama in four lighting states. */
export const ROOMS: Room[] = [
  room("foyer", "Entrance Foyer", "An arrival space in timber and stone, opening to the living room.", "concept", CONCEPT, { x: 150, y: 150, w: 110, h: 90, rot: 0 }),
  room("living", "Living Room", "A double-height lounge in warm stone and timber.", "official", OFFICIAL_RENDER, { x: 150, y: 20, w: 230, h: 130, rot: 0 }, "living-dining"),
  room("dining", "Dining", "A formal table beside the living room.", "concept", CONCEPT, { x: 20, y: 20, w: 130, h: 130, rot: 0 }),
  room("kitchen", "Kitchen", "A galley kitchen with an island, off the dining room.", "concept", CONCEPT, { x: 20, y: 150, w: 130, h: 90, rot: 180 }),
  room("corridor", "Corridor", "The passage from the foyer to the bedrooms.", "concept", CONCEPT, { x: 260, y: 150, w: 200, h: 50, rot: 90 }),
  room("bedroom", "Master Bedroom", "Bedroom spaces, and a space simply to be.", "official", OFFICIAL_FILM, { x: 260, y: 200, w: 130, h: 110, rot: 180 }, "bedroom"),
  room("bathroom", "Bathroom", "A stone-lined bathroom off the master bedroom.", "concept", CONCEPT, { x: 390, y: 200, w: 70, h: 110, rot: 180 }),
  room("bedroom2", "Bedroom 2", "A second bedroom at the end of the corridor.", "concept", CONCEPT, { x: 460, y: 150, w: 120, h: 160, rot: 90 }),
  room("balcony", "Balcony", "Open skies. Quiet mornings. All yours.", "official", OFFICIAL_FILM, { x: 380, y: 20, w: 90, h: 130, rot: 90 }, "balcony"),
];
export const ROOM_INDEX = Object.fromEntries(ROOMS.map((r, i) => [r.id, i])) as Record<string, number>;
/** Where the fly-in lands. */
export const ARRIVAL_ROOM = ROOM_INDEX.living;

export const panoSrc = (roomId: string, time: TimeOfDay, small: boolean) => `/panoramas/${small ? "mobile" : "desktop"}/${roomId}-${time}.jpg`;

export interface Amenity {
  id: string;
  clip: string;
  name: string;
  line: string;
  source: string;
  image: string;
  group: "Clubhouse & Social" | "Wellness" | "Arrival & Everyday";
}

export const AMENITIES: Amenity[] = [
  { id: "clubhouse", clip: "c10-amenity-clubhouse", name: "Clubhouse", line: "A dedicated 10,000 sq ft clubhouse: ample room for relaxation and recreation.", source: "Official project film", image: "clubhouse", group: "Clubhouse & Social" },
  { id: "partyhall", clip: "c10-amenity-partyhall", name: "Party Hall", line: "And when evening calls, you're already home.", source: "Official project film", image: "party-hall", group: "Clubhouse & Social" },
  { id: "dining", clip: "c10-amenity-dining", name: "Dining Lounge", line: "An arched hall for long tables and slow evenings.", source: "Official amenity render", image: "dining-lounge", group: "Clubhouse & Social" },
  { id: "seniors", clip: "c10-amenity-seniors", name: "Senior Citizens' Lounge", line: "A place to gather, as shown in the project's amenities gallery.", source: "Image from the official amenities gallery (stock-style photograph; client to confirm it represents the project)", image: "seniors-lounge", group: "Clubhouse & Social" },
  { id: "meditation", clip: "c10-amenity-meditation", name: "Meditation Centre", line: "A space to breathe.", source: "Official project film (lifestyle footage; client to confirm the setting)", image: "meditation", group: "Wellness" },
  { id: "yoga", clip: "c10-amenity-yoga", name: "Yoga Area", line: "A space to restore.", source: "Official project film (lifestyle footage; client to confirm the setting)", image: "yoga-area", group: "Wellness" },
  { id: "gym", clip: "c10-amenity-gym", name: "Gymnasium", line: "As shown in the project's amenities gallery.", source: "Image from the official amenities gallery (stock-style photograph; client to confirm it represents the project)", image: "gym", group: "Wellness" },
  { id: "lobby", clip: "c10-amenity-lobby-lounge", name: "Grand Lobby", line: "A double-height arrival, set in stone and light.", source: "Official render", image: "grand-lobby", group: "Arrival & Everyday" },
  { id: "lobby-walk", clip: "c10-amenity-lobby-walk", name: "Lobby Lounge", line: "Original walkthrough footage from the project film.", source: "Official project film", image: "lobby-lounge", group: "Arrival & Everyday" },
  { id: "retail", clip: "c10-amenity-retail", name: "Retail Arcade", line: "Arched retail frontage at the podium.", source: "Official amenity render", image: "retail-arcade", group: "Arrival & Everyday" },
  { id: "parking", clip: "c10-amenity-parking", name: "Parking Court", line: "As shown in the project's amenities gallery.", source: "Image from the official amenities gallery (stock-style photograph; client to confirm it represents the project)", image: "parking", group: "Arrival & Everyday" },
];

export const UNITS = [
  { id: "3bhk", type: "3 BHK", area: "2,200 sq. ft." },
  { id: "4bhk", type: "4 BHK", area: "3,200 sq. ft." },
] as const;

export type TimeOfDay = "morning" | "afternoon" | "sunset" | "evening";

/**
 * Illustrative lighting. Each room is rendered from the same viewpoint in four states.
 * Official visuals are shown as published in "afternoon" and colour-graded for the other three.
 */
export const TIMES: { id: TimeOfDay; label: string }[] = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "sunset", label: "Sunset" },
  { id: "evening", label: "Evening" },
];

export const img = (name: string, small = false) => `/assets/images/${name}${small ? "-sm" : ""}.webp`;
