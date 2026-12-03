import { expect, test } from '@playwright/test';

// V6: five hero prototypes, the review page and the improved full page. The site at "/" must stay as it was.
const ids = ['01', '02', '03', '04', '05'];
const HEADLINE = 'From property enquiries to qualified buyers.';
const DESC = 'Automate sales calls, understand buyer intent and schedule property visits with intelligent AI agents.';
const CAPS = ['AI Calling', 'Lead Qualification', 'Site Visit Booking', 'Database Reactivation', 'Instant Follow-up'];
const errorsOf = (page: import('@playwright/test').Page) => { const e: string[] = []; page.on('pageerror', (x) => e.push(x.message)); page.on('console', (m) => { if (m.type() === 'error') e.push(m.text()); }); return e; };

test('V6 routes load without errors and the homepage is unchanged', async ({ page }) => {
  const errors = errorsOf(page);
  for (const r of ['/v6', ...ids.map((i) => `/v6/concept-${i}`), '/v6/site']) { await page.goto(r); await expect(page.locator('.v6').first()).toBeVisible(); }
  await page.goto('/');
  await expect(page.getByTestId('hero-dashboard')).toBeVisible();
  await expect(page.locator('.v6')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('review page lists five concepts with previews, references and links', async ({ page }) => {
  await page.goto('/v6');
  for (const id of ids) {
    const s = page.getByTestId(`v6-review-${id}`);
    await expect(s.getByTestId(`v6-open-${id}`)).toHaveAttribute('href', `/v6/concept-${id}`);
    await expect(s.locator('img')).toHaveCount(5); // desktop + phone preview + three references
  }
  const broken = await page.evaluate(async () => { const out: string[] = []; for (const i of Array.from(document.images)) { const r = await fetch(i.src); if (!r.ok || !(r.headers.get('content-type') ?? '').startsWith('image')) out.push(i.src); } return out; });
  expect(broken).toEqual([]);
  await page.getByTestId('v6-open-03').click();
  await expect(page.getByTestId('v6-03')).toBeVisible();
});

for (const id of ids) {
  test(`concept ${id}: approved copy, five capabilities, three actions`, async ({ page, isMobile }) => {
    await page.goto(`/v6/concept-${id}`);
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveCount(1);
    expect((await h1.innerText()).replace(/\s+/g, ' ').trim()).toBe(HEADLINE);
    await expect(page.getByText(DESC)).toBeVisible();
    const caps = page.getByLabel('Capabilities');
    for (const c of CAPS) await expect(caps).toContainText(c);
    const suffix = id === '02' && isMobile ? '-m' : '';
    await page.getByTestId(`v6-demo${suffix}`).click();
    await expect(page.getByTestId('demo-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByTestId(`v6-video${suffix}`).click();
    await expect(page.getByTestId('video-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('video-modal')).toBeHidden();
    // "Hear a Sample Call" starts the real recording.
    await page.getByTestId(`v6-sample${suffix}`).click();
    const audio = page.getByTestId('v6-audio');
    await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => !a.paused && a.currentTime > 0.2), { timeout: 8000 }).toBe(true);
  });
}

test('concept 01: play, pause, language and scenario', async ({ page }) => {
  await page.goto('/v6/concept-01');
  const audio = page.getByTestId('v6-audio');
  await page.getByTestId('v6-01-play').click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => !a.paused)).toBe(true);
  await page.getByTestId('v6-01-play').click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  await page.getByTestId('v6-01-lang-hi').click();
  await expect(audio).toHaveAttribute('src', /qualification-hi/);
  await page.getByTestId('v6-01-scenario-1').click();
  await expect(audio).toHaveAttribute('src', /site-visit-hi/);
  await expect(page.getByTestId('v6-01-result')).toContainText('Visit interest');
});

test('concept 02: the sphere is the play button and captions follow the call', async ({ page }) => {
  await page.goto('/v6/concept-02');
  await expect(page.getByTestId('v6-02-stage').locator('canvas')).toBeVisible();
  await page.getByTestId('v6-02-scenario-2').click();
  await expect(page.getByTestId('v6-audio')).toHaveAttribute('src', /reactivation-en/);
  await expect(page.getByTestId('v6-02-line')).toContainText(/Aria|Rohan/);
});

test('concept 03: artwork is labelled illustrative and the visit card confirms', async ({ page }) => {
  await page.goto('/v6/concept-03');
  await expect(page.getByText(/Illustrative architecture/).first()).toBeVisible();
  await expect(page.locator('[data-testid="v6-03-visit"]:visible')).toContainText('Confirmed', { timeout: 12000 });
});

test('concept 04: the story advances and steps can be picked', async ({ page }) => {
  await page.goto('/v6/concept-04');
  const stage = page.getByTestId('v6-04-stage');
  await expect(stage).toHaveAttribute('data-step', '0');
  await expect(stage).toHaveAttribute('data-step', '1', { timeout: 6000 });
  await page.getByTestId('v6-04-step-4').click();
  await expect(stage).toHaveAttribute('data-step', '4');
  await expect(page.getByTestId('v6-04-scene')).toContainText('Booked');
  await expect(page.getByTestId('v6-04-record')).toContainText('Sat 15');
});

test('concept 05: inbox filter and status advance', async ({ page }) => {
  await page.goto('/v6/concept-05');
  await expect(page.getByTestId('v6-05-row')).toHaveCount(5);
  await page.getByTestId('v6-05-filter-Booked').click();
  await expect(page.getByTestId('v6-05-row').first()).toContainText('Visit booked');
  await page.getByTestId('v6-05-filter-All').click();
  await expect(page.getByTestId('v6-05-row').first()).toContainText('Visit booked', { timeout: 12000 });
});

test('reduced motion shows final states', async ({ page }) => {
  await page.goto('/v6/concept-04?reduced-motion=1');
  await expect(page.getByTestId('v6-04-stage')).toHaveAttribute('data-step', '5');
  await page.goto('/v6/concept-01?reduced-motion=1');
  await expect(page.getByTestId('v6-01-result')).toContainText('₹2 Crore');
});

test('full page: all 18 sections in order, with working interactions', async ({ page, isMobile }) => {
  const errors = errorsOf(page);
  await page.goto('/v6/site?reduced-motion=1');
  await expect(page.getByTestId('v6-site')).toBeVisible();
  const order = await page.locator('[data-v6-section]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.v6Section));
  expect(order).toEqual(['nav', 'hero', 'trusted', 'problem', 'funnel', 'performance', 'how-it-works', 'voice-agents', 'omnichannel', 'features', 'use-cases', 'qualification', 'integrations', 'mobile-crm', 'comparison', 'faq', 'final-cta', 'footer']);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await page.getByTestId('v6-funnel-manual').click();
  await expect(page.getByTestId('v6-funnel-3')).toHaveText('40');
  await page.getByTestId('v6-range-30').click();
  await expect(page.getByTestId('v6-performance')).toContainText('10,416');
  await page.getByTestId('v6-voice-tab-1').click();
  await expect(page.getByTestId('v6-voice-transcript')).toContainText('Would you like to schedule a property visit?');
  await page.getByTestId('v6-usecase-agencies').click();
  await expect(page.getByTestId('v6-usecase-items')).toContainText('Performance reporting');
  await expect(page.getByTestId('v6-integration')).toHaveCount(12);
  await page.getByTestId('v6-faq-q-3').click();
  await expect(page.getByTestId('v6-faq-a-3')).toBeVisible();
  if (isMobile) { await page.getByTestId('v6-compare-alt-2').click(); await expect(page.getByTestId('v6-compare-mobile')).toContainText('Basic IVR'); }
  else await expect(page.getByTestId('v6-compare-table').locator('tbody tr')).toHaveCount(9);
  await page.getByTestId('v6-final-demo').click();
  await expect(page.getByTestId('demo-modal')).toBeVisible();
  expect(errors).toEqual([]);
});

// No sideways scroll and no clipped text at the six required widths (plus two desktop widths).
const WIDTHS = [320, 360, 375, 390, 430, 768, 1280, 1440];
for (const r of [...ids.map((i) => `/v6/concept-${i}`), '/v6/site', '/v6']) {
  test(`no overflow or clipped content: ${r}`, async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'widths are set explicitly');
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(`${r}?reduced-motion=1`);
      await page.waitForTimeout(250);
      const res = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth; const bad: string[] = [];
        const scrollable = (el: Element) => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if ((o === 'auto' || o === 'scroll') && p.scrollWidth > p.clientWidth) return true; } return false; };
        for (const el of Array.from(document.querySelectorAll('.v6 h1, .v6 h2, .v6 h3, .v6 p, .v6 button, .v6 a, .v6 li, .v6 td, .v6 th'))) {
          const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue; if (scrollable(el)) continue;
          if (b.right > vw + 1 || b.left < -1) bad.push(`${el.tagName} "${(el.textContent ?? '').trim().slice(0, 40)}" ${Math.round(b.left)}..${Math.round(b.right)}`);
        }
        return { over: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 6) };
      });
      expect(res, `${r} at ${w}px`).toEqual({ over: 0, bad: [] });
    }
  });
}
