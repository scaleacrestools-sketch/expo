import { expect, type APIRequestContext, type Page } from '@playwright/test';

export const uniq = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();

export async function demoLogin(page: Page, role: string) {
  await page.goto('/login');
  await page.click(`[data-testid="demo-${role}"]`);
  await page.waitForURL(role === 'STUDENT' ? '**/student/dashboard' : role === 'EMPLOYER' ? '**/employer**' : role === 'SUPER_ADMIN' ? '**/super-admin/**' : '**/admin/**');
}

/** API-level sign-in as a brand-new candidate id (no browser needed). */
export async function apiStudent(request: APIRequestContext, id = `FSK-E2E-${uniq()}`) {
  const r = await request.post('/api/auth/demo-login', { data: { role: 'STUDENT', student: { id, name: 'E2E Candidate', email: `${id.toLowerCase()}@example.com` } } });
  expect(r.status()).toBe(200);
  return id;
}
export async function apiStaff(request: APIRequestContext, role: string) {
  const r = await request.post('/api/auth/demo-login', { data: { role } });
  expect(r.status()).toBe(200);
}

/** Order, simulated capture and server verification. Returns the verified access grant. */
export async function payAndVerify(request: APIRequestContext) {
  const order = await (await request.post('/api/payments/order', { data: { purpose: 'ASSESSMENT' } })).json();
  const sim = await (await request.post('/api/payments/simulate', { data: { orderToken: order.orderToken, outcome: 'success' } })).json();
  const verifyBody = { orderToken: order.orderToken, razorpay_order_id: sim.razorpay_order_id, razorpay_payment_id: sim.razorpay_payment_id, razorpay_signature: sim.razorpay_signature, gatewayRecord: sim.gatewayRecord };
  const res = await request.post('/api/payments/verify', { data: verifyBody });
  expect(res.status()).toBe(200);
  return { order, sim, verifyBody, verified: await res.json() };
}

export const consoleErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  return errors;
};
