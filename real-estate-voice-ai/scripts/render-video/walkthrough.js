/* Records the 60–90s product walkthrough from the live static site at 1920×1080.
 * Scenes are real page states (hero story, dashboard, voice player, form) with an
 * injected caption bar. Output: preview/raw/product-walkthrough.webm
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE_URL || "http://localhost:4173/";
const outDir = process.argv[2] || path.join(process.cwd(), "preview", "raw");
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const OVERLAY = `
  const root = document.createElement('div'); root.id = 'wt-overlay';
  root.innerHTML = \`
    <style>
      #wt-overlay{position:fixed;inset:0;pointer-events:none;z-index:2147483000;font-family:var(--font-sans),Inter,system-ui,sans-serif}
      #wt-cap{position:absolute;left:50%;bottom:48px;transform:translateX(-50%);max-width:1180px;padding:18px 30px;border-radius:18px;
        background:rgba(13,11,22,.86);color:#fff;font-size:28px;line-height:1.3;letter-spacing:-.01em;box-shadow:0 20px 60px rgba(0,0,0,.35);
        opacity:0;transition:opacity .5s ease, transform .5s ease;backdrop-filter:blur(10px);text-align:center}
      #wt-cap.show{opacity:1}
      #wt-cap b{color:#b8a4ff;font-weight:600;display:block;font-size:16px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}
      #wt-end{position:absolute;inset:0;background:#0d0b16;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;
        opacity:0;transition:opacity .8s ease;text-align:center}
      #wt-end.show{opacity:1}
      #wt-end h1{font-family:var(--font-display),Inter,system-ui,sans-serif;font-size:76px;letter-spacing:-.025em;margin:0 0 20px;font-weight:500;line-height:1.05}
      #wt-end p{font-size:30px;color:rgba(255,255,255,.65);margin:0 0 40px}
      #wt-end .btn{background:#fff;color:#17171b;font-size:28px;font-weight:600;padding:20px 44px;border-radius:999px}
      #wt-end .glow{position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(101,66,245,.35),transparent 65%);top:50%;left:50%;transform:translate(-50%,-50%)}
    </style>
    <div id="wt-cap"></div>
    <div id="wt-end"><div class="glow"></div><h1 style="position:relative">Ready to turn enquiries<br/>into qualified buyers?</h1><p style="position:relative">Book a demo and hear the AI voice agent on your own lead flow.</p><div class="btn" style="position:relative">Book a Demo</div></div>\`;
  document.body.appendChild(root);
`;

async function caption(page, step, text) {
  await page.evaluate(({ step, text }) => {
    const c = document.getElementById("wt-cap");
    c.classList.remove("show");
    setTimeout(() => { c.innerHTML = `<b>${step}</b>${text}`; c.classList.add("show"); }, 450);
  }, { step, text });
}
async function hideCaption(page) {
  await page.evaluate(() => document.getElementById("wt-cap").classList.remove("show"));
}

async function smoothScrollTo(page, targetY, durationMs) {
  const startY = await page.evaluate(() => window.scrollY);
  const steps = Math.max(1, Math.round(durationMs / 40));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps; const e = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    await page.evaluate((v) => window.scrollTo(0, v), Math.round(startY + (targetY - startY) * e));
    await sleep(40);
  }
}
async function goTo(page, id, offset = 72, dur = 1800) {
  const y = await page.evaluate(({ id, offset }) => { const el = document.getElementById(id); if (!el) return 0; return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - offset)); }, { id, offset });
  await smoothScrollTo(page, y, dur);
}
async function clickVisible(page, sel) {
  const l = page.locator(sel).locator("visible=true").first();
  if (await l.count()) { await l.hover().catch(() => {}); await sleep(300); await l.click({ timeout: 3000 }).catch(() => {}); }
}

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir: outDir, size: { width: 1920, height: 1080 } } });
  const page = await context.newPage();
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(OVERLAY);
  await sleep(600);

  // Scene 1 — Intro (hero, story at t≈0–6s: notification arrives)
  await caption(page, "01 · Introduction", "Meet the AI sales layer for real estate teams: every enquiry answered, qualified and booked.");
  await sleep(6500);
  // Scene 2 — Lead arrives + AI calls (story 2.4s→13s)
  await caption(page, "02 · A new lead arrives", "A buyer enquires from a portal or ad. Within seconds, Aria, the AI voice agent, places the call.");
  await sleep(7000);
  // Scene 3 — Conversation
  await caption(page, "03 · Natural conversation", "Aria talks like a trained sales executive: configuration, budget, location, purpose, timeline.");
  await sleep(6500);
  // Scene 4 — Qualification card fills (13.6s→18s)
  await caption(page, "04 · Structured qualification", "Answers become a structured buyer profile: 3 BHK, ₹2 Crore, North Bengaluru, self-use, 6 months.");
  await sleep(6000);
  // Scene 5 — Site visit + WhatsApp (18.6s→25s)
  await caption(page, "05 · Site visit booked", "The visit is scheduled on the spot and confirmed over WhatsApp with the brochure and location.");
  await sleep(7000);

  // Scene 6 — Dashboard
  await hideCaption(page);
  await goTo(page, "results");
  await caption(page, "06 · Live performance", "Every call, outcome and booking lands in one dashboard: leads, campaigns, call intelligence and visits.");
  await sleep(4000);
  const tabs = page.locator('#results [role="tab"]').locator("visible=true");
  for (const i of [1, 3]) { await tabs.nth(i).click().catch(() => {}); await sleep(3200); }

  // Scene 7 — Voice agents
  await hideCaption(page);
  await goTo(page, "voice-ai");
  await caption(page, "07 · AI voice agents", "Play sample conversations in English, Hindi and Hinglish. The sphere reacts to the audio level in real time.");
  await sleep(1500);
  await clickVisible(page, '[data-testid="voice-play"]');
  await sleep(8000);
  await clickVisible(page, '[data-testid="voice-toggle"]');

  // Scene 8 — Omnichannel
  await hideCaption(page);
  await goTo(page, "omnichannel");
  await caption(page, "08 · Omnichannel follow-up", "Voice, WhatsApp, SMS and email work together, so no buyer waits on a callback.");
  await sleep(7000);

  // Scene 9 — Intelligence
  await hideCaption(page);
  await goTo(page, "intelligence");
  await caption(page, "09 · Real estate intelligence", "Aria asks the ten questions a great sales executive asks, and scores every lead.");
  await sleep(7000);

  // Scene 10 — Integrations + mobile
  await hideCaption(page);
  await goTo(page, "integrations");
  await caption(page, "10 · Fits your stack", "Lead sources in, CRM and WhatsApp out. Integrations shown are planned connections.");
  await sleep(6000);

  // Scene 11 — Book a demo (open the form), then end card
  await hideCaption(page);
  await goTo(page, "final-cta");
  await caption(page, "11 · Book a demo", "Request a demo in under a minute: your projects, languages and CRM.");
  await sleep(2500);
  await clickVisible(page, '[data-testid="cta-demo"]');
  await sleep(4500);
  await page.keyboard.press("Escape");
  await hideCaption(page);
  await sleep(600);
  await page.evaluate(() => document.getElementById("wt-end").classList.add("show"));
  await sleep(5000);

  const video = page.video();
  await context.close();
  const file = await video.path();
  const target = path.join(outDir, "product-walkthrough.webm");
  fs.renameSync(file, target);
  await browser.close();
  console.log(JSON.stringify({ file: target, seconds: Math.round((Date.now() - t0) / 1000) }));
})().catch((e) => { console.error(e); process.exit(1); });
