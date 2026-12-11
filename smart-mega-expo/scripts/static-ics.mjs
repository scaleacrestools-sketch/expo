// Writes one .ics file per announced edition (used only by the static preview build).
import { readFileSync, writeFileSync } from "node:fs";
const out = process.argv[2];
const src = readFileSync(new URL("../src/data/events.ts", import.meta.url), "utf8");
const base = process.env.ICS_SOURCE || "http://localhost:3100";
const ids = [...src.matchAll(/id: "(evt_[a-z0-9_]+|[a-z]+-\d{4})"/g)].map((m) => m[1]);
for (const id of new Set(ids)) {
  const r = await fetch(`${base}/api/calendar?event=${id}`);
  if (r.ok) { writeFileSync(`${out}/${id}.ics`, (await r.text()).replace(/ https?:\/\/localhost\S*/, "")); console.log("ics", id); }
}
