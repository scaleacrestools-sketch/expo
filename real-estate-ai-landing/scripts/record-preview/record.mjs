#!/usr/bin/env node
/**
 * Real-time review recordings of the landing page (NOT part of the site bundle).
 * Captures Chrome's compositor frames via CDP Page.startScreencast with their real timestamps, then
 * FFmpeg rebuilds a constant 30 fps video with each frame held for exactly as long as it was on screen.
 * Nothing is sped up. A visible cursor (desktop) / tap ripple (mobile) is injected only during recording.
 * Usage: node scripts/record-preview/record.mjs desktop|mobile [baseUrl]   (captures frames)
 *        node scripts/record-preview/record.mjs encode desktop|mobile     (builds the MP4)
 * Output: preview/hero-options/full-website-desktop-preview.mp4 · preview/hero-options/full-website-mobile-preview.mp4
 */
import { chromium, devices } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const encodeOnly = process.argv[2] === 'encode';
const mode = (encodeOnly ? process.argv[3] : process.argv[2]) || 'desktop';
const base = (!encodeOnly && process.argv[3]) || 'http://localhost:4173/';
const mobile = mode === 'mobile';
const W = mobile ? 390 : 1920, H = mobile ? 844 : 1080, DSF = mobile ? 2 : 1;
const frameDir = join(root, `.cache/rec-${mode}`);
if (encodeOnly) { encode(); process.exit(0); }
rmSync(frameDir, { recursive: true, force: true }); mkdirSync(frameDir, { recursive: true });

/** Rebuild a constant 30 fps video from the captured frames and their real timestamps (no speed change). */
function encode() {
  mkdirSync(join(root, 'preview/hero-options'), { recursive: true });
  const out = join(root, `preview/hero-options/full-website-${mode}-preview.mp4`);
  const scale = mobile ? 'scale=780:1688:flags=lanczos' : 'scale=1920:1080:flags=lanczos';
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(frameDir, 'list.txt'), '-vf', `${scale},fps=30,format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-movflags', '+faststart', '-r', '30', out]);
  console.log(mode, 'encoded', out);
}
const browser = encodeOnly ? null : await chromium.launch();
const ctx = await browser.newContext(mobile ? { ...devices['iPhone 13'], deviceScaleFactor: DSF } : { viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(base, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({ content: `
  #rec-cursor{position:fixed;left:0;top:0;width:22px;height:22px;z-index:2147483647;pointer-events:none;transition:transform .9s cubic-bezier(.45,0,.2,1);transform:translate(960px,700px)}
  #rec-cursor svg{filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}
  .rec-tap{position:fixed;z-index:2147483647;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(164,139,255,.45);border:2px solid rgba(255,255,255,.85);animation:rec-tap .6s ease-out forwards}
  @keyframes rec-tap{from{transform:scale(.4);opacity:1}to{transform:scale(1.4);opacity:0}}
  html{scroll-behavior:auto!important}` });
if (!mobile) await page.evaluate(() => { const d = document.createElement('div'); d.id = 'rec-cursor'; d.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>'; document.body.appendChild(d); });

const wait = (ms) => page.waitForTimeout(ms);
const scrollY = (y, ms = 1400) => page.evaluate(([y, ms]) => new Promise((r) => {
  const s = window.scrollY, d = y - s, t0 = performance.now();
  const f = (n) => { const k = Math.min(1, (n - t0) / ms); const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; window.scrollTo(0, s + d * e); k < 1 ? requestAnimationFrame(f) : r(); };
  requestAnimationFrame(f);
}), [y, ms]);
const topOf = (sel) => page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect().top + window.scrollY : null; }, sel);
const heightOf = (sel) => page.evaluate((sel) => document.querySelector(sel)?.getBoundingClientRect().height ?? 0, sel);
/** Scroll to a section, then step through it so tall sections are fully shown. */
async function visit(sel, holdMs = 4000, opts = {}) {
  const off = mobile ? 72 : 96; // keeps section headings clear of the sticky navbar
  const y = await topOf(sel); if (y == null) { console.warn('missing', sel); return; }
  await scrollY(Math.max(0, y - off), opts.ms ?? 2400); await wait(holdMs);
  if (opts.walk === false) return;
  const h = await heightOf(sel); let pos = y - off;
  while (pos + H < y + h - 40) { pos = Math.min(pos + H * 0.7, y + h - H); await scrollY(pos, 2200); await wait(opts.step ?? 5500); }
}
/** Scroll so one element is fully in view (used for panels that sit low in a tall section). */
async function focus(sel, holdMs = 1500, off = mobile ? 76 : 110) { const y = await topOf(sel); if (y == null) { console.warn('missing', sel); return; } await scrollY(Math.max(0, y - off), 2000); await wait(holdMs); }
async function point(loc) {
  // Never jump: if the target is outside the comfortable part of the screen, glide to it.
  { const b0 = await loc.boundingBox({ timeout: 4000 }).catch(() => null);
    if (b0 && (b0.y < (mobile ? 76 : 100) || b0.y + b0.height > H - 60)) { const cur = await page.evaluate(() => scrollY); await scrollY(Math.max(0, cur + b0.y - H * 0.42), 1600); await wait(500); } }
  if (!(await loc.count())) return null; const b = await loc.boundingBox({ timeout: 4000 }).catch(() => null); if (!b) return null;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  if (!mobile) { await page.evaluate(([x, y]) => { document.getElementById('rec-cursor').style.transform = `translate(${x - 4}px,${y - 2}px)`; }, [x, y]); await wait(950); await page.mouse.move(x, y, { steps: 8 }); }
  return { x, y };
}
async function click(sel, after = 2500) {
  const loc = page.locator(sel).filter({ visible: true }).first();
  const p = await point(loc); if (!p) { console.warn('no target', sel); return; }
  if (mobile) await page.evaluate(([x, y]) => { const t = document.createElement('div'); t.className = 'rec-tap'; t.style.left = x + 'px'; t.style.top = y + 'px'; document.body.appendChild(t); setTimeout(() => t.remove(), 700); }, [p.x, p.y]);
  // Click exactly where the cursor is. (locator.click() may auto-scroll the page, which shows up as a jump.)
  if (mobile) await page.touchscreen.tap(p.x, p.y); else { await page.mouse.down(); await wait(70); await page.mouse.up(); }
  await wait(after);
}
async function hover(sel, after = 2500) { const p = await point(page.locator(sel).filter({ visible: true }).first()); if (p) await wait(after); }

// Start capturing.
const cdp = await ctx.newCDPSession(page);
const frames = []; let n = 0;
cdp.on('Page.screencastFrame', async (f) => {
  const file = join(frameDir, `f${String(n++).padStart(6, '0')}.jpg`);
  writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ t: f.metadata.timestamp, file });
  await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: W * DSF, maxHeight: H * DSF, everyNthFrame: 1 });
const t0 = Date.now();

// Review pacing: every section is held 6–10 s, tall sections are walked in steps, scrolling takes 2+ s.
if (!mobile) {
  await wait(19000);                                        // navigation + hero: one full 17 s product story
  await hover('[data-testid="hero-demo"]', 1500); await hover('[data-testid="hero-video"]', 1500);
  await click('[data-testid="hero-demo"]', 5000);           // demo booking modal opens
  await page.keyboard.press('Escape'); await wait(2000);    // and closes
  await visit('#top', 1000, { step: 6000 });                // rest of the hero dashboard
  await visit('#trusted', 6500, { walk: false });
  await visit('#problem', 9000, { step: 6000 });
  await visit('#funnel', 6000, { walk: false });
  await click('[data-testid="funnel-manual"]', 4000); await click('[data-testid="funnel-ai"]', 4000);
  await visit('#performance', 7000, { walk: false });
  await hover('[data-testid="performance-dashboard"] svg', 3500);
  await click('[data-testid="range-30d"]', 4000);
  await visit('#performance', 500, { step: 6500, ms: 400 });
  await visit('#how-it-works', 7000, { walk: false });
  await click('[data-testid="step-1"]', 6000); await click('[data-testid="step-2"]', 6000); await click('[data-testid="step-4"]', 6000);
  await click('[data-testid="step-0"]', 2500);                // back to step 1: its demo has a fixed height, so the sections below stay still
  await visit('#voice-agents', 6000, { walk: false });
  await focus('[role="tablist"][aria-label="Sample call scenarios"]', 2500, 130);   // player and transcript fully in view
  await click('[data-testid="voice-play"]', 9000); await click('[data-testid="voice-play"]', 1500);
  await click('[data-testid="voice-tab-1"]', 3000); await click('[data-testid="voice-lang-hi"]', 3500);
  await visit('#omnichannel', 5000, { walk: false });
  await focus('[data-testid="omnichannel"]', 13000, 120);   // the seven-step sequence, diagram fully in view
  await hover('[data-testid="oc-node-1"]', 3000);
  await visit('#features', 7000, { step: 7000 });
  await visit('#use-cases', 6000, { walk: false });
  await focus('[role="tablist"][aria-label="Audiences"]', 2000, 130);
  await click('[data-testid="uc-tab-1"]', 5000); await click('[data-testid="uc-tab-2"]', 5000); await click('[data-testid="uc-tab-3"]', 5000);
  await visit('#qualification', 5000, { walk: false });
  await focus('[data-testid="qualification-demo"]', 13000, 120); // conversation filling the CRM record
  await visit('#qualification', 500, { step: 6000, ms: 400 });
  await visit('#integrations', 5000, { walk: false });
  await focus('[data-testid="integrations"]', 10000, 120);  // one full 9 s integration cycle
  await hover('[data-testid="integration-card"] >> nth=8', 3500);
  await visit('#mobile', 6000, { walk: false });
  await click('[data-testid="mobile-tab-1"]', 5000); await click('[data-testid="mobile-tab-0"]', 3500);
  await visit('#compare', 8000, { step: 6000 });
  await visit('#faq', 5000, { walk: false });
  await click('[data-testid="faq-q-1"]', 5000); await click('[data-testid="faq-q-3"]', 5000);
  await visit('#cta', 7000, { walk: false });
  await hover('[data-testid="cta-demo"]', 2500);
  await scrollY(await page.evaluate(() => document.body.scrollHeight - innerHeight), 2600); await wait(8000);  // full footer
} else {
  await wait(6000);                                         // navigation + hero top
  await click('[data-testid="mobile-menu-button"]', 4500);  // mobile navigation opens
  await click('[data-testid="mobile-menu-button"]', 2500);  // and closes
  await visit('#top', 3000, { step: 8000 });                // complete mobile hero and dashboard story
  await visit('#trusted', 6500, { walk: false });
  await visit('#problem', 6500, { step: 6500 });
  await visit('#funnel', 6000, { step: 5500 });
  await visit('#funnel', 1500, { walk: false, ms: 1200 });
  await click('[data-testid="funnel-manual"]', 4000); await click('[data-testid="funnel-ai"]', 3000);
  await visit('#performance', 6500, { step: 6000 });
  await visit('#how-it-works', 6500, { walk: false });
  await click('[data-testid="step-m-1"]', 6000); await click('[data-testid="step-m-2"]', 6000); await click('[data-testid="step-m-4"]', 6000);
  await click('[data-testid="step-m-0"]', 2500);              // back to step 1 (fixed-height demo)
  await visit('#voice-agents', 5000, { walk: false });
  await click('[data-testid="voice-tab-2"]', 2500); await click('[data-testid="voice-lang-hinglish"]', 2500);
  await click('[data-testid="voice-play"]', 7000); await click('[data-testid="voice-play"]', 1500);
  await visit('#voice-agents', 1500, { step: 5500, ms: 1000 });
  await visit('#omnichannel', 7000, { step: 7000 });
  await visit('#features', 6500, { step: 5500 });
  await visit('#use-cases', 6000, { walk: false });
  await click('[data-testid="uc-tab-1"]', 4500);
  await visit('#use-cases', 1500, { step: 5500, ms: 1000 });
  await visit('#qualification', 7000, { step: 6000 });
  await visit('#integrations', 7000, { step: 7000 });
  await visit('#mobile', 6000, { step: 5500 });
  await click('[data-testid="mobile-tab-1"]', 5000);
  await visit('#compare', 6500, { walk: false });
  await click('[data-testid="compare-vs-2"]', 4000);        // comparison: switch the compared column
  await visit('#compare', 1500, { step: 5500, ms: 1000 });
  await visit('#faq', 5000, { walk: false });
  await click('[data-testid="faq-q-1"]', 5000); await click('[data-testid="faq-q-2"]', 5000);
  await visit('#cta', 6000, { walk: false });
  await click('[data-testid="cta-demo"]', 6000);            // demo booking form opens
  await page.keyboard.press('Escape'); await wait(2000);
  await scrollY(await page.evaluate(() => document.body.scrollHeight - innerHeight), 2600); await wait(8000);  // complete footer
}
const stopAt = Date.now() / 1000; // the browser sends no frames while nothing moves, so the last frame is held until here
await cdp.send('Page.stopScreencast');
const realSecs = (Date.now() - t0) / 1000;
await browser.close();

// Rebuild a constant-frame-rate video from the real frame timestamps (no speed change).
const list = frames.map((f, i) => `file '${f.file}'\nduration ${Math.max(0.001, ((frames[i + 1]?.t ?? Math.max(f.t + 1, stopAt)) - f.t)).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`;
writeFileSync(join(frameDir, 'list.txt'), list);
console.log(mode, 'captured', frames.length, 'frames in', realSecs.toFixed(1), 's of wall clock. Run: node scripts/record-preview/record.mjs encode', mode);
