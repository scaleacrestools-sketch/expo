import { expect, test } from '@playwright/test';

// V5 Phase 1: the three hero prototypes and the selection page. The homepage must stay as it was.
const routes = ['/concepts', '/concept-a', '/concept-b', '/concept-c'];

test('concept routes load without errors and the homepage is unchanged', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const r of routes) { await page.goto(r); await expect(page.locator('.cx').first()).toBeVisible(); }
  await expect(page.getByTestId('concept-a')).toHaveCount(0); // last route was C
  await page.goto('/');
  await expect(page.getByTestId('hero-dashboard')).toBeVisible();
  await expect(page.locator('.cx')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('selection page links to all three concepts and to the current site', async ({ page }) => {
  await page.goto('/concepts');
  for (const id of ['a', 'b', 'c']) await expect(page.getByTestId(`open-${id}`)).toHaveAttribute('href', `/concept-${id}`);
  await page.getByTestId('open-b').click();
  await expect(page.getByTestId('concept-b')).toBeVisible();
});

for (const id of ['a', 'b', 'c']) {
  test(`concept ${id.toUpperCase()}: approved copy, both CTAs and modals`, async ({ page }) => {
    await page.goto(`/concept-${id}`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('From property enquiries');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('qualified buyers.');
    await expect(page.getByText('Automate sales calls, understand buyer intent and schedule property visits with intelligent AI agents.')).toBeVisible();
    await page.getByTestId('cx-demo').click();
    await expect(page.getByTestId('demo-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByTestId('cx-video').click();
    await expect(page.getByTestId('video-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('video-modal')).toBeHidden();
  });
}

test('concept A: silent preview advances, then real audio plays, pauses, switches language and scenario', async ({ page }) => {
  await page.goto('/concept-a');
  const audio = page.getByTestId('cx-a-audio');
  expect(await audio.getAttribute('preload')).toBe('none');
  expect(await audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true); // nothing autoplays
  await expect(page.getByTestId('cx-a-fields')).toContainText('3 BHK', { timeout: 9000 }); // preview reaches the buyer's first answer
  await page.getByTestId('cx-a-play').click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => !a.paused && a.currentTime), { timeout: 8000 }).toBeGreaterThan(0.5);
  await expect(page.getByTestId('cx-a-transcript').locator('li[aria-current="true"]')).toHaveCount(1);
  await page.getByTestId('cx-a-play').click();
  expect(await audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  await page.getByTestId('cx-a-lang-hi').click();
  await expect(page.getByTestId('cx-a-transcript')).toContainText('आप कितने बेडरूम वाला घर देख रहे हैं?');
  expect(await audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  await page.locator('[data-testid^="cx-a-scenario-"]:visible').nth(1).click();
  await expect(page.getByTestId('cx-a-player')).toContainText('Site Visit Booking');
  // Choosing a sample starts it (in the language already selected).
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => !a.paused && a.src), { timeout: 8000 }).toContain('site-visit-hi');
  await expect(page.getByTestId('cx-a-outcome')).toContainText('Written when the call ends');
  await page.getByTestId('cx-a-seek').fill('2');
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(1.8);
  // The call finishes on its own and the outcome is written.
  await expect(page.getByTestId('cx-a-outcome')).toContainText('Site visit requested', { timeout: 15000 });
});

test('concept B: journey advances on its own and steps can be picked', async ({ page }) => {
  await page.goto('/concept-b');
  const canvas = page.getByTestId('cx-b-canvas');
  await expect(canvas).toHaveAttribute('data-step', '0');
  await expect(canvas).toHaveAttribute('data-step', '1', { timeout: 6000 });
  await page.locator('[data-testid^="cx-b-step-"]:visible').nth(4).click();
  await expect(canvas).toHaveAttribute('data-step', '4');
  await expect(canvas).toContainText('Sat, 15 Nov');
});

test('concept C: voice tile plays, qualification follows, appointment confirms', async ({ page }) => {
  await page.goto('/concept-c');
  await page.getByTestId('cx-c-play').click();
  const audio = page.getByTestId('cx-c-audio');
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => !a.paused && a.currentTime), { timeout: 8000 }).toBeGreaterThan(0.5);
  await expect(page.getByTestId('cx-c-qualification')).toContainText('3 BHK', { timeout: 9000 });
  await expect(page.getByTestId('cx-c-appointment')).toHaveAttribute('data-state', '3', { timeout: 12000 });
  await page.getByTestId('cx-c-lang-hinglish').click();
  await expect(page.getByTestId('cx-c-line')).toContainText(/Aap|Main|Lagbhag/);
});

for (const id of ['a', 'b', 'c']) {
  for (const w of [320, 360, 375, 390, 430, 768, 1280, 1440]) {
    test(`concept ${id.toUpperCase()} has no overflow or clipped content at ${w}px`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.goto(`/concept-${id}`);
      await page.waitForTimeout(300);
      const r = await page.evaluate((vw) => {
        const out: string[] = [];
        for (const e of Array.from(document.querySelectorAll('.cx h1, .cx p, .cx li, .cx button, .cx a, .cx dd, .cx dt'))) {
          if (e.closest('[aria-hidden="true"]')) continue;
          const b = e.getBoundingClientRect(); if (b.width === 0 || b.height === 0) continue;
          if (b.right > vw + 1 || b.left < -1) out.push(`"${(e.textContent || '').trim().slice(0, 28)}" right=${Math.round(b.right)}`);
        }
        return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, out: out.slice(0, 4) };
      }, w);
      expect(r.sw).toBeLessThanOrEqual(r.cw);
      expect(r.out).toEqual([]);
      await ctx.close();
    });
  }
}

test('concepts respect reduced motion (final states shown, no preview clock)', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/concept-a');
  await expect(page.getByTestId('cx-a-transcript').locator('li')).toHaveCount(4);
  await page.goto('/concept-b');
  await expect(page.getByTestId('cx-b-canvas')).toHaveAttribute('data-step', '5');
  await ctx.close();
});
