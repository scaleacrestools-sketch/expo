import type { SceneId } from "@/scene/types";

export interface NavItem {
  label: string;
  href: string;
  /** On the cinematic page these switch scene in place instead of reloading. */
  scene?: SceneId;
  note?: string;
}

/** Every destination in the site. All are real routes or cinematic scenes; none are placeholders. */
export const EXPERIENCE: NavItem[] = [
  { label: "Home", href: "/", scene: "INTRO", note: "Cinematic opening" },
  { label: "Explore the Tower", href: "/#explore", scene: "BUILDING_EXPLORER", note: "Pick your floor" },
  { label: "Virtual Interior Tour", href: "/#tour", scene: "INTERIOR_TOUR", note: "Room by room" },
  { label: "Floor Plans", href: "/#plans", scene: "FLOOR_PLATE", note: "3 & 4 BHK" },
  { label: "Lifestyle & Amenities", href: "/#lifestyle", scene: "LIFESTYLE", note: "Clubhouse, wellness" },
  { label: "Location & Connectivity", href: "/location", note: "Map & directions" },
];

export const INFORMATION: NavItem[] = [
  { label: "Residences", href: "/residences" },
  { label: "Amenities Overview", href: "/amenities" },
  { label: "Project Specifications", href: "/specifications" },
  { label: "Gallery", href: "/gallery" },
  { label: "About SID Realtech", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Book a Visit", href: "/contact#book" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Legal Disclaimer", href: "/disclaimer" },
];

/** Short labels for the desktop bar. */
export const BAR: NavItem[] = [
  { label: "Tower", href: "/#explore", scene: "BUILDING_EXPLORER" },
  { label: "Interiors", href: "/#tour", scene: "INTERIOR_TOUR" },
  { label: "Floor Plans", href: "/#plans", scene: "FLOOR_PLATE" },
  { label: "Lifestyle", href: "/#lifestyle", scene: "LIFESTYLE" },
  { label: "Location", href: "/location" },
];
