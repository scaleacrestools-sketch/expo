import { img } from "@/lib/images";
import type { Project } from "./types";

/**
 * Work shown in SVEP's own photographs on svepindia.com. Titles are the names printed on the event branding in
 * those photographs. Dates, venues, client roles and outcomes are left out unless SVEP published them.
 */
export const projects: Project[] = [
  {
    slug: "fmc-surge-conference",
    title: "FMC Surge Conference",
    category: "Conference",
    overview: [
      "A conference staged in a hotel ballroom under the \"Surge\" theme, with a wide LED stage set, angled chevron scenery and a truss-mounted lighting rig over a seated audience.",
      "SVEP features this stage in its showcase of conference events.",
    ],
    facts: [{ label: "Format", value: "Conference" }],
    services: ["Seminars & Conferences", "Audiovisual & technology", "Stage production"],
    hero: img("hero/conference-stage", "The Surge conference stage: LED screens, chevron scenery and a presenter facing the audience"),
    images: [],
    layout: "wide",
  },
  {
    slug: "busy-partner-connect-2020",
    title: "BUSY Partner Connect 2020",
    category: "Partner meet",
    overview: [
      "A partner conference with a full stage programme for an audience seated at banquet rounds, ending with a group photograph of the partner network in front of the event set.",
    ],
    facts: [{ label: "Format", value: "Partner conference" }, { label: "Year", value: "2020" }],
    services: ["Corporate Event Management", "MICE", "Stage production"],
    hero: img("gallery/busy-partner-connect-stage", "A presenter on the BUSY Partner Connect 2020 stage addressing seated partners"),
    images: [img("gallery/busy-partner-connect-group", "Partners in matching white shirts posing for a group photograph in front of the stage")],
    layout: "split-left",
  },
  {
    slug: "rotary-district-3012-thanksgiving-ceremony",
    title: "District 3012 Thanksgiving Ceremony",
    category: "Ceremony",
    overview: [
      "A Rotary District 3012 thanksgiving ceremony with a welcome stage, LED backdrop and floral stage dressing, closing with the district team on stage.",
    ],
    facts: [{ label: "Format", value: "Ceremony" }],
    services: ["Award ceremonies", "Stage production"],
    hero: img("gallery/rotary-district-3012-ceremony", "District 3012 office bearers in a line on a stage with a welcome LED backdrop"),
    images: [],
    layout: "split-right",
  },
  {
    slug: "mp-products-ceremony",
    title: "M.P. Products",
    category: "Brand event",
    overview: [
      "A branded event opened with a traditional lamp-lighting ceremony, led by an anchor in front of M.P. Products stage branding.",
    ],
    facts: [{ label: "Format", value: "Brand event" }],
    services: ["Brand Promotion", "Anchoring", "Stage branding"],
    hero: img("gallery/mp-products-lamp-lighting", "Guests lighting a ceremonial lamp in front of M.P. Products branding"),
    images: [],
    layout: "split-left",
  },
  {
    slug: "smart-franchise-expo-noida-2024",
    title: "Smart Franchise Expo, Noida 2024",
    category: "Exhibition",
    overview: [
      "Smart Franchise Expo is an exhibition organised by Smart Vision Event & Promotions to bring franchise brands and investors together under one roof. Its 2024 show in Noida was promoted under the line \"Exhibit · Connect · Grow\", with stalls offered to franchise brands.",
    ],
    facts: [{ label: "Organiser", value: "Smart Vision Event & Promotions" }, { label: "City", value: "Noida" }, { label: "Year", value: "2024" }],
    services: ["Exhibition Management", "Stall sales", "Visitor promotion"],
    hero: img("events/smart-franchise-expo-noida-2024", "Smart Franchise Expo Noida 2024 announcement: Exhibit, Connect, Grow"),
    images: [],
    layout: "wide",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const projectCategories = Array.from(new Set(projects.map((p) => p.category)));
