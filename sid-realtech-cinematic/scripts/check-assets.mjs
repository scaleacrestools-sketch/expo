// Verifies that every scene has its desktop/mobile MP4, WebM and poster, and
// that every local path referenced by the app exists. Exit 1 on any gap.
import { existsSync, statSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const pub = join(root, "public");
const cfg = JSON.parse(readFileSync(join(root, "scripts/scenes.json"), "utf8"));
const missing = [];
let total = 0;
for (const id of Object.keys(cfg.scenes)) {
  for (const v of ["desktop", "mobile"]) {
    for (const p of [`videos/${v}/${id}.mp4`, `videos/${v}/${id}.webm`, `assets/posters/${id}-${v}.webp`]) {
      const f = join(pub, p);
      if (!existsSync(f)) missing.push(p);
      else total += statSync(f).size;
    }
  }
}
// Local paths referenced in source code
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
for (const file of walk(join(root, "src"))) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(/["'`](\/(?:assets|videos)\/[^"'`$]+)["'`]/g)) {
    if (!existsSync(join(pub, m[1]))) missing.push(`${m[1]} (referenced in ${file.replace(root, "")})`);
  }
}
console.log(`scene media: ${(total / 1048576).toFixed(1)} MB`);
if (missing.length) {
  console.error("Missing:\n  " + missing.join("\n  "));
  process.exit(1);
}
console.log("All scene media and referenced asset paths present.");
