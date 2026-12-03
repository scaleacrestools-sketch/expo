// @ts-check
const { test, expect } = require("@playwright/test");

const sections = ["hero", "built-for", "problem", "funnel", "results", "how-it-works", "voice-ai", "omnichannel", "features", "use-cases", "intelligence", "integrations", "mobile", "compare", "faq", "cta"];

test.describe("website", () => {
  /** @type {string[]} */
  let errors = [];
  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    // Track failed responses by URL; the audio availability probe (HEAD /assets/audio/*) is expected to 404 in this preview.
    page.on("response", (r) => { if (r.status() >= 400 && !/\/assets\/audio\//.test(r.url())) errors.push(`HTTP ${r.status()} ${r.url()}`); });
    page.on("requestfailed", (r) => errors.push("REQFAIL " + r.url()));
    await page.goto("/");
    await page.waitForLoadState("networkidle");
  });
  test.afterEach(() => { expect(errors, errors.join("\n")).toEqual([]); });

  test("all 18 sections render, no horizontal overflow, assets load", async ({ page }) => {
    await expect(page.getByTestId("nav")).toBeVisible();
    for (const id of sections) await expect(page.locator(`#${id}`)).toHaveCount(1);
    await expect(page.getByTestId("footer")).toBeVisible();
    const scrolled = await page.evaluate(() => { window.scrollTo(300, 0); const x = window.scrollX; window.scrollTo(0, 0); return x; });
    expect(scrolled).toBe(0);
    const broken = await page.evaluate(() => Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    expect(broken).toEqual([]);
    // every anchor href="#x" points to an existing element
    const missing = await page.evaluate(() => Array.from(document.querySelectorAll('a[href^="#"]')).map((a) => a.getAttribute("href")).filter((h) => h && h.length > 1 && h !== "#demo" && !document.querySelector(h)));
    expect(missing).toEqual([]);
  });

  test("navigation: dropdowns and anchor links", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "desktop only");
    await page.getByTestId("nav-solutions").click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.getByRole("menuitem", { name: /AI Voice Agents/ }).click();
    await page.waitForTimeout(800);
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBeGreaterThan(500);
    await page.keyboard.press("Escape");
  });

  test("mobile menu opens, lists links and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.getByTestId("nav-mobile-toggle").click();
    await expect(page.getByTestId("nav-mobile-menu")).toBeVisible();
    await page.getByTestId("nav-mobile-menu").getByRole("link", { name: "How It Works" }).click();
    await expect(page.getByTestId("nav-mobile-menu")).toBeHidden();
  });

  test("demo form: validation, loading and simulated success", async ({ page }) => {
    await page.getByTestId("hero-demo").click();
    const form = page.getByTestId("demo-form");
    await expect(form).toBeVisible();
    await page.getByTestId("demo-submit").click();
    await expect(form.getByText("Please enter your full name.")).toBeVisible();
    await form.locator("#f-name").fill("Test User");
    await form.locator("#f-email").fill("test@example.com");
    await form.locator("#f-phone").fill("+91 98765 43210");
    await form.locator("#f-company").fill("Example Realty");
    await form.locator("#f-type").selectOption("Real Estate Developer");
    await form.locator("#f-volume").selectOption("1,000–5,000");
    await form.locator("#f-time").selectOption({ index: 1 });
    await form.getByRole("checkbox").check();
    await page.getByTestId("demo-submit").click();
    await expect(page.getByTestId("demo-success")).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId("demo-success")).toContainText("simulated");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("demo-success")).toBeHidden();
  });

  test("video modal opens and reports bundled video", async ({ page }) => {
    await page.getByTestId("hero-video").click();
    const dialog = page.getByRole("dialog", { name: "Product Walkthrough" });
    await expect(dialog).toBeVisible();
    const video = page.getByTestId("walkthrough-video");
    await expect(video).toBeVisible();
    const hasSrc = await video.evaluate((v) => Array.from(v.querySelectorAll("source")).length > 0);
    expect(hasSrc).toBeTruthy();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("voice player: tabs, play/pause, seek, restart, transcript sync, language", async ({ page }) => {
    await page.locator("#voice-ai").scrollIntoViewIfNeeded();
    await page.getByRole("tab", { name: "Site Visit Booking" }).click();
    const player = page.locator("#voice-ai").getByTestId("voice-player");
    await expect(player.getByText("Site visit requested.")).toBeVisible();
    await expect(player.getByTestId("voice-mode")).not.toHaveText("Checking audio…", { timeout: 5000 });
    const mode = await player.getByTestId("voice-mode").textContent();
    await player.getByTestId("voice-play").click();
    await expect(player.getByTestId("voice-toggle")).toContainText("Pause");
    await page.waitForTimeout(1500);
    await expect(player.getByTestId("voice-transcript").locator('[aria-current="true"]')).toHaveCount(1);
    await player.getByTestId("voice-toggle").click();
    await expect(player.getByTestId("voice-toggle")).toContainText("Play");
    await player.getByTestId("voice-seek").fill("10");
    const activeAfterSeek = await player.getByTestId("voice-transcript").locator('[aria-current="true"]').count();
    expect(activeAfterSeek).toBeLessThanOrEqual(1);
    await player.getByTestId("voice-restart").click();
    await expect(player.getByTestId("voice-toggle")).toContainText("Pause");
    await player.getByTestId("voice-toggle").click();
    await player.getByTestId("voice-language").selectOption("Hindi");
    await expect(player.getByTestId("voice-mode")).not.toHaveText("Checking audio…", { timeout: 5000 });
    test.info().annotations.push({ type: "audio-mode", description: String(mode) });
  });

  test("sample call modal from hero", async ({ page }) => {
    await page.getByTestId("hero-sample-call").click();
    const dialog = page.getByRole("dialog", { name: "Hear a Sample Call" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByTestId("voice-play")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("product screen selector shows different screens", async ({ page }) => {
    await page.locator("#results").scrollIntoViewIfNeeded();
    const names = ["Lead Management", "Campaigns", "Call Intelligence", "Site Visits"];
    const seen = new Set();
    for (const n of names) {
      await page.getByRole("tab", { name: n, exact: true }).click();
      const html = await page.getByRole("tabpanel").filter({ has: page.getByTestId("dashboard") }).innerHTML();
      seen.add(html.length);
    }
    expect(seen.size).toBe(names.length);
    await expect(page.getByText("AI summary")).toBeHidden();
    await page.getByRole("tab", { name: "Call Intelligence", exact: true }).click();
    await expect(page.getByText("AI summary")).toBeVisible();
  });

  test("workflow steps change the stage visual", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "desktop step selector");
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();
    await page.getByTestId("step-2").click();
    await expect(page.locator("#how-it-works").getByText("Campaign setup").locator("visible=true")).toBeVisible();
    await page.getByTestId("step-5").click();
    await expect(page.locator("#how-it-works").getByText("CRM updated").locator("visible=true")).toBeVisible();
  });

  test("use-case tabs show distinct visuals and are keyboard accessible", async ({ page }) => {
    await page.locator("#use-cases").scrollIntoViewIfNeeded();
    const tab = page.getByRole("tab", { name: "Real Estate Developers" });
    await tab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Channel Partners & Brokerages" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Prioritized buyers across 3 projects")).toBeVisible();
    await page.getByRole("tab", { name: "Call Centres" }).click();
    await expect(page.getByText(/Bulk campaign/)).toBeVisible();
  });

  test("faq accordion toggles", async ({ page }) => {
    await page.locator("#faq").scrollIntoViewIfNeeded();
    const btn = page.getByRole("button", { name: "Will AI replace my sales team?" });
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(/AI handles repetitive outreach/)).toBeVisible();
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "false");
  });

  test("comparison table scrolls horizontally on mobile", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    const sc = page.getByTestId("comparison-scroll");
    await sc.scrollIntoViewIfNeeded();
    await expect.poll(() => sc.evaluate((el) => el.scrollWidth > el.clientWidth)).toBeTruthy();
    // Sections hydrate lazily; poll so the scroll is applied to the hydrated node.
    await expect.poll(async () => { await sc.evaluate((el) => (el.scrollLeft = 200)); return sc.evaluate((el) => el.scrollLeft); }).toBeGreaterThan(0);
  });

  test("integrations and omnichannel render the right layout per viewport", async ({ page, isMobile }) => {
    await page.locator("#integrations").scrollIntoViewIfNeeded();
    await expect(page.getByTestId(isMobile ? "integrations-mobile" : "integrations-desktop")).toBeVisible();
    await expect(page.getByTestId(isMobile ? "omni-mobile" : "omni-desktop")).toBeVisible();
    await expect(page.getByTestId("integration-meta").locator("visible=true").first()).toBeVisible();
  });

  test("hero story animates cards over time", async ({ page }) => {
    await page.waitForTimeout(16000);
    await expect(page.getByTestId("qualification-card").locator("visible=true").first()).toBeVisible();
  });

  test("keyboard: tab reaches CTA and Escape closes modal", async ({ page }) => {
    await page.keyboard.press("Tab");
    for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(["A", "BUTTON"]).toContain(focused);
    await page.getByTestId("cta-demo").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("demo-form")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("demo-form")).toBeHidden();
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("page is usable and shows final hero state statically", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1500);
    await expect(page.getByTestId("call-card").locator("visible=true").first()).toBeVisible();
    await expect(page.getByTestId("site-visit-card").locator("visible=true").first()).toBeVisible();
    await page.getByTestId("hero-demo").click();
    await expect(page.getByTestId("demo-form")).toBeVisible();
  });
});
