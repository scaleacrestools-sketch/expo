// Captures full-page and per-section screenshots on desktop and mobile.
const { chromium } = require("playwright");
const path = require("path"); const fs = require("fs");
const base = process.env.BASE_URL || "http://localhost:4173/";
const outDir = process.env.OUT_DIR || path.join(__dirname, "..", "..", "preview", "screenshots");
const sections = ["nav", "hero", "built-for", "problem", "funnel", "results", "how-it-works", "voice-ai", "omnichannel", "features", "use-cases", "intelligence", "integrations", "mobile", "compare", "faq", "cta", "footer"];
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, vp, mobile] of [["desktop", { width: 1440, height: 900 }, false], ["mobile", { width: 390, height: 844 }, true]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("requestfailed", (r) => errors.push("REQFAIL " + r.url()));
    await page.goto(base, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    // trigger reveals by scrolling through
    const h = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += vp.height * 0.8) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(120); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(outDir, `full-${name}.png`), fullPage: true });
    for (let i = 0; i < sections.length; i++) {
      const id = sections[i];
      const sel = id === "nav" ? "header" : id === "footer" ? "footer" : `#${id}`;
      const el = await page.$(sel);
      if (!el) { errors.push("MISSING SECTION " + id); continue; }
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      await el.screenshot({ path: path.join(outDir, `${name}-${String(i + 1).padStart(2, "0")}-${id}.png`) });
    }
    const overflow = await page.evaluate(() => { window.scrollTo(200, 0); const x = window.scrollX; window.scrollTo(0, 0); return x > 0; });
    fs.writeFileSync(path.join(outDir, `${name}-report.json`), JSON.stringify({ errors, horizontalOverflow: overflow, pageHeight: h }, null, 2));
    console.log(name, "errors:", errors.length, "overflow:", overflow, "height:", h);
    await ctx.close();
  }
  await browser.close();
})();
