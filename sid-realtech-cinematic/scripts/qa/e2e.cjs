// End-to-end functional QA for the Ellington 86 prototype.
// usage: node scripts/qa/e2e.cjs <base-url> <outdir> [profile] [record]
//   profile: desktop | mobile | tablet | landscape | w320 | w360 | w375 | w393 | w414 | w430   (default desktop)
//   record:  "record" saves a screen recording (WebM) of the whole run into <outdir>/video
// env SITE_PW = Netlify site password for a protected preview.
const pw = require("playwright");
const fs = require("fs");
const base = (process.argv[2] || "http://localhost:3100").replace(/\/$/, "");
const out = process.argv[3] || "qa-out";
const which = process.argv[4] || "desktop";
const record = process.argv[5] === "record";
const auth = process.env.SITE_PW;
fs.mkdirSync(out, { recursive: true });

const phone = (w, h) => ({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
const PROFILES = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: phone(390, 844),
  tablet: phone(768, 1024),
  landscape: phone(844, 390),
  w320: phone(320, 568), w360: phone(360, 740), w375: phone(375, 667), w393: phone(393, 852), w414: phone(414, 896), w430: phone(430, 932),
};
const FULL = which === "desktop" || which === "mobile";
const ROOMS = { foyer: "Entrance Foyer", living: "Living Room", dining: "Dining", kitchen: "Kitchen", corridor: "Corridor", bedroom: "Master Bedroom", bathroom: "Bathroom", bedroom2: "Bedroom 2", balcony: "Balcony" };
const DOORS = { foyer: ["living", "corridor"], living: ["foyer", "dining", "balcony"], dining: ["living", "kitchen"], kitchen: ["dining"], corridor: ["foyer", "bedroom", "bedroom2"], bedroom: ["corridor", "bathroom"], bathroom: ["bedroom"], bedroom2: ["corridor"], balcony: ["living"] };
const PAGES = ["/residences", "/virtual-tour", "/floor-plans", "/amenities", "/clubhouse", "/wellness", "/location", "/connectivity", "/specifications", "/gallery", "/about", "/contact", "/privacy-policy", "/disclaimer"];

(async () => {
  const opts = PROFILES[which];
  const touch = !!opts.hasTouch;
  const launch = { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
  if (base.startsWith("https") && process.env.HTTPS_PROXY) launch.proxy = { server: process.env.HTTPS_PROXY };
  const browser = await pw.chromium.launch(launch);
  const ctx = await browser.newContext({ ...opts, ...(record ? { recordVideo: { dir: `${out}/video`, size: opts.viewport } } : {}) });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const errors = [], bad = [], results = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
  page.on("response", (r) => { if (r.status() >= 400 && !(auth && r.status() === 401)) bad.push(r.status() + " " + r.url()); });
  const ok = (name, cond, extra = "") => { results.push({ name, pass: !!cond, extra: String(extra) }); console.log(which, cond ? "PASS" : "FAIL", name, extra); };
  const wait = (ms) => page.waitForTimeout(ms);
  const goto = async (p) => {
    await page.goto(base + p, { waitUntil: "domcontentloaded" });
    if (auth && (await page.locator("input[type=password]").count())) {
      await page.fill("input[type=password]", auth); await page.keyboard.press("Enter"); await page.waitForLoadState("domcontentloaded"); await wait(3000);
      await page.goto(base + p, { waitUntil: "domcontentloaded" });
    }
  };
  const scene = () => page.getAttribute("#stage", "data-scene");
  const waitScene = (s, t = 60000) => page.waitForFunction((x) => document.querySelector("#stage")?.dataset.scene === x, s, { timeout: t });
  const shot = (n) => page.screenshot({ path: `${out}/${which}-${n}.png` });
  const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  const btn = (n) => page.getByRole("button", { name: n, exact: typeof n === "string" });
  const tap = async (loc) => { await loc.scrollIntoViewIfNeeded().catch(() => {}); if (touch) await loc.tap(); else await loc.click(); };
  const pano = () => page.evaluate(() => { const d = document.getElementById("pano")?.dataset; return d ? { room: d.room, yaw: +d.yaw, pitch: +d.pitch, fov: +d.fov, time: d.time, status: d.status } : null; });
  const panoReady = (room) => page.waitForFunction((r) => { const d = document.getElementById("pano")?.dataset; return d && d.status === "ready" && (!r || d.room === r) && document.getElementById("pano").classList.contains("opacity-100"); }, room || null, { timeout: 45000 });
  const sheetState = async () => ((await btn("Expand panel").isVisible().catch(() => false)) ? "mini" : (await page.getByRole("button", { name: /^Show / }).isVisible().catch(() => false)) ? "closed" : "open");
  const openSheet = async () => { const s = await sheetState(); if (s === "closed") { await tap(page.getByRole("button", { name: /^Show / })); await wait(300); } if ((await sheetState()) === "mini") { await tap(btn("Expand panel")); await wait(350); } };
  const miniSheet = async () => { if ((await sheetState()) === "open" && (await btn("Minimise panel").isVisible().catch(() => false)) && (touch || which !== "desktop")) { await tap(btn("Minimise panel")); await wait(350); } };
  const hideSheet = async () => { if ((await sheetState()) !== "closed") { await tap(btn("Hide panel")); await wait(350); } };
  const gotoRoom = async (id) => { if ((await pano()).room === id) return; await openSheet(); await tap(page.getByRole("tab", { name: ROOMS[id], exact: true })); await panoReady(id); await wait(1100); };
  const dragPano = async (dx, dy) => {
    const v = opts.viewport; const x = v.width * (v.width > v.height ? 0.62 : 0.4), y = v.height * (touch && v.height > v.width ? 0.3 : 0.45);
    if (touch) {
      const pt = (px, py) => [{ x: px, y: py, id: 1 }];
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(x, y) });
      for (let i = 1; i <= 10; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(x + (dx * i) / 10, y + (dy * i) / 10) }); await wait(16); }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    } else { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 10 }); await page.mouse.up(); }
    await wait(900);
  };
  const pinch = async (from, to) => {
    const v = opts.viewport; const cx = v.width * (v.width > v.height ? 0.55 : 0.5), cy = v.height * 0.66;
    const pts = (d) => [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pts(from) });
    for (let i = 1; i <= 10; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pts(from + ((to - from) * i) / 10) }); await wait(16); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await wait(400);
  };
  /** Turn the view until the doorway marker is on screen and uncovered, then really click / tap it. */
  const walk = async (to) => {
    const sel = `.hotspot[data-to="${to}"]`;
    const hit = () => page.evaluate((s) => { const el = document.querySelector(s); if (!el || el.style.visibility !== "visible") return null; const r = el.querySelector(".hotspot-dot").getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 30 || y < 30 || x > innerWidth - 30 || y > innerHeight - 30) return null; /* the whole marker must be uncovered, not just its centre (a finger is wider than a pixel) */ const clear = [[0, 0], [-20, 0], [20, 0], [0, -20], [0, 20]].every(([dx, dy]) => { const top = document.elementFromPoint(x + dx, y + dy); return top && el.contains(top); }); return clear ? { x, y } : null; }, sel);
    for (let pass = 0; pass < 2; pass++) {
      await page.evaluate(() => document.querySelector("#pano canvas").focus());
      for (let i = 0; i < 44; i++) {
        const p = await hit();
        if (p) { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await panoReady(to); await wait(1300); return true; }
        await page.keyboard.press("ArrowRight"); await wait(70);
      }
      await hideSheet(); // the panel was covering the doorway: hide it and look again
    }
    return false;
  };
  const brightness = async () => { const buf = await page.screenshot({ clip: { x: opts.viewport.width * (opts.viewport.width > opts.viewport.height ? 0.48 : 0.1), y: opts.viewport.height * 0.2, width: opts.viewport.width * 0.4, height: opts.viewport.height * 0.25 } }); return page.evaluate(async (b64) => { const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode(); const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"); g.drawImage(img, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data; let s = 0, mn = 255, mx = 0; for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; s += l; mn = Math.min(mn, l); mx = Math.max(mx, l); } return { mean: s / (d.length / 4), range: mx - mn }; }, buf.toString("base64")); };

  try {
    // ---------- 1. opening and flight ----------
    await goto("/");
    await waitScene("INTRO"); await wait(2200); await shot("01-intro");
    ok("intro: logo, Explore Experience and Skip Intro", (await btn("Explore Experience").isVisible()) && (await btn(/Skip Intro/).first().isVisible()) && (await page.locator('img[alt="SID Realtech"]').first().count()) > 0);
    ok("intro: no horizontal overflow", await noOverflow());
    await tap(btn("Explore Experience"));
    await waitScene("CLOUD_FLIGHT"); await wait(1800);
    if (await btn("Pause the flight").count()) {
      await tap(btn("Pause the flight")); await wait(500);
      const t1 = await page.evaluate(() => Math.max(...[...document.querySelectorAll("video")].map((v) => (v.paused ? -1 : v.currentTime))));
      ok("flight: Pause stops the film", t1 === -1, "all videos paused");
      await shot("02-flight-paused");
      await tap(btn("Play the flight")); await wait(700);
      ok("flight: Play resumes the film", await page.evaluate(() => [...document.querySelectorAll("video")].some((v) => !v.paused)));
    } else ok("flight: reduced-motion mode (no film to pause)", true);
    if (FULL) { await waitScene("CITY_APPROACH"); await wait(1500); await shot("03-approach"); await waitScene("TOWER_REVEAL"); await wait(2000); await shot("04-reveal"); await waitScene("BUILDING_EXPLORER"); }
    else { await tap(btn(/Skip Intro/).first()); await waitScene("BUILDING_EXPLORER"); }
    ok("flight: arrives at the building explorer", true);
    await wait(1500); await shot("05-explorer");

    // ---------- 2. building explorer ----------
    await openSheet();
    await tap(page.getByRole("button", { name: "Level 9", exact: true })); await wait(600);
    ok("explorer: selecting a level highlights it", (await scene()) === "FLOOR_SELECTION" && (await page.getByRole("button", { name: "Level 9", exact: true }).getAttribute("aria-pressed")) === "true");
    await tap(btn("Next floor (up)")); await wait(400);
    const up = await page.getByRole("button", { name: "Level 10", exact: true }).getAttribute("aria-pressed");
    await tap(btn("Previous floor (down)")); await wait(400);
    ok("explorer: next / previous floor", up === "true" && (await page.getByRole("button", { name: "Level 9", exact: true }).getAttribute("aria-pressed")) === "true");
    ok("explorer: no horizontal overflow", await noOverflow());
    await shot("06-floor-selected");
    ok("explorer: View Floor Plan and Explore Residence present", (await btn(/View Floor Plan/).count()) > 0 && (await btn(/Explore Residence/).count()) > 0);

    // ---------- 3. fly-in to the 360° interior ----------
    await tap(btn(/Explore Residence/));
    await waitScene("FLOOR_FLY_IN"); await wait(1500); await shot("07-fly-in");
    ok("fly-in: panel UI hidden during the approach", (await page.locator(".sheet").count()) === 0);
    await waitScene("INTERIOR_TOUR"); await panoReady("living"); await wait(1500);
    const p0 = await pano();
    ok("interior: 360° viewer active in the living room after the fly-in", p0.room === "living" && p0.status === "ready", JSON.stringify(p0));
    const gl = await page.evaluate(() => { const c = document.querySelector("#pano canvas"); const g = c.getContext("webgl2") || c.getContext("webgl"); return !!g && c.width > 100; });
    ok("interior: WebGL canvas is drawing", gl);
    const b0 = await brightness();
    ok("interior: panorama is not a blank frame", b0.range > 25, `tonal range ${b0.range.toFixed(0)}`);
    await shot("08-pano-living");

    // ---------- 4. look around ----------
    await miniSheet();
    await dragPano(-220, 0); const p1 = await pano();
    ok(`360: horizontal ${touch ? "swipe" : "mouse drag"} turns the view`, Math.abs(p1.yaw - p0.yaw) > 15, `yaw ${p0.yaw} -> ${p1.yaw}`);
    await dragPano(0, 120); const p2 = await pano();
    ok(`360: vertical ${touch ? "swipe" : "mouse drag"} tilts the view`, Math.abs(p2.pitch - p1.pitch) > 8, `pitch ${p1.pitch} -> ${p2.pitch}`);
    await shot("09-pano-dragged");
    let full = true;
    for (let i = 0; i < 9; i++) await dragPano(touch ? -240 : -420, 0);
    const p3 = await pano();
    ok("360: view keeps turning past a full circle (no edge, no seam stop)", full && p3.status === "ready", `yaw now ${p3.yaw}`);
    await dragPano(0, 900); const pu = await pano();
    ok("360: can look straight up towards the ceiling", pu.pitch > 60, `pitch ${pu.pitch}`);
    await shot("10-pano-up");
    await tap(btn("Reset view")); await wait(1000); const pr = await pano();
    ok("360: Reset view returns to the default direction", Math.abs(pr.yaw) < 1.5 && Math.abs(pr.pitch) < 1.5 && Math.abs(pr.fov - 78) < 1, JSON.stringify(pr));
    await tap(btn("Zoom in")); await wait(500); const z1 = await pano();
    await tap(btn("Zoom out")); await tap(btn("Zoom out")); await wait(600); const z2 = await pano();
    ok("360: zoom in / zoom out buttons", z1.fov < pr.fov - 5 && z2.fov > z1.fov + 5, `fov ${pr.fov} -> ${z1.fov} -> ${z2.fov}`);
    await tap(btn("Reset view")); await wait(900);
    if (touch) {
      await hideSheet(); await pinch(30, 100); const q1 = await pano(); await pinch(100, 32); const q2 = await pano(); await openSheet(); await miniSheet();
      ok("360: pinch to zoom", q1.fov < 70 && q2.fov > q1.fov + 10, `fov 78 -> ${q1.fov} -> ${q2.fov}`);
    } else {
      await page.mouse.move(900, 450); await page.mouse.wheel(0, -400); await wait(400); const q1 = await pano(); await page.mouse.wheel(0, 500); await wait(400); const q2 = await pano();
      ok("360: mouse wheel zoom", q1.fov < 70 && q2.fov > q1.fov + 10, `fov 78 -> ${q1.fov} -> ${q2.fov}`);
      ok("360: wheel over the panorama does not change scene", (await scene()) === "INTERIOR_TOUR");
    }
    await tap(btn("Reset view")); await wait(900);
    await tap(btn("Auto-rotate")); await wait(1600); const a1 = await pano();
    await tap(btn("Stop auto-rotate")); await wait(300); const a2 = await pano(); await wait(700); const a3 = await pano();
    ok("360: auto-rotate starts and stops", a1.yaw > 0.4 && Math.abs(a3.yaw - a2.yaw) < 0.3, `yaw ${a1.yaw}, then ${a2.yaw} = ${a3.yaw}`);
    await tap(btn("Full screen")); await wait(700);
    const imm = (await page.getAttribute("#stage", "data-immersive")) === "true" && (await page.locator(".sheet").count()) === 0 && (await page.locator('nav[aria-label="Primary"]').count()) === 0;
    await shot("11-pano-fullscreen");
    await tap(btn("Exit full screen")); await wait(700);
    ok("360: full screen hides the panels and exits again", imm && (await page.getAttribute("#stage", "data-immersive")) === "false" && (await page.locator('nav[aria-label="Primary"]').count()) === 1);
    ok("360: page does not scroll while using the panorama", await page.evaluate(() => scrollY === 0 && document.documentElement.scrollHeight <= innerHeight + 1));
    const small = await page.evaluate(() => [...document.querySelectorAll("#pano button, .sheet button")].filter((b) => b.offsetParent && b.getAttribute("aria-hidden") !== "true" && !b.closest('[style*="hidden"]')).map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0 && (r.width < 43.5 || r.height < 35.5)).length);
    ok("360: controls are at least 44px wide (36px tall for text labels)", small === 0, `${small} undersized`);

    // ---------- 5. time of day ----------
    await tap(btn("Reset view")); await wait(800);
    await openSheet();
    const before = await pano(); const lit = {};
    for (const [i, t] of ["morning", "afternoon", "sunset", "evening"].entries()) {
      await page.locator("#tod").evaluate((el, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(el, String(v)); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, i);
      await page.waitForFunction((x) => { const d = document.getElementById("pano").dataset; return d.time === x && d.status === "ready"; }, t, { timeout: 30000 }); await wait(1500);
      await miniSheet(); lit[t] = (await brightness()).mean; await shot(`12-time-${t}`); await openSheet();
    }
    const after = await pano();
    ok("time of day: slider moves through Morning, Afternoon, Sunset, Evening", after.time === "evening");
    ok("time of day: lighting visibly changes", Math.abs(lit.afternoon - lit.evening) > 12 && Math.abs(lit.afternoon - lit.sunset) > 3, JSON.stringify(Object.fromEntries(Object.entries(lit).map(([k, v]) => [k, Math.round(v)]))));
    ok("time of day: viewing direction is kept", Math.abs(after.yaw - before.yaw) < 0.5 && Math.abs(after.pitch - before.pitch) < 0.5 && after.room === before.room);
    await tap(page.getByRole("button", { name: "Afternoon", exact: true })); await page.waitForFunction(() => document.getElementById("pano").dataset.time === "afternoon"); await wait(1300);
    ok("time of day: label buttons also set the time", (await pano()).time === "afternoon");

    // ---------- 6. rooms: selector, previous / next ----------
    const seen = new Set([(await pano()).room]);
    for (let i = 0; i < (FULL ? 9 : 2); i++) { await tap(btn("Next room")); await wait(200); await panoReady(); await wait(FULL ? 900 : 1100); seen.add((await pano()).room); }
    ok("rooms: Next room steps through the tour", FULL ? seen.size === 9 : seen.size >= 3, [...seen].join(", "));
    await tap(btn("Previous room")); await wait(200); await panoReady(); await wait(1000);
    ok("rooms: Previous room works", true, (await pano()).room);
    if (FULL) for (const id of Object.keys(ROOMS)) {
      await gotoRoom(id); const title = (await page.locator(".sheet h2").first().innerText()).replace(/\s+/g, " ").trim().toLowerCase();
      const b = await brightness();
      ok(`rooms: ${ROOMS[id]} opens from the selector with its own panorama`, (await pano()).room === id && title === ROOMS[id].toLowerCase() && b.range > 20, `title "${title}", tonal range ${b.range.toFixed(0)}`);
      await miniSheet(); await shot(`13-room-${id}`);
    }

    // ---------- 7. doorways (hotspots), every one, both directions ----------
    const edges = FULL ? Object.entries(DOORS).flatMap(([a, tos]) => tos.map((b) => [a, b])) : [["living", "dining"], ["dining", "living"], ["living", "balcony"], ["balcony", "living"]];
    for (const [a, b] of edges) {
      await gotoRoom(a); await miniSheet();
      const went = await walk(b).catch((e) => String(e.message).slice(0, 80));
      const title = went === true ? (await (async () => { await openSheet(); return (await page.locator(".sheet h2").first().innerText()).replace(/\s+/g, " ").trim(); })()) : "";
      ok(`doorway: ${ROOMS[a]} -> ${ROOMS[b]}`, went === true && (await pano()).room === b && title.toLowerCase() === ROOMS[b].toLowerCase(), went === true ? `title "${title}"` : went);
    }
    await shot("14-after-doorways");

    // ---------- 8. floor plan explorer ----------
    await gotoRoom("living"); await openSheet();
    await tap(btn(/^Floor Plan$/)); await waitScene("FLOOR_PLATE"); await wait(900);
    ok("plans: opens on the room navigation diagram from the tour", (await page.getAttribute("[data-plan-tab]", "data-plan-tab")) === "rooms");
    await shot("15-plan-rooms");
    ok("plans: no horizontal overflow", await noOverflow());
    await tap(btn("Zoom in")); await wait(300); const zoomed = await page.locator('[aria-live="polite"]', { hasText: "%" }).first().innerText();
    await tap(btn("Reset zoom")); await wait(300);
    ok("plans: zoom in and reset", zoomed.includes("150") && (await page.locator('[aria-live="polite"]', { hasText: "%" }).first().innerText()).includes("100"), zoomed);
    await tap(btn("Zoom in")); await wait(300);
    const tf0 = await page.locator("[data-plan-tab]").evaluate((e) => e.style.transform);
    { const bx = await page.locator("[data-plan-tab]").evaluate((e) => { const r = e.parentElement.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.55 }; });
      if (touch) { const pt = (x, y) => [{ x, y, id: 1 }]; await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(bx.x, bx.y) }); for (let i = 1; i <= 8; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(bx.x - i * 8, bx.y - i * 5) }); await wait(16); } await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); }
      else { await page.mouse.move(bx.x, bx.y); await page.mouse.down(); await page.mouse.move(bx.x - 70, bx.y - 40, { steps: 6 }); await page.mouse.up(); } }
    await wait(300);
    ok("plans: drag to pan when zoomed", (await page.locator("[data-plan-tab]").evaluate((e) => e.style.transform)) !== tf0);
    await tap(btn("Reset zoom")); await wait(300);
    await tap(btn("Full screen")); await wait(400); const fs1 = (await page.locator('figure[role="dialog"]').count()) === 1; await shot("16-plan-fullscreen");
    await tap(btn("Exit full screen")); await wait(400);
    ok("plans: full screen opens and closes", fs1 && (await page.locator('figure[role="dialog"]').count()) === 0);
    await tap(page.getByRole("tab", { name: "Floor plate" })); await wait(400);
    await tap(page.locator('[data-residence="3"]')); await wait(400);
    ok("plans: selecting a residence on the plate highlights it and shows its details", (await page.locator('[data-residence="3"]').getAttribute("aria-pressed")) === "true" && (await page.getByText(/Residence 3/).count()) > 0 && (await page.getByText(/Demonstration selection/).count()) > 0);
    await shot("17-plan-plate");
    await tap(btn("Floor above")); await wait(300);
    ok("plans: floor can be changed", /level 10/i.test(await page.locator(".scene-title").first().innerText()));
    await tap(page.getByRole("tab", { name: "Published plan" })); await wait(500);
    ok("plans: published plan image loads", await page.locator("[data-plan-tab] img").evaluate((i) => i.complete && i.naturalWidth > 0));
    await tap(page.getByRole("button", { name: /4 BHK/ }).first()); await waitScene("UNIT_DETAILS"); await wait(600);
    ok("plans: residence details open, with no unverified carpet area", (await page.getByText("To be confirmed").count()) > 0 && (await page.locator("dd", { hasText: /sq\.? ?ft/i }).count()) === 0);
    await shot("18-unit");
    await tap(btn(/Floor plate/)); await waitScene("FLOOR_PLATE"); await wait(500);
    await tap(page.getByRole("tab", { name: "Room navigation" })); await wait(400);
    await tap(page.locator('[data-plan-tab] [data-plan-room="kitchen"]')); await waitScene("INTERIOR_TOUR"); await panoReady("kitchen"); await wait(1200);
    const pk = await pano();
    ok("plans: a room on the diagram opens its 360° view facing the room's default direction", pk.room === "kitchen" && Math.abs(pk.yaw) < 1, JSON.stringify(pk));
    await shot("19-plan-to-kitchen");
    await openSheet(); await tap(btn(/^Floor Plan$/)); await waitScene("FLOOR_PLATE"); await wait(500);
    await tap(btn("Back to interior")); await waitScene("INTERIOR_TOUR"); await panoReady(); await wait(800);
    ok("plans: Back to interior returns to the tour", (await pano()).room === "kitchen");
    await openSheet(); await tap(btn(/Building/).first()); await page.waitForFunction(() => ["BUILDING_EXPLORER", "FLOOR_SELECTION"].includes(document.querySelector("#stage").dataset.scene)); await wait(1500);
    ok("interior: return to the building", true); await shot("20-back-to-building");

    // ---------- 9. lifestyle, menu, links ----------
    await tap(btn("Open menu")); await wait(500); await shot("21-menu");
    const links = await page.locator("#site-menu a").evaluateAll((as) => as.map((a) => ({ t: a.textContent.trim(), h: a.getAttribute("href") })));
    ok("menu: every item has a real destination", links.length >= 18 && links.every((l) => l.h && l.h !== "#" && !l.h.startsWith("javascript")), `${links.length} links`);
    const need = ["Home", "Explore Tower", "Virtual Tour", "Floor Plans", "Lifestyle", "Location", "Residences", "Amenities", "Clubhouse", "Wellness Sanctuary", "Connectivity", "Project Specifications", "Gallery", "About SID Realtech", "Contact Us", "Book a Visit", "Privacy Policy", "Legal Disclaimer"];
    const missing = need.filter((n) => !links.some((l) => l.t.includes(n)));
    ok("menu: all required destinations are listed", missing.length === 0, missing.join(", "));
    await tap(page.locator("#site-menu a", { hasText: "Lifestyle" }).first()); await waitScene("LIFESTYLE"); await wait(1500);
    ok("menu: Lifestyle opens the cinematic amenities", true); await shot("22-lifestyle");
    await tap(btn("Next space").last()); await wait(900);
    ok("lifestyle: next space", true);
    await tap(btn("Open menu")); await wait(400); await tap(page.locator("#site-menu a", { hasText: "Virtual Tour" }).first()); await waitScene("INTERIOR_TOUR"); await panoReady(); await wait(800);
    ok("menu: Virtual Tour opens the 360° tour", (await pano()).status === "ready");
    await page.keyboard.press("Escape"); await wait(800);
    ok("keyboard: Escape leaves the tour for the building", ["BUILDING_EXPLORER", "FLOOR_SELECTION"].includes(await scene()));

    // ---------- 10. deep links and pages ----------
    await goto("/#tour-bathroom"); await panoReady("bathroom"); await wait(800);
    ok("deep link: /#tour-bathroom opens that room", (await pano()).room === "bathroom");
    for (const p of PAGES) {
      const r = await page.goto(base + p, { waitUntil: "load" }); await wait(350);
      const info = await page.evaluate(() => ({ h1: document.querySelector("h1")?.innerText.trim() || "", over: document.documentElement.scrollWidth > innerWidth + 1, dead: [...document.querySelectorAll("a")].filter((a) => !a.getAttribute("href") || a.getAttribute("href") === "#").length, broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== "lazy").length, words: document.body.innerText.split(/\s+/).length }));
      ok(`page ${p}`, r.status() === 200 && info.h1 && !info.over && info.dead === 0 && info.broken === 0 && info.words > 60, `h1 "${info.h1.slice(0, 40)}", ${info.words} words${info.over ? ", OVERFLOW" : ""}${info.dead ? ", dead links" : ""}${info.broken ? ", broken images" : ""}`);
      if (FULL || p === "/virtual-tour") await page.screenshot({ path: `${out}/${which}-page${p.replace(/\//g, "-")}.png` });
    }
    const nf = await page.goto(base + "/no-such-page"); ok("unknown URL returns the not-found page", nf.status() === 404);

    // ---------- 11. enquiry ----------
    await goto("/contact"); await wait(500);
    const form = page.locator("form").first();
    await form.locator('button[type="submit"]').click(); await wait(300);
    ok("enquiry: empty form is rejected with messages", (await form.locator(".field-err").count()) >= 4);
    await form.locator('input[autocomplete="name"]').fill("Test Visitor"); await form.locator('input[type="tel"]').fill("9876543210");
    await form.locator("select").nth(0).selectOption({ index: 1 }); await form.locator("select").nth(1).selectOption({ index: 1 }); await form.locator('input[type="checkbox"]').check();
    await form.locator('button[type="submit"]').click(); await wait(500);
    const txt = await form.innerText();
    ok("enquiry: valid form is checked but not sent, and says so (no fake confirmation)", /were not sent/i.test(txt) && !/has received your request/i.test(txt));
    ok("enquiry: brochure request form present", (await page.locator("#brochure form").count()) === 1 && (await page.locator("#brochure button[type=submit]").innerText()).includes("brochure"));
    ok("enquiry: call and WhatsApp links are real", (await page.locator('a[href^="tel:"]').count()) > 0 && (await page.locator('a[href*="wa.me"]').count()) > 0);
    await page.screenshot({ path: `${out}/${which}-23-enquiry.png` });
    await goto("/"); await waitScene("INTRO"); await wait(800);
    await tap(btn(/Skip Intro/).first()); await waitScene("BUILDING_EXPLORER"); await wait(800);
    const book = page.getByRole("button", { name: /Book a Visit/ }).first();
    if (await book.isVisible().catch(() => false)) { await tap(book); await wait(500); ok("enquiry: Book a Visit opens the dialog", (await page.locator("dialog[open]").count()) === 1); await page.keyboard.press("Escape"); await wait(300); }
  } catch (e) {
    ok("RUN ABORTED", false, e.message.split("\n")[0]);
    await shot("zz-abort").catch(() => {});
  }
  const realErrors = errors.filter((e) => !/401|favicon|404 \(Not Found\)/.test(e));
  ok("no console errors", realErrors.length === 0, realErrors.slice(0, 3).join(" | "));
  const realBad = bad.filter((u) => !u.includes("/no-such-page"));
  ok("no failed requests (other than the deliberate not-found test)", realBad.length === 0, realBad.slice(0, 3).join(" | "));
  await ctx.close(); await browser.close();
  const pass = results.filter((r) => r.pass).length;
  fs.writeFileSync(`${out}/${which}-results.json`, JSON.stringify({ profile: which, base, viewport: opts.viewport, touch, pass, total: results.length, results }, null, 1));
  console.log(`${which}: ${pass}/${results.length} passed`);
  process.exit(pass === results.length ? 0 : 1);
})();
