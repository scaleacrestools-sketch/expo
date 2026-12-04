// Renders every room x time of day to 2:1 equirectangular JPEGs with headless Chromium + three.js.
// usage: node scripts/panoramas/render.mjs [roomId,...] [time,...]
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = path.join(root, "public/panoramas"); fs.mkdirSync(path.join(out, "desktop"), { recursive: true }); fs.mkdirSync(path.join(out, "mobile"), { recursive: true });
const mime = { ".js": "text/javascript", ".html": "text/html", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg" };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": mime[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(s); }).listen(0);
const port = srv.address().port;
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const pg = await b.newPage(); pg.on("console", (m) => { if (m.type() === "error") console.log("ERR", m.text()); }); pg.on("pageerror", (e) => console.log("PAGEERR", e.message));
await pg.goto(`http://localhost:${port}/scripts/panoramas/render.html`); await pg.waitForFunction("window.ready", null, { timeout: 120000 });
const rooms = process.argv[2] ? process.argv[2].split(",") : await pg.evaluate("window.rooms"); const times = process.argv[3] ? process.argv[3].split(",") : await pg.evaluate("window.times");
const meta = {}; const save = (f, d) => fs.writeFileSync(f, Buffer.from(d.split(",")[1], "base64"));
for (const r of rooms) for (const t of times) { const t0 = Date.now(); const res = await pg.evaluate(([r, t]) => window.renderRoom(r, t, 2048), [r, t]); save(path.join(out, "desktop", `${r}-${t}.jpg`), res.big); save(path.join(out, "mobile", `${r}-${t}.jpg`), res.sm); meta[r] = { name: res.name, kind: res.kind, yaw: res.yaw, hot: res.hot }; console.log(r, t, Date.now() - t0, "ms"); }
if (!process.argv[2]) { fs.writeFileSync(path.join(out, "rooms.json"), JSON.stringify(meta, null, 1)); fs.writeFileSync(path.join(root, "src/scene/panoramas.json"), JSON.stringify(meta, null, 1)); }
else console.log(JSON.stringify(meta));
await b.close(); srv.close();
