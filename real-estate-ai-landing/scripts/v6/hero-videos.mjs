#!/usr/bin/env node
/**
 * Ten hero review videos: hero-concept-0N-desktop.mp4 (1920 × 1080) and hero-concept-0N-mobile.mp4 (real 390 × 844 at 2×).
 * Each opens on the untouched hero for 6 s, then uses the real controls. Recorded in real time with the sample-call audio.
 * Usage: node scripts/v6/hero-videos.mjs [baseUrl] [only e.g. 1d,4m]
 */
import { record } from './rec-lib.mjs';
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const only = process.argv[3]?.split(',');
const t = (id) => `[data-testid="${id}"]`;
const ctas = async ({ hover }) => { await hover(t('v6-demo')); await hover(t('v6-video')); await hover(t('v6-sample')); };

const scripts = {
  // 01 Editorial: play the call, watch the qualification strip fill, change language, choose another call.
  '1d': async (c) => { const { wait, click, hover } = c; await wait(6000); await ctas(c); await click(t('v6-01-play'), 12500); await click(t('v6-01-scenario-1'), 4500); await click(t('v6-01-lang-hinglish'), 11500); await hover(t('v6-01-result'), 2500); await click(t('v6-01-scenario-2'), 7000); },
  '1m': async ({ wait, click, show }) => { await wait(6000); await show(t('v6-01-card'), 2200); await wait(2500); await click(t('v6-01-play'), 12000); await show(t('v6-01-result')); await wait(4000); await click(t('v6-01-scenario-1'), 4500); await click(t('v6-01-lang-hi'), 10500); await show(t('v6-01-result')); await wait(5000); },
  // 02 Immersive: the sphere is the play button and moves with the voice.
  '2d': async (c) => { const { wait, click } = c; await wait(6000); await ctas(c); await click(t('v6-02-play'), 12500); await click(t('v6-02-scenario-1'), 4500); await click(t('v6-02-lang-hi'), 11500); await click(t('v6-02-scenario-2'), 6000); },
  '2m': async ({ wait, click, show }) => { await wait(6000); await show(t('v6-02-stage'), 2200); await wait(2500); await click(t('v6-02-play'), 12500); await click(t('v6-02-scenario-1'), 4500); await click(t('v6-02-lang-hinglish'), 11500); await show(t('v6-demo-m')); await wait(4000); },
  // 03 Real estate: call pill over the artwork, qualification and site-visit cards.
  '3d': async (c) => { const { wait, click, hover } = c; await wait(6000); await ctas(c); await click(t('v6-03-play'), 12500); await hover(t('v6-03-qual'), 4000); await hover(t('v6-03-visit'), 9000); await click(t('v6-sample'), 9000); },
  '3m': async ({ wait, click, show }) => { await wait(6000); await click(t('v6-03-play'), 12500); await show(t('v6-demo')); await wait(4000); await show(t('v6-03-qual'), 2000); await wait(6000); await show(t('v6-03-visit'), 2000); await wait(10000); },
  // 04 Product story: the six scenes run by themselves, then are picked by hand; the call scene is played.
  '4d': async (c) => { const { wait, click, hover } = c; await wait(6000); await ctas(c); await hover(t('v6-04-caption'), 600); await wait(9000); await click(t('v6-04-step-1'), 1500); await click(t('v6-04-play'), 11000); await click(t('v6-04-step-2'), 4000); await click(t('v6-04-step-3'), 4000); await click(t('v6-04-step-4'), 4000); await click(t('v6-04-step-5'), 5000); },
  '4m': async ({ wait, click, show }) => { await wait(6000); await show(t('v6-04-stage'), 2200); await wait(15000); await click(t('v6-04-step-1'), 1500); await click(t('v6-04-play'), 10000); await click(t('v6-04-step-3'), 4500); await click(t('v6-04-step-4'), 4500); await click(t('v6-04-step-5'), 3000); await show(t('v6-04-record')); await wait(5000); },
  // 05 Enterprise: capability index highlights tiles, inbox filter, sample call, language.
  '5d': async (c) => { const { wait, click, hover } = c; await wait(6000); await ctas(c); for (let i = 0; i < 5; i++) await hover(t(`v6-05-cap-${i}`), 1500); await click(t('v6-05-filter-Active'), 2500); await click(t('v6-05-filter-Booked'), 2500); await click(t('v6-05-filter-All'), 2000); await click(t('v6-05-play'), 5000); await click(t('v6-05-lang-hinglish'), 12000); },
  '5m': async ({ wait, click, show }) => { await wait(6000); await show(t('v6-05-call'), 2200); await wait(2000); await click(t('v6-05-play'), 5000); await click(t('v6-05-lang-hi'), 11000); await show(t('v6-05-inbox'), 2000); await wait(3000); await click(t('v6-05-filter-Active'), 3000); await click(t('v6-05-filter-All'), 3000); await show(t('v6-05-visits'), 2000); await wait(4000); await show(t('v6-05-react')); await wait(4000); },
};
for (const [key, fn] of Object.entries(scripts)) { if (only && !only.includes(key)) continue; const mode = key[1] === 'd' ? 'desktop' : 'mobile'; await record({ url: `${base}/v6/concept-0${key[0]}`, mode, file: `hero-concept-0${key[0]}-${mode}.mp4`, script: fn }); }
