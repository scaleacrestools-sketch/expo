// Hero screenshots for the five V6 concepts: 1920x1080 desktop and a 390x844 phone viewport (2x).
// Usage: node scripts/v6/hero-shots.mjs [base]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const base = process.argv[2] ?? 'http://localhost:4173';
mkdirSync('preview/v6/heroes', { recursive: true }); mkdirSync('public/v6/shots', { recursive: true });
const WAIT = { '01': 5200, '02': 5200, '03': 7600, '04': 8300, '05': 5200 };
const b = await chromium.launch();
for (const id of ['01', '02', '03', '04', '05']) {
  for (const [mode, opt] of [['desktop', { viewport: { width: 1920, height: 1080 } }], ['mobile', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
    const c = await b.newContext(opt); const p = await c.newPage();
    await p.goto(`${base}/v6/concept-${id}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(WAIT[id]);
    await p.screenshot({ path: `preview/v6/heroes/hero-concept-${id}-${mode}.png` });
    await p.screenshot({ path: `public/v6/shots/hero-concept-${id}-${mode}.jpg`, type: 'jpeg', quality: 80 });
    if (mode === 'mobile') await p.screenshot({ path: `preview/v6/heroes/hero-concept-${id}-mobile-full.png`, fullPage: true });
    console.log(id, mode, 'overflowX', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'h', await p.evaluate(() => document.documentElement.scrollHeight));
    await c.close();
  }
}
await b.close();
