/**
 * Scene content. Every name and line below comes from SID Realtech's own published
 * material: the project page, its amenities gallery, or captions in the official film.
 * `source` says which, and is shown on screen.
 */

export interface Room {
  id: string;
  clip: string;
  name: string;
  line: string;
  source: string;
  image: string;
}

/** Rooms with an official render or film frame. Each has its own clip and camera move. */
export const ROOMS: Room[] = [
  { id: "living", clip: "c09-room-living", name: "Living Room", line: "A double-height lounge in warm stone and timber.", source: "Official interior render", image: "living-dining" },
  { id: "dining", clip: "c09-room-dining", name: "Dining Area", line: "A formal table set beneath the gallery level.", source: "Official interior render", image: "living-dining" },
  { id: "bedroom", clip: "c09-room-bedroom", name: "Master Bedroom", line: "Bedroom spaces, and a space simply to be.", source: "Official project film", image: "bedroom" },
  { id: "balcony", clip: "c09-room-balcony", name: "Balcony", line: "Open skies. Quiet mornings. All yours.", source: "Official project film", image: "balcony" },
  { id: "view", clip: "c09-room-view", name: "Window & View", line: "Full-height glazing onto the terrace.", source: "Official interior render", image: "living-dining" },
];

/** Rooms named in the brief for which SID Realtech has not released any visual. Shown, but locked. */
export const PENDING_ROOMS = ["Entrance Foyer", "Kitchen", "Additional Bedrooms", "Bathroom"] as const;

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
 * Illustrative lighting over the original render. "afternoon" is the render as published.
 * The others are colour grades only: no geometry, furniture or view is changed.
 */
export const TIMES: { id: TimeOfDay; label: string }[] = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "sunset", label: "Sunset" },
  { id: "evening", label: "Evening" },
];

export const img = (name: string, small = false) => `/assets/images/${name}${small ? "-sm" : ""}.webp`;
