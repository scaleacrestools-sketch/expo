/**
 * Scene content. Every label below is taken from SID Realtech's own published
 * material (website or the official project film); `source` says which.
 */
export const ROOMS = [
  { id: "living", clip: "c09-room-living", name: "Living & Dining", source: "Official interior render" },
  { id: "bedroom", clip: "c09-room-bedroom", name: "Bedroom", source: "Official project film" },
  { id: "balcony", clip: "c09-room-balcony", name: "Balcony View", source: "Official project film" },
] as const;

export const AMENITIES = [
  { id: "clubhouse", clip: "c10-amenity-clubhouse", name: "Clubhouse", line: "A dedicated 10,000 sq ft clubhouse.", source: "Official project film" },
  { id: "partyhall", clip: "c10-amenity-partyhall", name: "Party Hall", line: "A hall for the occasions worth gathering for.", source: "Official project film" },
  { id: "lobby", clip: "c10-amenity-lobby-lounge", name: "Grand Lobby", line: "A double-height arrival, set in stone and light.", source: "Official render" },
  { id: "lobby-walk", clip: "c10-amenity-lobby-walk", name: "Lobby Lounge", line: "Original walkthrough footage from the project film.", source: "Official project film" },
  { id: "dining", clip: "c10-amenity-dining", name: "Dining Lounge", line: "An arched hall for long tables and slow evenings.", source: "Official amenity render" },
  { id: "retail", clip: "c10-amenity-retail", name: "Retail Arcade", line: "Arched retail frontage at the podium.", source: "Official amenity render" },
] as const;

export const UNITS = [
  { id: "3bhk", type: "3 BHK", area: "2,200 sq. ft." },
  { id: "4bhk", type: "4 BHK", area: "3,200 sq. ft." },
] as const;
