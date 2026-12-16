// Captures "after" screenshots of every funnel page/state into docs/screenshots/after/.
// Usage: start the app (npm run build && ENABLE_MOCK_API=true npm start), then
//   BASE_URL=http://localhost:3100 node scripts/screenshots.mjs
// Uses only local test data; all requests to third-party hosts are blocked.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3100";
const OUT = path.resolve("docs/screenshots/after");
const ONLY = process.env.ONLY; // optional substring filter
mkdirSync(OUT, { recursive: true });

const LP = "/finance-career-advancement-and-placement-track";
const APPLY = "/lp/placement-track/apply";
const DASH = "/lp/placement-track/dashboard";

const prefill = { fullName: "Test Applicant", email: "test.applicant@example.com", phone: "9876543210", gender: "Female" };
const application = (extra = {}) => ({
  name: "Test Applicant",
  fullName: "Test Applicant",
  email: "test.applicant@example.com",
  phone: "9876543210",
  submittedAt: Date.now() - 3 * 3600_000,
  lowScore: false,
  ...extra,
});

const VIEWPORTS = {
  w320: { width: 320, height: 640 },
  w375: { width: 375, height: 740 },
  w390: { width: 390, height: 844 },
  w414: { width: 414, height: 896 },
  w768: { width: 768, height: 1024 },
  w1024: { width: 1024, height: 768 },
  w1280: { width: 1280, height: 800 },
  w1440: { width: 1440, height: 900 },
  w1920: { width: 1920, height: 1080 },
};

/** [name, url, viewport keys, localStorage seed, fullPage, before-capture action] */
const SHOTS = [
  ["landing", LP, Object.keys(VIEWPORTS), null, true],
  ["landing-fold", LP, ["w390", "w1440"], null, false],
  ["apply-s1", APPLY, ["w390", "w1440"], { "pt-prefill": prefill }, true],
  ["apply-s1-errors", APPLY, ["w390", "w1440"], { "pt-prefill": prefill }, true, async (p) => {
    await p.getByRole("button", { name: /continue/i }).first().click();
    await p.waitForTimeout(300);
  }],
  ["dashboard-review", DASH, ["w390", "w1440"], { "pt-application": application() }, true],
  ["dashboard-selected", `${DASH}?result=selected`, ["w390", "w1440"], { "pt-application": application() }, true],
  ["dashboard-booked", `${DASH}?result=selected`, ["w390", "w1440"], {
    "pt-application": application({ slot: { date: "Monday, 21 Dec 2026", time: "11:00 AM", bookedAt: Date.now() } }),
  }, true],
  ["thankyou", "/thankyou", ["w390", "w1440"], null, true],
];

const browser = await chromium.launch();
const failures = [];
for (const [name, url, vps, seed, full, action] of SHOTS) {
  if (ONLY && !name.includes(ONLY)) continue;
  for (const vk of vps) {
    const ctx = await browser.newContext({ viewport: VIEWPORTS[vk], reducedMotion: "reduce" });
    await ctx.route("**/*", (route) => {
      const u = new URL(route.request().url());
      return u.origin === new URL(BASE).origin ? route.continue() : route.abort();
    });
    if (seed) {
      await ctx.addInitScript((s) => {
        for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
      }, seed);
    }
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(BASE + url, { waitUntil: "networkidle" });
    // Trigger scroll-reveal for everything before a full-page capture.
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 600) {
      await p.evaluate((y) => scrollTo(0, y), y);
      await p.waitForTimeout(40);
    }
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(300);
    if (action) await action(p);
    const file = path.join(OUT, `${name}-${vk}.jpg`);
    await p.screenshot({ path: file, fullPage: full, type: "jpeg", quality: 72 });
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(`${name}-${vk}: overflowX=${overflow}${errors.length ? " errors=" + errors.join(" | ") : ""}`);
    if (overflow > 0 || errors.length) failures.push(`${name}-${vk}`);
    await ctx.close();
  }
}
await browser.close();
if (failures.length) {
  console.error("Issues:", failures.join(", "));
  process.exitCode = 1;
}
