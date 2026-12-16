import data from "./derivatives.json";

type Entry = { w: number; h: number; widths?: number[] };
const table = data as Record<string, Entry>;

/** `concept` marks AI-generated conceptual visuals: they must be labelled wherever they appear and never
 *  presented as documentation of a real SVEP event (assets-source/concepts/asset-manifest.json). */
export type Img = { key: string; src: string; srcSet: string; width: number; height: number; alt: string; concept?: boolean };

/** Responsive WebP source for an optimised asset in public/assets (see docs/asset-inventory.md). */
export function img(key: string, alt: string): Img {
  const e = table[key];
  if (!e || !e.widths) throw new Error(`Unknown image ${key}`);
  const largest = e.widths[e.widths.length - 1];
  return {
    key,
    alt,
    src: `/assets/${key}-${largest}.webp`,
    srcSet: e.widths.map((w) => `/assets/${key}-${w}.webp ${w}w`).join(", "),
    width: e.w,
    height: e.h,
  };
}

/** An AI-generated concept visual from the supplied media pack (labelled on screen). */
export function concept(name: string, alt: string): Img {
  return { ...img(`concepts/${name}`, alt), concept: true };
}

export const logo = { white: "/assets/brand/smart-vision-logo-white.png", navy: "/assets/brand/smart-vision-logo-navy.png", width: 1200, height: 192 };
