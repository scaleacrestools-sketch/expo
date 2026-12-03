/**
 * Cinematic scene definitions. Each scene owns one desktop and one mobile
 * video (rendered from original stills by scripts/render_scenes.py) and a set
 * of HTML captions revealed at points of the scene's scroll progress (0..1).
 */

export type CaptionAlign = "left" | "center" | "right";

export interface Caption {
  /** Scroll progress at which the caption is fully visible. */
  at: number;
  /** Scroll progress at which the caption starts leaving. 1 keeps it to the end. */
  until: number;
  eyebrow?: string;
  title?: string;
  body?: string;
  /** Larger statistic line, e.g. "58". */
  stat?: string;
  statLabel?: string;
  align?: CaptionAlign;
  /** Heading level used for the title. The opening scene uses h1. */
  level?: 1 | 2 | 3;
}

export interface Scene {
  id: string;
  /** Anchor id used by the navigation. */
  anchor: string;
  label: string;
  /** Scroll length of the scene in viewport heights. */
  length: number;
  /** Plain-language description of what the visual shows, for screen readers. */
  alt: string;
  /** Credit line shown in the corner: every visual is an official artistic impression. */
  credit: string;
  captions: Caption[];
}

export const scenes: Scene[] = [
  {
    id: "s01-opening",
    anchor: "top",
    label: "Opening",
    length: 2.2,
    alt: "Official aerial rendering of the Ellington 86 tower rising above Sector 86, Faridabad.",
    credit: "Aerial view · Artistic impression",
    captions: [
      {
        at: 0,
        until: 0.62,
        level: 1,
        eyebrow: "SID Realtech presents",
        title: "Ellington 86",
        body: "A Rare Address of Timeless Luxury.",
        statLabel: "Sector 86, Faridabad",
        align: "center",
      },
    ],
  },
  {
    id: "s02-reveal",
    anchor: "explore",
    label: "Explore Ellington 86",
    length: 3,
    alt: "Official daytime rendering of the single Neo-Classical Ellington 86 tower.",
    credit: "Tower elevation · Artistic impression",
    captions: [
      { at: 0.1, until: 0.28, stat: "58", statLabel: "Exclusive Residences", align: "left" },
      { at: 0.37, until: 0.5, stat: "01", statLabel: "Single Landmark Tower", align: "right" },
      { at: 0.59, until: 0.72, eyebrow: "Architecture", title: "Neo-Classical", align: "left", level: 2 },
      { at: 0.81, until: 0.97, stat: "17", statLabel: "Storeys", align: "right" },
    ],
  },
  {
    id: "s03-architecture",
    anchor: "architecture",
    label: "Architecture",
    length: 3,
    alt: "Official evening rendering of the tower's arched podium, then a daytime view of the podium at street level.",
    credit: "Podium & facade · Artistic impression",
    captions: [
      {
        at: 0.08,
        until: 0.4,
        eyebrow: "Architecture",
        title: "Classical proportion, composed for the skyline.",
        body: "A landmark residential tower where Neo-classical architecture and MIVAN construction technology come together.",
        align: "left",
        level: 2,
      },
      { at: 0.5, until: 0.7, stat: "MIVAN", statLabel: "Construction technology", align: "right" },
      { at: 0.79, until: 0.97, stat: "45 m + 24 m", statLabel: "Two premium road frontages", align: "left" },
    ],
  },
  {
    id: "s04-enter",
    anchor: "enter",
    label: "Enter",
    length: 2.2,
    alt: "Official rendering of the double-height lobby with chandeliers and lounge seating.",
    credit: "Lobby · Artistic impression",
    captions: [
      {
        at: 0.15,
        until: 0.9,
        eyebrow: "Enter the residence",
        title: "Thoughtfully Crafted. Exceptionally Refined.",
        align: "center",
        level: 2,
      },
    ],
  },
  {
    id: "s05-interior",
    anchor: "residences",
    label: "Residences",
    length: 2.6,
    alt: "Official interior rendering of a living and dining space with floor-to-ceiling glazing.",
    credit: "Interior · Artistic impression",
    captions: [
      {
        at: 0.1,
        until: 0.5,
        eyebrow: "Residences",
        title: "Space, light and the art of refined living.",
        body: "Each residence is designed with meticulous attention to craft and space.",
        align: "left",
        level: 2,
      },
      { at: 0.6, until: 0.95, stat: "4", statLabel: "Residences per floor", align: "right" },
    ],
  },
  {
    id: "s06-lifestyle",
    anchor: "lifestyle",
    label: "Lifestyle",
    length: 3,
    alt: "Official renderings of a common hall and the arched podium arcade.",
    credit: "Common areas · Artistic impression",
    captions: [
      {
        at: 0.06,
        until: 0.32,
        eyebrow: "Lifestyle",
        title: "A World of Luxury — Reserved for the Few",
        align: "left",
        level: 2,
      },
      { at: 0.41, until: 0.62, stat: "10,000 sq ft", statLabel: "Private clubhouse", align: "right" },
      { at: 0.71, until: 0.97, stat: "17th floor", statLabel: "Wellness sanctuary at the top of the tower", align: "left" },
    ],
  },
  {
    id: "s07-location",
    anchor: "location",
    label: "Location",
    length: 2.4,
    alt: "Official aerial rendering showing the tower within Sector 86, Faridabad.",
    credit: "Aerial view · Artistic impression",
    captions: [
      {
        at: 0.1,
        until: 0.5,
        eyebrow: "Location",
        title: "Sector 86, Faridabad",
        body: "Near Amolik Chowk and the Mumbai Expressway.",
        align: "left",
        level: 2,
      },
      { at: 0.59, until: 0.96, stat: "500 m", statLabel: "From the Mumbai Expressway", align: "right" },
    ],
  },
  {
    id: "s09-closing",
    anchor: "closing",
    label: "Closing",
    length: 1.8,
    alt: "Official evening rendering of the Ellington 86 podium and tower.",
    credit: "Evening view · Artistic impression",
    captions: [
      {
        at: 0.12,
        until: 1,
        eyebrow: "SID Realtech",
        title: "Ellington 86",
        body: "Sector 86, Faridabad",
        align: "center",
        level: 2,
      },
    ],
  },
];

export const sceneById = (id: string) => {
  const s = scenes.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown scene ${id}`);
  return s;
};
