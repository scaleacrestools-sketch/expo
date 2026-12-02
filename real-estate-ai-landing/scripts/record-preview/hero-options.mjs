#!/usr/bin/env node
/**
 * Hero option review videos (NOT part of the site bundle). Six files, 30–40 s each, recorded in real time:
 * compositor frames are captured with their real timestamps and rebuilt at a constant 30 fps, so nothing is sped up.
 *   hero-option-0N-desktop.mp4  1920 × 1080
 *   hero-option-0N-mobile.mp4   390 × 844 viewport at 2× → 780 × 1688
 * Usage: node scripts/record-preview/hero-options.mjs [baseUrl] [only e.g. 1d,2m]
 */
import { chromium, devices } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const only = process.argv[3]?.split(',');
const out = join(root, 'preview/hero-options'); mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ids = { 1: 'a', 2: 'b', 3: 'c' };

async function record(n, mode, script) {
  const mobile = mode === 'mobile';
  const W = mobile ? 390 : 1920, H = mobile ? 844 : 1080, DSF = mobile ? 2 : 1;
  const ctx = await browser.newContext(mobile ? { ...devices['iPhone 13'], deviceScaleFactor: 2 } : { viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(`${base}/concept-${ids[n]}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: `
    #rec-cursor{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform}
    #rec-cursor svg{filter:drop-shadow(0 2px 5px rgba(0,0,0,.55))}
    .rec-tap{position:fixed;z-index:2147483647;pointer-events:none;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(143,107,255,.4);border:2px solid rgba(255,255,255,.9);animation:rec-tap .7s ease-out forwards}
    @keyframes rec-tap{from{transform:scale(.4);opacity:1}to{transform:scale(1.5);opacity:0}}
    html{scroll-behavior:auto!important}` });
  let cx = W * 0.5, cy = H * 0.62;
  if (!mobile) await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.id = 'rec-cursor'; d.style.transform = `translate(${x}px,${y}px)`; d.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>'; document.body.appendChild(d); }, [cx, cy]);
  const wait = (ms) => p.waitForTimeout(ms);
  const center = async (sel) => { const loc = p.locator(sel).filter({ visible: true }).first(); const b = await loc.boundingBox(); if (!b) throw new Error('no target ' + sel); return { loc, x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  // Smooth cursor travel (ease in-out, ~0.9 s) so hover states are visible.
  const moveTo = async (x, y, ms = 850) => { const sx = cx, sy = cy, start = Date.now();
    for (;;) { const k = Math.min(1, (Date.now() - start) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; cx = sx + (x - sx) * e; cy = sy + (y - sy) * e;
      await p.mouse.move(cx, cy); await p.evaluate(([a, b]) => { document.getElementById('rec-cursor').style.transform = `translate(${a - 4}px,${b - 2}px)`; }, [cx, cy]); if (k >= 1) break; } };
  const hover = async (sel, hold = 1400) => { const t = await center(sel); await moveTo(t.x, t.y); await wait(hold); };
  const click = async (sel, hold = 1000) => {
    if (mobile) { const loc = p.locator(sel).filter({ visible: true }).first(); await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
      await p.evaluate(([a, c]) => { const t = document.createElement('div'); t.className = 'rec-tap'; t.style.left = a + 'px'; t.style.top = c + 'px'; document.body.appendChild(t); setTimeout(() => t.remove(), 800); }, [x, y]); await wait(250); await loc.click(); }
    else { const t = await center(sel); await moveTo(t.x, t.y); await wait(350); await p.mouse.down(); await wait(70); await p.mouse.up(); }
    await wait(hold); };
  const scrollTo = (y, ms = 1800) => p.evaluate(([y, ms]) => new Promise((r) => { const s = scrollY, d = y - s, t0 = performance.now(); const f = (n) => { const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; window.scrollTo(0, s + d * e); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [y, ms]);
  const topOf = (sel, off = 80) => p.evaluate(([sel, off]) => Math.max(0, document.querySelector(sel).getBoundingClientRect().top + scrollY - off), [sel, off]);

  const dir = join(root, `.cache/rec-hero-${n}-${mode}`); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(p); const frames = []; let k = 0;
  cdp.on('Page.screencastFrame', async (f) => { const file = join(dir, `f${String(k++).padStart(5, '0')}.jpg`); writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ t: f.metadata.timestamp, file }); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W * DSF, maxHeight: H * DSF, everyNthFrame: 1 });
  const t0 = Date.now();
  await script({ p, wait, hover, click, scrollTo, topOf, mobile });
  await cdp.send('Page.stopScreencast'); await ctx.close();
  const list = frames.map((f, i) => `file '${f.file}'\nduration ${Math.max(0.001, (frames[i + 1]?.t ?? f.t + 0.5) - f.t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`;
  writeFileSync(join(dir, 'list.txt'), list);
  const file = join(out, `hero-option-0${n}-${mode}.mp4`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-vf', `scale=${W * DSF}:${H * DSF}:flags=lanczos,fps=30,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-movflags', '+faststart', '-r', '30', file]);
  console.log(`option ${n} ${mode}: ${frames.length} frames, ${((Date.now() - t0) / 1000).toFixed(1)} s wall clock → ${file}`);
}

const scripts = {
  // Option 1: initial design 6 s → hover both buttons → play the call → switch language → pick another sample call → outcome.
  '1d': async ({ wait, hover, click }) => { await wait(6000); await hover('[data-testid="cx-demo"]'); await hover('[data-testid="cx-video"]');
    await click('[data-testid="cx-a-play"]', 7000); await click('[data-testid="cx-a-lang-hinglish"]', 4500); await click('[data-testid="cx-a-scenario-1"]', 11500); },
  '1m': async ({ wait, click, scrollTo, topOf }) => { await wait(6000); await scrollTo(await topOf('[data-testid="cx-a-player"]', 70), 2200); await wait(2500);
    await click('[data-testid="cx-a-play"]', 6500); await scrollTo(await topOf('[data-testid="cx-a-transcript"]', 120), 1800); await wait(4500);
    await scrollTo(await topOf('[data-testid="cx-a-player"]', 70), 1500); await click('[data-testid="cx-a-lang-hi"]', 3000); await click('[data-testid="cx-a-scenario-m-1"]', 2000); await scrollTo(await topOf('[data-testid="cx-a-transcript"]', 120), 1800); await wait(5000); },
  // Option 2: initial design 6 s → hover buttons → the journey runs through all six steps → pick steps by hand.
  '2d': async ({ wait, hover, click }) => { await wait(6000); await hover('[data-testid="cx-demo"]'); await hover('[data-testid="cx-video"]'); await wait(11500);
    await click('[data-testid="cx-b-step-2"]', 3500); await click('[data-testid="cx-b-step-3"]', 3500); await click('[data-testid="cx-b-step-5"]', 4000); },
  '2m': async ({ wait, click, scrollTo, topOf }) => { await wait(6000); await scrollTo(await topOf('[data-testid="cx-b-canvas"]', 70), 2400); await wait(15000);
    await click('[data-testid="cx-b-step-m-1"]', 3500); await click('[data-testid="cx-b-step-m-4"]', 3500); await click('[data-testid="cx-b-step-m-5"]', 3500); },
  // Option 3: initial design 6 s → hover buttons → play → switch language → choose another sample from the list.
  '3d': async ({ wait, hover, click }) => { await wait(6000); await hover('[data-testid="cx-demo"]'); await hover('[data-testid="cx-video"]');
    await click('[data-testid="cx-c-play"]', 7000); await click('[data-testid="cx-c-lang-hinglish"]', 4500); await click('[data-testid="cx-c-scenario-1"]', 11500); },
  '3m': async ({ wait, click, scrollTo, topOf }) => { await wait(6000); await scrollTo(await topOf('[data-testid="cx-c-voice"]', 70), 2200); await wait(2000);
    await click('[data-testid="cx-c-play"]', 7000); await click('[data-testid="cx-c-lang-hi"]', 4000); await scrollTo(await topOf('[data-testid="cx-c-qualification"]', 80), 2000); await wait(5000);
    await scrollTo(await topOf('[data-testid="cx-c-pipeline"]', 300), 2000); await wait(5000); },
};
for (const [key, fn] of Object.entries(scripts)) { if (only && !only.includes(key)) continue; await record(+key[0], key[1] === 'd' ? 'desktop' : 'mobile', fn); }
await browser.close();
