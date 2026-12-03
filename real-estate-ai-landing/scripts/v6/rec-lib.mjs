/**
 * V6 review recorder (NOT part of the site bundle).
 * - Real time: compositor frames are saved with the time the browser produced them and rebuilt at a constant 30 fps.
 * - Sound: whenever the page plays a sample call, the same recording is laid into the video's audio track at that moment
 *   (start offset, pause and language switches included), so what you hear is what the page played.
 */
import { chromium, devices } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const outDir = join(root, 'preview/v6/videos');

export async function record({ url, mode, file, crf = 20, script }) {
  mkdirSync(outDir, { recursive: true });
  const mobile = mode === 'mobile';
  const W = mobile ? 390 : 1920, H = mobile ? 844 : 1080, DSF = mobile ? 2 : 1;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext(mobile ? { ...devices['iPhone 13'], deviceScaleFactor: 2 } : { viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const audio = []; let t0 = 0;
  await p.exposeBinding('__recAudio', (_s, e) => { if (t0) audio.push({ ...e, t: Date.now() / 1000 - t0 }); });
  await p.addInitScript(() => { for (const type of ['playing', 'pause', 'ended', 'emptied', 'seeked']) document.addEventListener(type, (ev) => { const a = ev.target; if (a instanceof HTMLAudioElement) window.__recAudio({ type, src: a.currentSrc || a.src, at: a.currentTime, paused: a.paused }); }, true); });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: `
    #rec-cursor{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform}
    #rec-cursor svg{filter:drop-shadow(0 2px 5px rgba(0,0,0,.55))}
    .rec-tap{position:fixed;z-index:2147483647;pointer-events:none;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(91,61,245,.35);border:2px solid rgba(255,255,255,.95);box-shadow:0 0 0 1px rgba(0,0,0,.25);animation:rec-tap .7s ease-out forwards}
    @keyframes rec-tap{from{transform:scale(.4);opacity:1}to{transform:scale(1.5);opacity:0}}
    html{scroll-behavior:auto!important}` });
  let cx = W * 0.5, cy = H * 0.6;
  if (!mobile) await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.id = 'rec-cursor'; d.style.transform = `translate(${x}px,${y}px)`; d.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>'; document.body.appendChild(d); }, [cx, cy]);
  const wait = (ms) => p.waitForTimeout(ms);
  const loc = (sel) => p.locator(sel).filter({ visible: true }).first();
  const scrollTo = (y, ms = 1600) => p.evaluate(([y, ms]) => new Promise((r) => { const max = document.documentElement.scrollHeight - innerHeight; y = Math.max(0, Math.min(max, y)); const s = scrollY, d = y - s; if (Math.abs(d) < 2) return r(); const t0 = performance.now(); const f = (n) => { const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; window.scrollTo(0, s + d * e); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [y, ms]);
  const NAV = 72;
  // Bring an element comfortably into view (centred, or its top under the nav when it is taller than the screen).
  const show = async (sel, ms = 1400) => { const b = await loc(sel).boundingBox(); if (!b) throw new Error('no target ' + sel); const y0 = await p.evaluate(() => scrollY);
    if (b.y >= NAV + 8 && b.y + b.height <= H - 24) return; const target = b.height > H - NAV - 40 ? y0 + b.y - NAV - 12 : y0 + b.y + b.height / 2 - (H + NAV) / 2; await scrollTo(target, ms); await wait(350); };
  const moveTo = async (x, y, ms = 850) => { const sx = cx, sy = cy, start = Date.now();
    for (;;) { const k = Math.min(1, (Date.now() - start) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; cx = sx + (x - sx) * e; cy = sy + (y - sy) * e;
      await p.mouse.move(cx, cy); await p.evaluate(([a, b]) => { document.getElementById('rec-cursor').style.transform = `translate(${a - 4}px,${b - 2}px)`; }, [cx, cy]); if (k >= 1) break; } };
  const hover = async (sel, hold = 1300) => { if (mobile) return; await show(sel); const b = await loc(sel).boundingBox(); await moveTo(b.x + b.width / 2, b.y + b.height / 2); await wait(hold); };
  const click = async (sel, hold = 1000) => { await show(sel); const b = await loc(sel).boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
    if (mobile) { await p.evaluate(([a, c]) => { const t = document.createElement('div'); t.className = 'rec-tap'; t.style.left = a + 'px'; t.style.top = c + 'px'; document.body.appendChild(t); setTimeout(() => t.remove(), 800); }, [x, y]); await wait(260); await loc(sel).click(); }
    else { await moveTo(x, y); await wait(320); await p.mouse.down(); await wait(70); await p.mouse.up(); }
    await wait(hold); };
  const key = async (k, hold = 800) => { await p.keyboard.press(k); await wait(hold); };
  const topOf = (sel) => p.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().top + scrollY, sel);
  const rect = (sel) => p.evaluate((sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { top: b.top + scrollY, height: b.height }; }, sel);

  const dir = join(root, `.cache/rec-v6-${file.replace(/\W+/g, '-')}`); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(p); const frames = []; let k = 0;
  cdp.on('Page.screencastFrame', async (f) => { if (!t0) t0 = Date.now() / 1000; const fn = join(dir, `f${String(k++).padStart(6, '0')}.jpg`); writeFileSync(fn, Buffer.from(f.data, 'base64')); frames.push({ t: f.metadata.timestamp, file: fn }); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: mobile ? 88 : 90, maxWidth: W * DSF, maxHeight: H * DSF, everyNthFrame: 1 });
  const wall = Date.now();
  await script({ p, wait, hover, click, key, show, scrollTo, topOf, rect, mobile, H, NAV });
  const endT = Date.now() / 1000 - t0;
  await cdp.send('Page.stopScreencast'); await ctx.close(); await browser.close();

  const total = frames.at(-1).t - frames[0].t + 0.5;
  writeFileSync(join(dir, 'list.txt'), frames.map((f, i) => `file '${f.file}'\nduration ${Math.max(0.001, (frames[i + 1]?.t ?? f.t + 0.5) - f.t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`);
  // Audio segments: playing → (pause | ended | emptied | next playing of the same element).
  const segs = []; const open = new Map();
  const close = (src, t) => { const s = open.get(src); if (s) { s.dur = t - s.t; if (s.dur > 0.15) segs.push(s); open.delete(src); } };
  for (const e of audio) { if (e.type === 'playing' || (e.type === 'seeked' && !e.paused)) { for (const s of [...open.keys()]) close(s, e.t); open.set(e.src, { t: e.t, off: e.at, src: e.src }); } else for (const s of [...open.keys()]) close(s, e.t); }
  for (const s of [...open.keys()]) close(s, endT);
  const inputs = [], filters = [];
  segs.forEach((s, i) => { const f = join(root, 'public', decodeURIComponent(new URL(s.src).pathname)); if (!existsSync(f)) throw new Error('audio not found ' + f);
    inputs.push('-ss', s.off.toFixed(3), '-t', s.dur.toFixed(3), '-i', f); filters.push(`[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,afade=t=out:st=${Math.max(0, s.dur - 0.04).toFixed(3)}:d=0.04,adelay=${Math.round(s.t * 1000)}:all=1[a${i}]`); });
  const out = join(outDir, file);
  const v = ['-vf', `scale=${W * DSF}:${H * DSF}:flags=lanczos,fps=30,format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-movflags', '+faststart', '-r', '30'];
  if (segs.length) { filters.push(`${segs.map((_, i) => `[a${i}]`).join('')}amix=inputs=${segs.length}:normalize=0:dropout_transition=0,apad=whole_dur=${total.toFixed(3)}[aout]`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), ...inputs, '-filter_complex', filters.join(';'), '-map', '0:v', '-map', '[aout]', ...v, '-c:a', 'aac', '-b:a', '128k', '-t', total.toFixed(3), out]); }
  else execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), ...v, out]);
  rmSync(dir, { recursive: true, force: true });
  console.log(`${file}: ${frames.length} frames, video ${total.toFixed(1)} s, wall ${((Date.now() - wall) / 1000).toFixed(1)} s, audio segments ${segs.length} (${segs.reduce((n, s) => n + s.dur, 0).toFixed(1)} s)`);
  return { total, segs };
}
