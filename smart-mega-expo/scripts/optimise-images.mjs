// Converts source PNGs into optimised WebP for /public/images.
// Usage: node scripts/optimise-images.mjs <source-dir>
import sharp from "sharp";
import { readdirSync } from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src) { console.error("Usage: node scripts/optimise-images.mjs <source-dir>"); process.exit(1); }
const out = path.join(import.meta.dirname, "..", "public", "images");
const wide = new Set(["hero", "hero-hall", "hero-consult", "hero-carnival", "agra-hero", "family-entertainment", "networking-lunch", "sponsorship-edtech"]);
for (const f of readdirSync(src).filter((f) => f.endsWith(".png"))) {
  const name = f.replace(/\.png$/, "");
  const width = wide.has(name) ? 1920 : name.startsWith("city-") || name === "awards-trophy" ? 1050 : 1400;
  const info = await sharp(path.join(src, f)).resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(out, `${name}.webp`));
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`);
}
// Social sharing image from the hero, with a plum wash for legibility.
await sharp(path.join(src, "hero-hall.png")).resize(1200, 630, { fit: "cover" })
  .composite([{ input: Buffer.from('<svg width="1200" height="630"><rect width="1200" height="630" fill="#2a2440" opacity=".55"/><rect x="0" y="606" width="1200" height="24" fill="#f07a3f"/></svg>') }])
  .jpeg({ quality: 82 }).toFile(path.join(out, "og-default.jpg"));
