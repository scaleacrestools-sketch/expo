import { test, expect } from '@playwright/test';
import { demoLogin, consoleErrors } from './helpers';

// Every Admin Operations screen (sidebar entries plus detail pages).
const ADMIN_ROUTES = [
  '/admin/dashboard', '/admin/activity', '/admin/candidates', '/admin/candidates?view=registrations', '/admin/candidates?view=paid', '/admin/candidates?view=pending',
  '/admin/candidates?view=completed', '/admin/candidates/FSK-DEMO-0001', '/admin/candidates/FSK-DEMO-0001?tab=security', '/admin/results', '/admin/assessments',
  '/admin/assessment-builder', '/admin/question-bank', '/admin/ai-generator', '/admin/documents', '/admin/attempts', '/admin/proctoring', '/admin/proctoring?tab=events',
  '/admin/security-reviews', '/admin/security-reviews?tab=reassessment', '/admin/counselling', '/admin/counselling?tab=followups', '/admin/crm', '/admin/crm?tab=list',
  '/admin/training', '/admin/placements', '/admin/companies', '/admin/notifications', '/admin/notifications?tab=whatsapp', '/admin/notifications?tab=email', '/admin/tags',
  '/admin/profile', '/admin/profile?tab=permissions',
];
// Every Super Admin Business Control screen.
const SUPER_ROUTES = [
  '/super-admin/dashboard', '/super-admin/funnel', '/super-admin/revenue', '/super-admin/revenue?tab=summary', '/super-admin/analytics', '/super-admin/analytics?tab=outcomes',
  '/super-admin/admin-users', '/super-admin/admin-users?tab=employees', '/super-admin/teams', '/super-admin/teams?tab=counsellors', '/super-admin/roles', '/super-admin/permissions',
  '/super-admin/candidates', '/super-admin/candidates?tab=distribution', '/super-admin/candidates?tab=assessment', '/super-admin/candidates?tab=lifecycle',
  '/super-admin/products', '/super-admin/products?tab=pricing', '/super-admin/products?tab=training', '/super-admin/products?tab=pathways', '/super-admin/products?tab=questions',
  '/super-admin/payments', '/super-admin/payments?tab=reconciliation', '/super-admin/payments?tab=exports', '/super-admin/refunds',
  '/super-admin/automations', '/super-admin/automations?tab=delivery', '/super-admin/automations?tab=performance', '/super-admin/templates', '/super-admin/templates?tab=email',
  '/super-admin/integrations', '/super-admin/security', '/super-admin/security?tab=retention', '/super-admin/security?tab=access', '/super-admin/security?tab=config',
  '/super-admin/security?tab=health', '/super-admin/audit-logs', '/super-admin/settings', '/super-admin/settings?tab=organisation', '/super-admin/settings?tab=application',
  '/super-admin/settings?tab=flags', '/super-admin/settings?tab=environment',
];

async function visitAll(page: import('@playwright/test').Page, routes: string[], errors: string[]) {
  for (const route of routes) {
    const res = await page.goto(route);
    expect(res?.status(), route).toBeLessThan(400);
    await expect(page.locator('h1').first(), route).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/application error|something went wrong/i), route).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(2);
  }
  expect(errors, errors.join('\n')).toEqual([]);
}

test('every Admin Operations screen renders without errors', async ({ page }) => {
  test.setTimeout(600_000);
  const errors = consoleErrors(page);
  await demoLogin(page, 'ADMIN');
  await visitAll(page, ADMIN_ROUTES, errors);
});

test('every Super Admin screen renders without errors', async ({ page }) => {
  test.setTimeout(600_000);
  const errors = consoleErrors(page);
  await demoLogin(page, 'SUPER_ADMIN');
  await visitAll(page, SUPER_ROUTES, errors);
});

test('Admin and Super Admin are separate portals with backend-enforced permissions', async ({ page }) => {
  await demoLogin(page, 'ADMIN');
  await expect(page).toHaveURL(/\/admin\/dashboard/);
  await expect(page.locator('nav a[href="/admin/candidates"]').first()).toBeVisible();
  await expect(page.locator('nav a[href^="/super-admin"]')).toHaveCount(0);            // no business-control navigation
  for (const r of ['/super-admin/dashboard', '/super-admin/admin-users', '/super-admin/refunds', '/super-admin/settings']) {
    const res = await page.goto(r);
    expect(res?.status(), r).toBe(403);                                                 // refused by the server, not just hidden
    await expect(page.getByTestId('forbidden')).toBeVisible();
  }
  for (const [module, action] of [['employees', 'create'], ['refunds', 'approve'], ['settings', 'configure'], ['integrations', 'configure']]) {
    const r = await page.request.post('/api/admin/authorize', { data: { module, action } });
    expect(r.status(), `${module}:${action}`).toBe(403);
  }
  expect((await page.request.post('/api/admin/authorize', { data: { module: 'candidates', action: 'view' } })).status()).toBe(200);

  await page.context().clearCookies();
  await demoLogin(page, 'SUPER_ADMIN');
  await expect(page).toHaveURL(/\/super-admin\/dashboard/);
  await expect(page.locator('nav a[href="/super-admin/admin-users"]').first()).toBeVisible();
  await expect(page.locator('nav a[href="/admin/question-bank"]')).toHaveCount(0);      // different navigation, not a relabelled copy
  expect((await page.request.post('/api/admin/authorize', { data: { module: 'refunds', action: 'approve' } })).status()).toBe(200);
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
