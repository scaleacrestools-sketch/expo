import type { Variant } from "./types";

/**
 * Geometry of the floor explorer, in pixel coordinates of the ORIGINAL official
 * aerial render (hero-3.webp, 3000 x 1729). scripts/render_experience.py frames
 * the explorer clips on exactly these rectangles, so the SVG overlay lines up
 * with the building at every screen size.
 */
export const EXPLORER_VIEWBOX: Record<Variant, { x: number; y: number; w: number; h: number }> = {
  desktop: { x: 0, y: 52.1, w: 2933, h: 1649.8 },
  mobile: { x: 1001, y: 52.1, w: 928, h: 1649.8 },
};

export interface Level {
  /** Position counted from the lowest balcony level visible in the render. Not an official floor number. */
  n: number;
  y0: number;
  y1: number;
  x0: number;
  x1: number;
  /** Which fly-in clip pushes towards this level (within one storey). */
  zone: 1 | 2 | 3 | 4 | 5;
}

// Window-row centres measured on the render: three rows in the lower block,
// eleven in the main shaft. 14 balcony levels x 4 residences = 56, which with the
// two larger apartments in the RERA filing gives the published total of 58.
const LOWER = [1359, 1303, 1254];
const SHAFT = [1175, 1111, 1048, 984, 921, 858, 794, 732, 669, 606, 549];

export const LEVELS: Level[] = [
  ...LOWER.map((c, i) => ({ n: i + 1, y0: c - 26, y1: c + 26, x0: 1150, x1: 1772, zone: 1 as const })),
  ...SHAFT.map((c, i) => ({
    n: i + 4,
    y0: c - 31.5,
    y1: c + 31.5,
    x0: 1157,
    x1: 1760,
    zone: (i < 3 ? 2 : i < 6 ? 3 : i < 9 ? 4 : 5) as Level["zone"],
  })),
];

/** Crown of the tower. The official site places the wellness sanctuary "at the very top of the tower". */
export const CROWN = { y0: 335, y1: 462, x0: 1200, x1: 1716 };

export const levelByNumber = (n: number | null) => LEVELS.find((l) => l.n === n) ?? null;
export const pad2 = (n: number) => String(n).padStart(2, "0");
