import { test, expect } from '@playwright/test';
import { demoLogin, consoleErrors } from './helpers';

const ADMIN_ROUTES = [
  '/admin/dashboard', '/super-admin/analytics', '/super-admin/analytics?tab=revenue', '/admin/candidates', '/admin/candidates/FSK-DEMO-0001',
  '/admin/crm', '/admin/assessment-builder', '/admin/question-bank', '/admin/ai-generator', '/admin/documents', '/admin/attempts', '/admin/results',
  '/admin/proctoring', '/admin/proctoring?tab=active', '/admin/proctoring?tab=violations', '/admin/proctoring?tab=devices', '/admin/security-reviews',
  '/admin/counselling', '/admin/counselling?tab=bookings', '/admin/counselling?tab=followups', '/admin/training', '/admin/placements', '/admin/companies',
  '/super-admin/payments', '/super-admin/payments?tab=refunds', '/super-admin/automations', '/super-admin/automations?tab=whatsapp', '/super-admin/automations?tab=email', '/admin/notifications',
  '/admin/tags', '/admin/cms', '/super-admin/settings', '/super-admin/settings?tab=users', '/super-admin/settings?tab=roles', '/super-admin/settings?tab=assessment',
  '/super-admin/settings?tab=payment', '/super-admin/settings?tab=integrations', '/super-admin/audit-logs',
];

test('every admin screen renders for the Super Admin without errors', async ({ page }) => {
  test.setTimeout(600_000);
  const errors = consoleErrors(page);
  await demoLogin(page, 'SUPER_ADMIN');
  for (const route of ADMIN_ROUTES) {
    const res = await page.goto(route);
    expect(res?.status(), route).toBeLessThan(400);
    await expect(page.locator('h1').first(), route).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/application error|something went wrong/i), route).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(2);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

test('AI question generator: document to reviewed drafts, nothing is published automatically', async ({ page }) => {
  test.setTimeout(180_000);
  await demoLogin(page, 'SUPER_ADMIN');
  await page.goto('/admin/ai-generator');
  await expect(page.getByText(/demo/i).first()).toBeVisible();                    // Demo Mode is labelled on the AI screen
  await page.click('[data-testid="sample-sample-valuation-notes.txt"]');
  await expect(page.locator('[data-testid="extract-preview"]')).toBeVisible({ timeout: 30_000 });
  await page.click('[data-testid="generate"]');
  await expect(page.locator('[data-testid="draft-card"]').first()).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('[data-testid="gen-warning"]').first()).toBeVisible();   // planted instruction is flagged, not followed
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('fsk_demo_db') || '{}').questions?.length ?? 0);
  await page.click('[data-testid="approve-all"]');
  await page.click('[data-testid="add-to-bank"]');
  await expect(page.locator('[data-testid="added-summary"]')).toBeVisible();
  const after = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('fsk_demo_db') || '{}'); return d.questions ?? []; });
  expect(after.length).toBeGreaterThan(before);
  expect(after.slice(0, after.length - before).every((q: { published?: boolean }) => q.published === false)).toBe(true);
});

test('CRM board, role-based navigation and the employer portal', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = consoleErrors(page);
  await demoLogin(page, 'SUPER_ADMIN');
  await page.goto('/admin/crm');
  await expect(page.locator('[data-testid="kanban"]')).toBeVisible({ timeout: 30_000 });
  expect(await page.locator('[data-testid^="lead-"]').count()).toBeGreaterThan(5);

  await page.context().clearCookies();
  await demoLogin(page, 'COUNSELLOR');
  await expect(page.locator('nav a[href="/admin/crm"]').first()).toBeVisible();
  await expect(page.locator('nav a[href="/admin/question-bank"]')).toHaveCount(0);   // not in a counsellor's navigation

  await page.context().clearCookies();
  await demoLogin(page, 'EMPLOYER');
  await expect(page.locator('h1').first()).toBeVisible({ timeout: 30_000 });
  for (const r of ['/employer/jobs', '/employer/help']) { await page.goto(r); await expect(page.locator('h1').first()).toBeVisible({ timeout: 30_000 }); }
  expect((await page.goto('/admin/dashboard'))?.url()).not.toContain('/admin/dashboard');   // employers are kept out of admin
  expect(errors, errors.join('\n')).toEqual([]);
});
