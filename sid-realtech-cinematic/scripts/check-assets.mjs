// Verifies that every clip the scene controller can request exists for desktop and
// mobile (MP4 + first/last-frame posters), and that every local path referenced in
// the source exists. Exit 1 on any gap.
import { existsSync, statSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const pub = join(root, "public");
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const sources = walk(join(root, "src")).map((f) => [f, readFileSync(f, "utf8")]);

const clips = new Set();
for (const [, text] of sources) for (const m of text.matchAll(/["'`](c\d\d-[a-z0-9-]+)["'`]/g)) clips.add(m[1]);
for (let z = 1; z <= 5; z++) clips.add(`c07-flyin-z${z}`);
clips.delete("c07-flyin");

const missing = [];
let total = 0;
for (const id of [...clips].sort()) {
  for (const v of ["desktop", "mobile"]) {
    for (const p of [`videos/${v}/${id}.mp4`, `assets/posters/${id}-${v}.webp`, `assets/posters/${id}-${v}-end.webp`]) {
      const f = join(pub, p);
      if (!existsSync(f)) missing.push(p);
      else total += statSync(f).size;
    }
  }
}
for (const [file, text] of sources) {
  for (const m of text.matchAll(/["'`](\/(?:assets|videos)\/[^"'`$]+)["'`]/g)) {
    if (!existsSync(join(pub, m[1]))) missing.push(`${m[1]} (referenced in ${file.replace(root, "")})`);
  }
}
console.log(`${clips.size} clips x 2 variants, ${(total / 1048576).toFixed(1)} MB`);
if (missing.length) {
  console.error("Missing:\n  " + missing.join("\n  "));
  process.exit(1);
}
console.log("All clips, posters and referenced asset paths present.");
