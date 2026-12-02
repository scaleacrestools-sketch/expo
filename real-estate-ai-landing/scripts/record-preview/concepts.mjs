#!/usr/bin/env node
/**
 * V5 Phase 1 review media for the three hero concepts (NOT part of the site bundle).
 *  - Screenshots: 1440 × 900 desktop and 390 px mobile (full page) for each concept.
 *  - Recordings: ~26 s, real time (compositor frames placed at their real timestamps, nothing sped up), 1440 × 900.
 * Usage: node scripts/record-preview/concepts.mjs [baseUrl]
 */
import { chromium, devices } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const out = join(root, 'preview/v5/concepts'); mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

const interactions = {
  // A: watch the silent preview, press play (real audio starts), switch language, pick another sample call.
  a: async (p, w) => { await w(11000); await p.click('[data-testid="cx-a-play"]'); await w(6000); await p.click('[data-testid="cx-a-lang-hinglish"]'); await w(2500); await p.click('[data-testid="cx-a-scenario-1"]'); await w(6500); },
  // B: let the journey run, then pick a step by hand.
  b: async (p, w) => { await w(19500); await p.click('[data-testid="cx-b-step-2"]'); await w(3500); await p.click('[data-testid="cx-b-step-4"]'); await w(3000); },
  // C: silent preview and appointment loop, then play, then choose another sample from the list.
  c: async (p, w) => { await w(11000); await p.click('[data-testid="cx-c-play"]'); await w(6500); await p.click('[data-testid="cx-c-scenario-1"]'); await w(8500); },
};

for (const id of ['a', 'b', 'c']) {
  // Screenshots
  for (const mode of ['desktop', 'mobile']) {
    const ctx = await browser.newContext(mode === 'mobile' ? { ...devices['iPhone 13'], deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.goto(`${base}/concept-${id}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(id === 'b' ? 9000 : 8200); // a mid-story state
    await p.screenshot({ path: join(out, `concept-${id}-${mode}-${mode === 'mobile' ? 390 : 1440}.png`), fullPage: mode === 'mobile' });
    await ctx.close();
  }
  // Recording
  const dir = join(root, `.cache/rec-concept-${id}`); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(`${base}/concept-${id}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const cdp = await ctx.newCDPSession(p); const frames = []; let n = 0;
  cdp.on('Page.screencastFrame', async (f) => { const file = join(dir, `f${String(n++).padStart(5, '0')}.jpg`); writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ t: f.metadata.timestamp, file }); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 });
  await interactions[id](p, (ms) => p.waitForTimeout(ms));
  await cdp.send('Page.stopScreencast'); await ctx.close();
  const list = frames.map((f, i) => `file '${f.file}'\nduration ${Math.max(0.001, (frames[i + 1]?.t ?? f.t + 0.5) - f.t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`;
  writeFileSync(join(dir, 'list.txt'), list);
  const file = join(out, `concept-${id}-animation.mp4`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-vf', 'scale=1440:900:flags=lanczos,fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-movflags', '+faststart', '-r', '30', file]);
  console.log(id, 'frames', frames.length, '→', file);
}
await browser.close();
