#!/usr/bin/env node
/**
 * Full-page review videos of /v6/site (NOT part of the site bundle):
 *   full-website-desktop-v6.mp4  1920 × 1080      full-website-mobile-v6.mp4  real 390 × 844 at 2×
 * Every one of the 18 sections is entered, held, walked top to bottom and its controls are used. Real time, with call audio.
 * Usage: node scripts/v6/site-videos.mjs [baseUrl] [d|m] [stepPauseMs]
 */
import { record } from './rec-lib.mjs';
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const which = process.argv[3];
const t = (id) => `[data-testid="${id}"]`;
const sec = (id) => `[data-v6-section="${id}"]`;

const tour = (PAUSE) => async (c) => {
  const { wait, hover, click, key, show, scrollTo, rect, mobile, H } = c;
  const NAVH = 64, STEP = mobile ? 0.62 : 0.7;
  // Enter a section, hold, then walk down it in steps so nothing is skipped.
  const enter = async (id, hold = PAUSE) => { const r = await rect(sec(id)); await scrollTo(r.top - NAVH, 1700); await wait(hold); return r; };
  const walk = async (id, hold = PAUSE) => { const r = await rect(sec(id)); const end = r.top + r.height - H; for (let y = r.top - NAVH + H * STEP; y < end + H * STEP * 0.5; y += H * STEP) { await scrollTo(Math.min(y, end), 1500); await wait(hold); } };
  const CLOSE = '[data-testid="demo-modal"] [aria-label="Close dialog"]';
  const nth = (prefix, i) => `[data-testid^="${prefix}"] >> nth=${i}`;

  // 1–2 Navigation and hero
  await wait(6000);
  if (mobile) { await click(t('v6-site-menu'), 3500); await click(`${t('v6-site-menu-panel')} button`, 5000); await click(CLOSE, 1500); }
  else { await hover(t('v6-demo')); await hover(t('v6-video')); await click(t('v6-site-nav-demo'), 5000); await click(CLOSE, 1200); }
  await click(t('v6-01-play'), 11500); await show(t('v6-01-result')); await wait(3000);
  await walk('hero', 2500);
  // 3 Trusted, 4 Problem
  await enter('trusted', 6000);
  await enter('problem'); await walk('problem');
  // 5 Funnel
  await enter('funnel', 2500); await click(t('v6-funnel-manual'), 3800); await click(t('v6-funnel-ai'), 3800); await walk('funnel');
  // 6 Performance
  await enter('performance', 3000); await click(t('v6-range-30'), 3500); await click(t('v6-range-7'), 2500); await walk('performance');
  // 7 How it works
  await enter('how-it-works'); if (!mobile) for (let i = 0; i < 5; i++) await hover(t(`v6-step-${i}`), 1500); else await walk('how-it-works');
  // 8 Voice agents
  await enter('voice-agents', 3000); await click(t('v6-voice-play'), 9000); await click(t('v6-voice-tab-1'), 5000); await click(t('v6-voice-lang-hinglish'), 10500);
  await show(t('v6-voice-fields')); await wait(3500); await show(t('v6-voice-outcome')); await wait(3000);
  // 9 Omnichannel
  await enter('omnichannel', 8000); await click(t('v6-omni-3'), 3200); await click(t('v6-omni-6'), 3200); await walk('omnichannel', 3000);
  // 10 Features
  await enter('features'); if (!mobile) for (let i = 0; i < 6; i++) await hover(t(`v6-feature-${i}`), 1300); else await walk('features');
  // 11 Use cases
  await enter('use-cases', 3000); for (const i of [1, 2, 3, 0]) await click(`[role="tab"][data-testid^="v6-usecase-"] >> nth=${i}`, 4200); await walk('use-cases', 3000);
  // 12 Qualification
  await enter('qualification', 7000); await walk('qualification');
  // 13 Integrations
  await enter('integrations'); if (!mobile) for (const i of [0, 5, 10]) await hover(nth('v6-integration', i), 1500); await walk('integrations');
  // 14 Mobile CRM
  await enter('mobile-crm'); if (mobile) { await click(t('v6-phone-tab-1'), 4500); await click(t('v6-phone-tab-0'), 3500); } else { await wait(4500); await walk('mobile-crm'); }
  // 15 Comparison
  await enter('comparison'); if (mobile) { await click(t('v6-compare-alt-2'), 4500); await click(t('v6-compare-alt-1'), 3500); } await walk('comparison');
  // 16 FAQ
  await enter('faq', 3000); await click(t('v6-faq-q-1'), 4200); await click(t('v6-faq-q-3'), 4200);
  // 17 Final CTA
  await enter('final-cta', 4000); if (mobile) { await click(t('v6-final-demo'), 4000); await click(CLOSE, 1500); } else { await hover(t('v6-final-demo'), 1800); await hover(t('v6-final-hear'), 1800); }
  // 18 Footer
  await scrollTo(1e9, 1800); await wait(6000);
};
const pause = Number(process.argv[4]) || 0;
if (!which || which === 'd') await record({ url: `${base}/v6/site`, mode: 'desktop', file: 'full-website-desktop-v6.mp4', crf: 23, script: tour(pause || 8200) });
if (!which || which === 'm') await record({ url: `${base}/v6/site`, mode: 'mobile', file: 'full-website-mobile-v6.mp4', crf: 25, script: tour(pause || 5000) });
