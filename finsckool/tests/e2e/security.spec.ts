import { expect, test } from '@playwright/test';
import { apiStaff, apiStudent, payAndVerify, uniq } from './helpers';

test.describe('route protection', () => {
  test('unauthenticated visitors are redirected to login', async ({ page }) => {
    for (const path of ['/student/dashboard', '/admin/dashboard', '/super-admin/settings', '/employer']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login\?next=/);
    }
  });
  test('a student cannot open the admin portal or admin APIs', async ({ page, request }) => {
    await apiStudent(request);
    expect((await request.get('/api/questions')).status()).toBe(403);
    await page.context().addCookies((await request.storageState()).cookies);
    await page.goto('/admin/dashboard');
    await expect(page).not.toHaveURL(/\/admin\/dashboard/);
  });
  test('role-based access: counsellor is refused settings and the question bank', async ({ request }) => {
    await apiStaff(request, 'COUNSELLOR');
    expect((await request.get('/super-admin/settings', { maxRedirects: 0 })).status()).toBe(403);
    expect((await request.get('/admin/crm', { maxRedirects: 0 })).status()).toBe(200);
    expect((await request.get('/api/questions')).status()).toBe(403);
  });
  test('answer keys are not reachable without a staff session', async ({ request }) => {
    expect((await request.get('/api/questions')).status()).toBe(401);
  });
  test('cross-origin state-changing requests are rejected', async ({ request }) => {
    const r = await request.post('/api/auth/demo-login', { data: { role: 'ADMIN' }, headers: { origin: 'https://evil.example' } });
    expect(r.status()).toBe(403);
    expect((await r.json()).error.code).toBe('CSRF');
  });
});

test.describe('payments', () => {
  test('a forged frontend callback grants nothing', async ({ request }) => {
    await apiStudent(request);
    const order = await (await request.post('/api/payments/order', { data: {} })).json();
    const sim = await (await request.post('/api/payments/simulate', { data: { orderToken: order.orderToken, outcome: 'success' } })).json();
    const forged = await request.post('/api/payments/verify', { data: { orderToken: order.orderToken, razorpay_order_id: sim.razorpay_order_id, razorpay_payment_id: sim.razorpay_payment_id, razorpay_signature: 'f'.repeat(64), gatewayRecord: sim.gatewayRecord } });
    expect(forged.status()).toBe(400);
    const body = await forged.json();
    expect(body.error.code).toBe('BAD_SIGNATURE'); expect(body.access).toBeUndefined();
  });
  test('failed and pending payments never produce an access grant', async ({ request }) => {
    await apiStudent(request);
    const order = await (await request.post('/api/payments/order', { data: {} })).json();
    for (const outcome of ['failure', 'pending']) {
      const sim = await (await request.post('/api/payments/simulate', { data: { orderToken: order.orderToken, outcome } })).json();
      expect(sim.razorpay_signature).toBeUndefined(); expect(sim.access).toBeUndefined();
    }
  });
  test('a duplicate verification returns the same grant instead of a second one', async ({ request }) => {
    await apiStudent(request);
    const { verifyBody, verified } = await payAndVerify(request);
    const again = await (await request.post('/api/payments/verify', { data: verifyBody })).json();
    expect(verified.duplicate).toBe(false); expect(again.duplicate).toBe(true);
    expect(again.payment.id).toBe(verified.payment.id); expect(again.access.start).toBe(verified.access.start);
  });
  test('access is exactly 24 hours from the verified capture time', async ({ request }) => {
    await apiStudent(request);
    const { verified } = await payAndVerify(request);
    expect(Date.parse(verified.access.expiry) - Date.parse(verified.access.start)).toBe(24 * 3600 * 1000);
    expect(verified.access.start).toBe(verified.payment.capturedAt);
  });
  test("another candidate cannot use someone else's order", async ({ request, playwright }) => {
    await apiStudent(request);
    const order = await (await request.post('/api/payments/order', { data: {} })).json();
    const other = await playwright.request.newContext({ baseURL: test.info().project.use.baseURL });
    await apiStudent(other);
    expect((await other.post('/api/payments/simulate', { data: { orderToken: order.orderToken, outcome: 'success' } })).status()).toBe(403);
    await other.dispose();
  });
  test('webhooks need a valid signature', async ({ request }) => {
    const r = await request.post('/api/webhooks/razorpay', { data: { event: 'payment.captured' }, headers: { 'x-razorpay-signature': 'bad', 'x-razorpay-event-id': `evt_${uniq()}` } });
    expect(r.status()).toBeGreaterThanOrEqual(400);
  });
});

test.describe('assessment integrity', () => {
  test('no payment, no assessment', async ({ request }) => {
    await apiStudent(request);
    const r = await request.post('/api/attempts/start', { data: { accessToken: 'made.up', audience: 'FRESHER' } });
    expect(r.status()).toBe(403);
  });
  test('start, duplicate start, answer exposure, repeated submission', async ({ request }) => {
    const cid = await apiStudent(request);
    const { verified } = await payAndVerify(request);
    const startRes = await request.post('/api/attempts/start', { data: { accessToken: verified.access.token, audience: 'PROFESSIONAL' } });
    expect(startRes.status()).toBe(201);
    const start = await startRes.json();
    expect(start.questions).toHaveLength(50);
    // Nothing that reveals the key may reach the candidate.
    const raw = JSON.stringify(start);
    for (const banned of ['"correct"', '"explanation"', '"difficulty"', '"topic"']) expect(raw).not.toContain(banned);
    expect(Date.parse(start.deadline) - Date.parse(start.startedAt)).toBe(45 * 60 * 1000);

    const dup = await request.post('/api/attempts/start', { data: { accessToken: verified.access.token, audience: 'PROFESSIONAL' } });
    expect(dup.status()).toBe(409);
    expect((await dup.json()).error.code).toBe('ACTIVE_SESSION');

    const answers = Object.fromEntries(start.questions.slice(0, 20).map((q: any) => [q.qid, [0]]));
    const save = await request.post('/api/attempts/save', { data: { attemptToken: start.attemptToken, answers } });
    expect(save.status()).toBe(200);

    const first = await request.post('/api/attempts/submit', { data: { attemptToken: start.attemptToken, answers } });
    expect(first.status()).toBe(200);
    const { result } = await first.json();
    expect(result.candidateId).toBe(cid);
    expect(result.correct + result.incorrect + result.unanswered).toBe(50);
    expect(result.unanswered).toBe(30);
    expect(result.marksAwarded).toBe(result.correct * 2);
    expect(JSON.stringify(result)).not.toContain('"correct":[');       // outcomes only, never the key

    const second = await request.post('/api/attempts/submit', { data: { attemptToken: start.attemptToken, answers: {} } });
    expect(second.status()).toBe(409);
    expect((await request.post('/api/attempts/save', { data: { attemptToken: start.attemptToken, answers } })).status()).toBe(409);
    // The single attempt is used: the same grant cannot start another one.
    const third = await request.post('/api/attempts/start', { data: { accessToken: verified.access.token, audience: 'PROFESSIONAL' } });
    expect(third.status()).toBe(409);
    expect((await third.json()).error.code).toBe('ATTEMPT_LIMIT');
  });
  test('expired access cannot start an attempt', async ({ request }) => {
    await apiStudent(request);
    const start = new Date(Date.now() - 30 * 3600 * 1000).toISOString(), expiry = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
    const grant = await (await request.post('/api/assessment-access/demo-grant', { data: { start, expiry } })).json();
    const r = await request.post('/api/attempts/start', { data: { accessToken: grant.token, audience: 'FRESHER' } });
    expect(r.status()).toBe(410);
    expect((await r.json()).error.code).toBe('EXPIRED');
  });
  test('a tampered attempt token (for example an extended deadline) is rejected', async ({ request }) => {
    await apiStudent(request);
    const { verified } = await payAndVerify(request);
    const start = await (await request.post('/api/attempts/start', { data: { accessToken: verified.access.token, audience: 'FRESHER' } })).json();
    const [body, sig] = start.attemptToken.split('.');
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
    claims.deadline += 3600 * 1000;
    const forged = `${Buffer.from(JSON.stringify(claims)).toString('base64url')}.${sig}`;
    expect((await request.post('/api/attempts/save', { data: { attemptToken: forged, answers: {} } })).status()).toBe(403);
    expect((await request.post('/api/attempts/submit', { data: { attemptToken: forged, answers: {} } })).status()).toBe(403);
  });
  test("a candidate cannot submit another candidate's attempt", async ({ request, playwright }) => {
    await apiStudent(request);
    const { verified } = await payAndVerify(request);
    const start = await (await request.post('/api/attempts/start', { data: { accessToken: verified.access.token, audience: 'FRESHER' } })).json();
    const other = await playwright.request.newContext({ baseURL: test.info().project.use.baseURL });
    await apiStudent(other);
    expect((await other.post('/api/attempts/submit', { data: { attemptToken: start.attemptToken, answers: {} } })).status()).toBe(403);
    expect((await other.post('/api/attempts/start', { data: { accessToken: verified.access.token, audience: 'FRESHER' } })).status()).toBe(403);
    await other.dispose();
  });
  test('the server clock ends the test: late saves are refused and the submission is marked automatic', async ({ request }) => {
    test.slow();
    await apiStudent(request);
    const { verified } = await payAndVerify(request);
    const start = await (await request.post('/api/attempts/start', { data: { accessToken: verified.access.token, audience: 'FRESHER', demoConfig: { durationMinutes: 1 } } })).json();
    expect(Date.parse(start.deadline) - Date.parse(start.startedAt)).toBe(60_000);
    await new Promise((r) => setTimeout(r, 62_000));
    const late = await request.post('/api/attempts/save', { data: { attemptToken: start.attemptToken, answers: {} } });
    expect(late.status()).toBe(410);
    const { result } = await (await request.post('/api/attempts/submit', { data: { attemptToken: start.attemptToken, answers: {}, auto: false } })).json();
    expect(result.autoSubmitted).toBe(true);
    expect(result.timeTakenSec).toBeLessThanOrEqual(60);
  });
});

test.describe('uploads and admin-only actions', () => {
  test('invalid, disguised and macro-enabled uploads are refused', async ({ request }) => {
    await apiStaff(request, 'ADMIN');
    const up = (name: string, buffer: Buffer, mimeType = 'application/octet-stream') => request.post('/api/documents/extract', { multipart: { file: { name, mimeType, buffer } } });
    expect((await up('model.xlsm', Buffer.from('PK\u0003\u0004 macro'))).status()).toBeGreaterThanOrEqual(400);
    expect((await up('report.pdf', Buffer.from('this is not really a pdf'))).status()).toBeGreaterThanOrEqual(400);
    expect((await up('tool.exe', Buffer.from('MZ'))).status()).toBeGreaterThanOrEqual(400);
    expect((await up('empty.csv', Buffer.alloc(0))).status()).toBeGreaterThanOrEqual(400);
    const good = await up('ok.csv', Buffer.from('Particulars,FY2025\nRevenue,50\nCOGS,20\nEBITDA,20\n'), 'text/csv');
    expect(good.status()).toBe(200);
  });
  test('students cannot upload documents, generate questions or extend access', async ({ request }) => {
    await apiStudent(request);
    expect((await request.post('/api/documents/extract', { multipart: { file: { name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\n1,2\n') } } })).status()).toBe(403);
    expect((await request.post('/api/ai/generate-questions', { data: {} })).status()).toBe(403);
    expect((await request.post('/api/assessment-access/extend', { data: { candidateId: 'FSK-DEMO-0001', kind: 'EXTENSION', hours: 24, reason: 'Trying to extend my own access' } })).status()).toBe(403);
  });
  test('an access extension needs a recorded reason', async ({ request }) => {
    await apiStaff(request, 'ADMIN');
    expect((await request.post('/api/assessment-access/extend', { data: { candidateId: 'FSK-DEMO-0001', kind: 'EXTENSION', hours: 24, reason: 'short' } })).status()).toBe(422);
    const ok = await request.post('/api/assessment-access/extend', { data: { candidateId: 'FSK-DEMO-0001', kind: 'EXTENSION', hours: 24, reason: 'Verified power outage during the access window' } });
    expect(ok.status()).toBe(200);
    expect((await ok.json()).reason).toContain('power outage');
  });
});
