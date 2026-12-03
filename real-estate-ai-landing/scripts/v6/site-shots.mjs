#!/usr/bin/env node
/**
 * Complete screenshots of the improved page and the review page (NOT part of the site bundle):
 *   preview/v6/site/full-website-{desktop,mobile}-v6.jpg   whole page
 *   preview/v6/site/{desktop,mobile}/NN-<section>.png       each of the 18 sections
 *   preview/v6/review-page-{desktop,mobile}.jpg              the /v6 review page
 * Animations run to their final state first (the page is scrolled through slowly).
 * Usage: node scripts/v6/site-shots.mjs [baseUrl]
 */
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const out = join(root, 'preview/v6/site');
const browser = await chromium.launch();
const settle = async (p) => { const h = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(160); } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800); };
for (const mode of ['desktop', 'mobile']) {
  const mobile = mode === 'mobile';
  const ctx = await browser.newContext(mobile ? { ...devices['iPhone 13'], deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const dir = join(out, mode); mkdirSync(dir, { recursive: true });
  await p.goto(`${base}/v6/site`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await settle(p);
  const ids = await p.locator('[data-v6-section]').evaluateAll((els) => els.map((e) => e.dataset.v6Section));
  for (const [i, id] of ids.entries()) { const loc = p.locator(`[data-v6-section="${id}"]`); await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    await loc.screenshot({ path: join(dir, `${String(i + 1).padStart(2, '0')}-${id}.png`), animations: 'disabled' }); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
  if (mobile) await ctx.close();
  const c2 = mobile ? await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1.5 }) : ctx; const q = mobile ? await c2.newPage() : p;
  if (mobile) { await q.goto(`${base}/v6/site`, { waitUntil: 'networkidle' }); await settle(q); }
  await q.screenshot({ path: join(out, `full-website-${mode}-v6.jpg`), type: 'jpeg', quality: 82, fullPage: true, animations: 'disabled' });
  await q.goto(`${base}/v6`, { waitUntil: 'networkidle' }); await settle(q);
  await q.screenshot({ path: join(root, `preview/v6/review-page-${mode}.jpg`), type: 'jpeg', quality: 80, fullPage: true, animations: 'disabled' });
  console.log(mode, ids.length, 'sections');
  await c2.close();
}
await browser.close();
