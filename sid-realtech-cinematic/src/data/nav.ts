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
  { label: "Explore Tower", href: "/#explore", scene: "BUILDING_EXPLORER", note: "Pick your floor" },
  { label: "Virtual Tour", href: "/#tour", scene: "INTERIOR_TOUR", note: "Nine rooms in 360°" },
  { label: "Floor Plans", href: "/#plans", scene: "FLOOR_PLATE", note: "Interactive explorer" },
  { label: "Lifestyle", href: "/#lifestyle", scene: "LIFESTYLE", note: "Cinematic amenities" },
  { label: "Location", href: "/location", note: "Map & directions" },
];

export const INFORMATION: NavItem[] = [
  { label: "Residences", href: "/residences" },
  { label: "Amenities", href: "/amenities" },
  { label: "Clubhouse", href: "/clubhouse" },
  { label: "Wellness Sanctuary", href: "/wellness" },
  { label: "Connectivity", href: "/connectivity" },
  { label: "Project Specifications", href: "/specifications" },
  { label: "Gallery", href: "/gallery" },
  { label: "About SID Realtech", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Book a Visit", href: "/contact#book" },
  { label: "Request Brochure", href: "/contact#brochure" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Legal Disclaimer", href: "/disclaimer" },
];

/** Short labels for the desktop bar. */
export const BAR: NavItem[] = [
  { label: "Tower", href: "/#explore", scene: "BUILDING_EXPLORER" },
  { label: "360° Tour", href: "/#tour", scene: "INTERIOR_TOUR" },
  { label: "Floor Plans", href: "/#plans", scene: "FLOOR_PLATE" },
  { label: "Lifestyle", href: "/#lifestyle", scene: "LIFESTYLE" },
  { label: "Location", href: "/location" },
];
