import type { ImageKey } from "@/lib/types";

/**
 * Original imagery created for this project (AI-generated concept visuals — see
 * docs/image-asset-manifest.md). They are illustrative and are never presented as
 * photographs of a previous edition or of a confirmed venue.
 */
export const images: Record<ImageKey, { src: string; alt: string; w: number; h: number }> = {
  hero: { src: "/images/hero.webp", alt: "Concept visual: parents and children speaking with a school admission counsellor at an exhibition booth in a hotel convention hall", w: 1344, h: 752 },
  agraHero: { src: "/images/agra-hero.webp", alt: "Concept visual: a family walking into a school admission exhibition hall lined with stalls", w: 1344, h: 752 },
  counselling: { src: "/images/counselling.webp", alt: "Concept visual: parents and their daughter discussing admissions with a school counsellor", w: 1168, h: 880 },
  exhibitorStall: { src: "/images/exhibitor-stall.webp", alt: "Concept visual: school representatives greeting a visiting family at an exhibition stall", w: 1168, h: 880 },
  daySchool: { src: "/images/day-school.webp", alt: "Concept visual: students in uniform walking through a landscaped day school campus", w: 1168, h: 880 },
  boardingSchool: { src: "/images/boarding-school.webp", alt: "Concept visual: a residential school campus with academic buildings and playing fields", w: 1168, h: 880 },
  preschool: { src: "/images/preschool.webp", alt: "Concept visual: young children learning through play in a bright preschool classroom", w: 1168, h: 880 },
  hostel: { src: "/images/hostel.webp", alt: "Concept visual: a tidy student hostel room with beds and study desks", w: 1168, h: 880 },
  carnivalGames: { src: "/images/carnival-games.webp", alt: "Concept visual: children playing ring toss at an indoor kids carnival as parents look on", w: 1168, h: 880 },
  drawing: { src: "/images/drawing-competition.webp", alt: "Concept visual: children drawing at long tables during a drawing competition", w: 1168, h: 880 },
  creative: { src: "/images/creative-activities.webp", alt: "Concept visual: children making paper and clay crafts with a facilitator", w: 1168, h: 880 },
  talentShow: { src: "/images/talent-show.webp", alt: "Concept visual: a child performing on stage at a kids' talent show", w: 1168, h: 880 },
  familyFun: { src: "/images/family-entertainment.webp", alt: "Concept visual: families laughing together at a carnival performance", w: 1344, h: 752 },
  networking: { src: "/images/networking-lunch.webp", alt: "Concept visual: school principals and education leaders talking at a networking lunch", w: 1344, h: 752 },
  awards: { src: "/images/awards-trophy.webp", alt: "Concept visual: a gold trophy on a navy pedestal", w: 880, h: 1168 },
  sponsorship: { src: "/images/sponsorship-edtech.webp", alt: "Concept visual: a brand representative demonstrating an interactive classroom display to teachers", w: 1344, h: 752 },
  cityAgra: { src: "/images/city-agra.webp", alt: "Illustrative city visual: the Taj Mahal in Agra at sunrise", w: 880, h: 1168 },
  cityDelhi: { src: "/images/city-delhi.webp", alt: "Illustrative city visual: India Gate in New Delhi", w: 880, h: 1168 },
  cityGurugram: { src: "/images/city-gurugram.webp", alt: "Illustrative city visual: office towers in Gurugram", w: 880, h: 1168 },
  cityGhaziabad: { src: "/images/city-ghaziabad.webp", alt: "Illustrative city visual: a residential skyline with an elevated metro line in Ghaziabad", w: 880, h: 1168 },
  cityLucknow: { src: "/images/city-lucknow.webp", alt: "Illustrative city visual: the Rumi Darwaza gateway in Lucknow", w: 880, h: 1168 },
  cityAhmedabad: { src: "/images/city-ahmedabad.webp", alt: "Illustrative city visual: the Sabarmati Riverfront in Ahmedabad", w: 880, h: 1168 },
};
