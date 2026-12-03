/* Slow, inspectable review recordings of the static site.
 * Usage: node scripts/render-video/record.js <mode> [outDir]
 *   mode: hero-desktop | hero-mobile | full-desktop | full-mobile
 * Requires the static server (node scripts/serve.js) on http://localhost:4173/.
 * Produces a .webm via Playwright's recordVideo; convert with ffmpeg afterwards.
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE_URL || "http://localhost:4173/";
const mode = process.argv[2] || "full-desktop";
const outDir = process.argv[3] || path.join(process.cwd(), "preview", "raw");
fs.mkdirSync(outDir, { recursive: true });

const isMobile = mode.endsWith("mobile");
const viewport = isMobile ? { width: 390, height: 844 } : { width: 1920, height: 1080 };
const videoSize = isMobile ? { width: 780, height: 1688 } : { width: 1920, height: 1080 };

const SECTIONS = [
  "hero", "built-for", "problem", "funnel", "results", "how-it-works", "voice-ai",
  "omnichannel", "features", "use-cases", "intelligence", "integrations", "mobile",
  "compare", "faq", "final-cta", "footer",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function smoothScrollTo(page, targetY, durationMs) {
  const startY = await page.evaluate(() => window.scrollY);
  const steps = Math.max(1, Math.round(durationMs / 40));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // ease in-out
    const y = Math.round(startY + (targetY - startY) * eased);
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await sleep(40);
  }
}

async function scrollToSection(page, id, { offset = 0, durationMs = 2200 } = {}) {
  const y = await page.evaluate(
    ({ id, offset }) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return Math.max(0, Math.round(rect.top + window.scrollY - offset));
    },
    { id, offset }
  );
  if (y == null) return false;
  await smoothScrollTo(page, y, durationMs);
  return true;
}

async function scrollWithin(page, id, fraction, durationMs = 1800) {
  // scroll so that `fraction` of the section's height has passed the top.
  const y = await page.evaluate(
    ({ id, fraction }) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return Math.min(max, Math.round(top + rect.height * fraction));
    },
    { id, fraction }
  );
  if (y == null) return;
  await smoothScrollTo(page, y, durationMs);
}

async function click(page, selector, settle = 1800) {
  const loc = page.locator(selector).locator("visible=true").first();
  if ((await loc.count()) === 0) return false;
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  await sleep(400);
  await loc.hover().catch(() => {});
  await sleep(500);
  await loc.click({ timeout: 4000 }).catch(() => {});
  await sleep(settle);
  return true;
}

async function clickAll(page, selector, dwell = 3000, max = 6) {
  const loc = page.locator(selector).locator("visible=true");
  const n = Math.min(await loc.count(), max);
  for (let i = 0; i < n; i++) {
    await loc.nth(i).hover().catch(() => {});
    await sleep(400);
    await loc.nth(i).click({ timeout: 4000 }).catch(() => {});
    await sleep(dwell);
  }
  return n;
}

async function openAndCloseDemo(page, trigger) {
  await click(page, trigger, 1800);
  const form = page.locator('[data-testid="demo-form"]');
  if ((await form.count()) > 0) {
    await sleep(1500);
    // fill a couple of fields slowly so the validation/typing is visible
    const name = form.locator('input[name="name"]');
    if (await name.count()) {
      await name.click().catch(() => {});
      await name.pressSequentially("Priya Sharma", { delay: 90 }).catch(() => {});
      await sleep(800);
    }
    const email = form.locator('input[name="email"]');
    if (await email.count()) {
      await email.click().catch(() => {});
      await email.pressSequentially("priya@skylinehomes.in", { delay: 70 }).catch(() => {});
      await sleep(800);
    }
    // trigger validation on the rest (shows error states), then close
    await page.locator('[data-testid="demo-submit"]').click({ timeout: 3000 }).catch(() => {});
    await sleep(2600);
    await page.keyboard.press("Escape");
    await sleep(1500);
  }
}

async function heroStory(page, seconds) {
  // Hold on the hero so the full looping story animation can be inspected.
  await sleep(seconds * 1000);
}

async function runHeroDesktop(page) {
  await sleep(1500);
  await heroStory(page, 28); // one full loop (27s)
  // Hover the primary actions, open the demo form, close it.
  await page.locator('[data-testid="hero-demo"]').locator("visible=true").first().hover().catch(() => {});
  await sleep(1500);
  await page.locator('[data-testid="hero-video"]').locator("visible=true").first().hover().catch(() => {});
  await sleep(1500);
  await openAndCloseDemo(page, '[data-testid="hero-demo"]');
  await heroStory(page, 8);
}

async function runHeroMobile(page) {
  await sleep(1000);
  await heroStory(page, 16);
  await smoothScrollTo(page, 420, 2500);
  await sleep(4500); // cards stacked under the building
  await smoothScrollTo(page, 820, 2500);
  await sleep(3500);
  await smoothScrollTo(page, 0, 2000);
  await sleep(2000);
  await openAndCloseDemo(page, '[data-testid="hero-demo"]');
  await sleep(1500);
}

async function runFull(page) {
  const navOffset = isMobile ? 64 : 72;
  const dwell = (s) => sleep(s * 1000);

  // 1 Hero (one full story loop)
  await sleep(1000);
  await heroStory(page, isMobile ? 18 : 28);
  if (isMobile) {
    await smoothScrollTo(page, 420, 2500);
    await dwell(5);
    await smoothScrollTo(page, 0, 2000);
    await dwell(1);
  }

  // Navigation: dropdowns (desktop) / mobile menu
  if (!isMobile) {
    for (const key of ["solutions", "platform", "for-teams"]) {
      const trig = page.locator(`[data-testid="nav-${key}"]`).locator("visible=true").first();
      if (await trig.count()) {
        await trig.hover().catch(() => {});
        await dwell(0.6);
        await trig.click().catch(() => {});
        await dwell(3.5);
        await page.keyboard.press("Escape");
        await dwell(0.8);
      }
    }
  } else {
    await click(page, '[data-testid="nav-mobile-toggle"]', 1200);
    await dwell(4);
    await click(page, '[data-testid="nav-mobile-toggle"]', 1200);
  }

  // 2 Built for
  await scrollToSection(page, "built-for", { offset: navOffset });
  await dwell(isMobile ? 9 : 8);

  // 3 Problem
  await scrollToSection(page, "problem", { offset: navOffset });
  await dwell(10);
  await scrollWithin(page, "problem", isMobile ? 0.45 : 0.3);
  await dwell(isMobile ? 9 : 7);

  // 4 Funnel
  await scrollToSection(page, "funnel", { offset: navOffset });
  await dwell(6);
  if (isMobile) await scrollWithin(page, "funnel", 0.35);
  await clickAll(page, '[data-testid="funnel-stages"] button', 3200, 5);
  await dwell(5);

  // 5 Results dashboard (5 screens)
  await scrollToSection(page, "results", { offset: navOffset });
  await dwell(5);
  if (isMobile) await scrollWithin(page, "results", 0.25);
  await clickAll(page, '#results [role="tab"]', 5000, 5);
  if (isMobile) {
    await scrollWithin(page, "results", 0.55);
    await dwell(5);
  }

  // 6 How it works
  await scrollToSection(page, "how-it-works", { offset: navOffset });
  await dwell(5);
  if (!isMobile) {
    for (let i = 1; i <= 5; i++) {
      await click(page, `[data-testid="step-${i}"]`, 5500);
    }
  } else {
    for (const f of [0.2, 0.4, 0.6, 0.8]) {
      await scrollWithin(page, "how-it-works", f, 2200);
      await dwell(7);
    }
  }

  // 7 AI Voice agents
  await scrollToSection(page, "voice-ai", { offset: navOffset });
  await dwell(5);
  if (isMobile) {
    await scrollWithin(page, "voice-ai", 0.22);
    await dwell(3);
  }
  await click(page, '[data-testid="voice-play"]', 2500);
  await dwell(14); // let the transcript advance and the sphere react
  const lang = page.locator('[data-testid="voice-language"]').locator("visible=true").first();
  if (await lang.count()) {
    await lang.selectOption({ index: 1 }).catch(() => {});
    await dwell(3);
  }
  await click(page, '[data-testid="voice-toggle"]', 2000); // pause
  if (isMobile) {
    await scrollWithin(page, "voice-ai", 0.55, 2000);
    await dwell(6);
  } else {
    await clickAll(page, '#voice-ai [role="tab"]', 3500, 4);
  }

  // 8 Omnichannel
  await scrollToSection(page, "omnichannel", { offset: navOffset });
  await dwell(isMobile ? 7 : 12);
  if (isMobile) {
    await scrollWithin(page, "omnichannel", 0.5);
    await dwell(8);
  }

  // 9 Features bento (10)
  await scrollToSection(page, "features", { offset: navOffset });
  await dwell(8);
  for (const f of isMobile ? [0.15, 0.3, 0.45, 0.6, 0.75, 0.9] : [0.35, 0.65]) {
    await scrollWithin(page, "features", f, 2200);
    await dwell(isMobile ? 6 : 8);
  }

  // 10 Use cases
  await scrollToSection(page, "use-cases", { offset: navOffset });
  await dwell(4);
  await clickAll(page, '#use-cases [role="tab"]', 5500, 4);
  if (isMobile) {
    await scrollWithin(page, "use-cases", 0.5);
    await dwell(5);
  }

  // 11 Real estate intelligence
  await scrollToSection(page, "intelligence", { offset: navOffset });
  await dwell(8);
  for (const f of isMobile ? [0.25, 0.5, 0.75] : [0.4]) {
    await scrollWithin(page, "intelligence", f, 2200);
    await dwell(8);
  }

  // 12 Integrations
  await scrollToSection(page, "integrations", { offset: navOffset });
  await dwell(isMobile ? 6 : 12);
  if (isMobile) {
    for (const f of [0.3, 0.6]) {
      await scrollWithin(page, "integrations", f, 2200);
      await dwell(6);
    }
  } else {
    await scrollWithin(page, "integrations", 0.45);
    await dwell(5);
  }

  // 13 Mobile CRM
  await scrollToSection(page, "mobile", { offset: navOffset });
  await dwell(isMobile ? 8 : 14);
  if (isMobile) {
    await scrollWithin(page, "mobile", 0.5);
    await dwell(8);
  }

  // 14 Comparison
  await scrollToSection(page, "compare", { offset: navOffset });
  await dwell(5);
  const scroller = page.locator('[data-testid="comparison-scroll"]').locator("visible=true").first();
  if (await scroller.count()) {
    for (const x of isMobile ? [180, 360, 540, 0] : [0]) {
      await scroller.evaluate((el, v) => el.scrollTo({ left: v, behavior: "smooth" }), x);
      await dwell(2.6);
    }
  }
  if (isMobile) {
    await scrollWithin(page, "compare", 0.5);
    await dwell(5);
  }
  await dwell(3);

  // 15 FAQs
  await scrollToSection(page, "faq", { offset: navOffset });
  await dwell(3);
  await clickAll(page, '[data-testid="faq"] button[aria-expanded]', 3200, 7);
  await dwell(2);

  // 16 Final CTA + form
  await scrollToSection(page, "final-cta", { offset: navOffset });
  await dwell(6);
  await openAndCloseDemo(page, '[data-testid="cta-demo"]');

  // 17 Footer
  await scrollToSection(page, "footer", { offset: navOffset });
  await dwell(6);

  // Back to top
  await smoothScrollTo(page, 0, 4000);
  await dwell(4);
}

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: isMobile ? 2 : 1,
    isMobile,
    hasTouch: isMobile,
    recordVideo: { dir: outDir, size: videoSize },
  });
  const page = await context.newPage();
  const started = Date.now();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await sleep(800);

  if (mode === "hero-desktop") await runHeroDesktop(page);
  else if (mode === "hero-mobile") await runHeroMobile(page);
  else await runFull(page);

  const video = page.video();
  await context.close();
  const file = await video.path();
  const target = path.join(outDir, `${mode}.webm`);
  fs.renameSync(file, target);
  await browser.close();
  console.log(JSON.stringify({ mode, file: target, seconds: Math.round((Date.now() - started) / 1000) }));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
