import { expect, test } from '@playwright/test';
import { consoleErrors, demoLogin } from './helpers';

// The mandatory 20-step journey: landing to registration, simulated payment, 24-hour access,
// notifications, device check, exam, scoring, report, counselling, then the admin view.
test('complete candidate journey', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = consoleErrors(page);
  const email = `journey${Date.now()}@example.com`;

  // 1. Landing page
  await page.goto('/?utm_source=facebook&utm_medium=paid&utm_campaign=e2e');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Finance Skills');
  await page.getByRole('link', { name: /Take Career Assessment/ }).first().click();
  await expect(page).toHaveURL(/\/register/);

  // 2. Register
  await page.fill('#name', 'Journey Tester'); await page.fill('#email', email); await page.fill('#phone', '98765 12345'); await page.fill('#city', 'Mumbai'); await page.selectOption('#state', 'Maharashtra');
  await page.click('button[type=submit]');
  await page.check('input[value="WORKING_PROFESSIONAL"]');
  const qual = page.locator('#qualification');
  if ((await qual.evaluate((e) => e.tagName)) === 'SELECT') await qual.selectOption({ index: 1 }); else await qual.fill('MBA Finance');
  await page.fill('#company', 'Acme Finserv'); await page.fill('#designation', 'Analyst'); await page.fill('#experienceYears', '3'); await page.fill('#currentCtc', '8'); await page.fill('#expectedCtc', '16');
  await page.click('button[type=submit]');
  await page.locator('button[role=checkbox]').nth(0).click(); await page.locator('button[role=checkbox]').nth(1).click();
  await page.selectOption('#knowledgeLevel', { index: 2 });
  await page.click('button[type=submit]');
  await expect(page.getByText(/may recommend optional paid training/i).first()).toBeVisible();   // disclosed before payment
  const boxes = page.locator('form input[type=checkbox]');
  for (let i = 0; i < (await boxes.count()); i++) await boxes.nth(i).check();
  await page.click('button[type=submit]');

  // 3. Simulated payment (Demo Mode is visibly labelled)
  await page.waitForURL('**/checkout');
  await page.click('[data-testid="pay-now"]');
  await expect(page.getByText('No real money is charged')).toBeVisible();
  await page.click('[data-testid="sim-success"]');

  // 4-6. Access granted automatically, 24-hour expiry, WhatsApp and email created
  await page.waitForURL('**/payment/success**');
  await expect(page.getByTestId('payment-success')).toBeVisible();
  const cid = (await page.getByTestId('candidate-id').textContent())!.trim();
  expect(cid).toMatch(/^FSK-\d{4}-\d{5}$/);
  const db1 = await page.evaluate(() => JSON.parse(localStorage.getItem('fsk_demo_db')!));
  const me1 = db1.students.find((s: any) => s.id === cid);
  expect(me1.leadSource).toBe('META_ADS');
  expect(Date.parse(me1.access.expiry) - Date.parse(me1.access.start)).toBe(24 * 3600 * 1000);
  const mine = db1.notifications.filter((n: any) => n.studentId === cid);
  expect(mine.some((n: any) => n.template === 'wa_payment_success' && n.status === 'DELIVERED')).toBe(true);
  expect(mine.some((n: any) => n.template === 'em_payment_success' && n.status === 'DELIVERED')).toBe(true);
  expect(mine.some((n: any) => n.template === 'wa_reminder_6h' && n.status === 'QUEUED')).toBe(true);
  await expect(page.getByText('WhatsApp confirmation')).toBeVisible();

  // 7. Student dashboard
  await page.goto('/student/dashboard');
  await expect(page.getByTestId('journey-state')).toHaveText('Assessment Available');
  await expect(page.getByTestId('access-countdown')).toBeVisible();

  // 8. Instructions
  await page.click('[data-testid="start-assessment"]');
  await page.check('[data-testid="ack-instructions"]'); await page.click('[data-testid="to-device-check"]');

  // 9. Device verification with real (fake-device) camera and microphone permissions
  await page.waitForSelector('[data-testid="panel-camPermission"]');
  await expect(page.getByTestId('allow-camera')).toBeDisabled();                 // consent comes before the permission prompt
  await page.check('[data-testid="agree-devices"]'); await page.click('[data-testid="allow-camera"]');
  await page.click('[data-testid="confirm-preview"]'); await page.click('[data-testid="allow-mic"]');
  await page.waitForSelector('[data-testid="panel-identity"]', { timeout: 30_000 });
  await page.click('[data-testid="capture-photo"]'); await page.check('[data-testid="confirm-identity"]'); await page.click('[data-testid="identity-next"]');
  await page.check('[data-testid="accept-rules"]'); await page.click('[data-testid="rules-next"]');
  await page.check('[data-testid="accept-consent"]'); await page.click('[data-testid="consent-next"]');

  // 10. Start
  await page.click('[data-testid="begin-exam"]');
  await page.waitForURL('**/assessment/exam');
  await page.waitForSelector('[data-testid="question-text"]');
  if (await page.getByTestId('reenter-fullscreen').count()) await page.click('[data-testid="reenter-fullscreen"]');
  await expect(page.getByText('Demo mode').first()).toBeVisible();

  // 13. Timer counts down from the server deadline
  const t1 = (await page.getByTestId('exam-timer').textContent())!;
  expect(t1).toMatch(/^4[45]:\d\d$/);

  // 11-12. Answer, mark for review, auto-save
  for (let i = 0; i < 12; i++) { await page.click(`[data-testid="option-${i % 4}"]`); if (i === 3) await page.click('[data-testid="mark-review"]'); await page.click('[data-testid="save-next"]'); }
  await expect(page.getByTestId('progress-count')).toHaveText('12 of 50 answered');
  await expect(page.getByTestId('last-saved')).toContainText('Last saved', { timeout: 20_000 });
  await expect(page.getByTestId('grid-4')).toHaveAttribute('data-state', 'marked');
  await expect(page.getByTestId('grid-1')).toHaveAttribute('data-state', 'answered');
  await expect(page.getByTestId('grid-13')).toHaveAttribute('data-state', 'current');
  // answers survive a reload (and the reload itself is recorded)
  await page.reload(); await page.waitForSelector('[data-testid="question-text"]');
  if (await page.getByTestId('reenter-fullscreen').count()) await page.click('[data-testid="reenter-fullscreen"]');
  await expect(page.getByTestId('progress-count')).toHaveText('12 of 50 answered');
  const t2 = (await page.getByTestId('exam-timer').textContent())!;
  expect(t2 < t1).toBe(true);

  // 14. Tab-switch detection
  if (await page.getByTestId('ack-warning').count()) await page.click('[data-testid="ack-warning"]');
  const before = Number(await page.getByTestId('security-count').textContent());
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); });
  await expect(page.getByTestId('security-count')).toHaveText(String(before + 1));
  await expect(page.getByTestId('security-notice')).toContainText('Tab or window switch');
  if (await page.getByTestId('ack-warning').count()) await page.click('[data-testid="ack-warning"]');

  // The candidate's browser never holds answer keys.
  const exam = await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('fsk_demo_db')!).attempts[0].questions));
  expect(exam).not.toContain('"correct"'); expect(exam).not.toContain('"explanation"');

  // 15-16. Submit with confirmation; scored on the server
  await page.click('[data-testid="submit-exam"]');
  await expect(page.getByText('38 questions are unanswered')).toBeVisible();
  await page.click('[data-testid="confirm-submit"]');
  await page.waitForURL('**/assessment/submitted');
  await expect(page.getByTestId('submitted-title')).toBeVisible();
  const db2 = await page.evaluate(() => JSON.parse(localStorage.getItem('fsk_demo_db')!));
  const me2 = db2.students.find((s: any) => s.id === cid); const attempt = db2.attempts.find((a: any) => a.id === me2.attemptId);
  expect(attempt.result.correct + attempt.result.incorrect).toBe(12); expect(attempt.result.unanswered).toBe(38);
  expect(attempt.result.resultToken).toBeTruthy();
  expect(db2.events.filter((e: any) => e.attemptId === attempt.id).map((e: any) => e.type)).toEqual(expect.arrayContaining(['PAGE_REFRESH', 'TAB_SWITCH']));

  // 17. Career Readiness Report (released, or held for review if events crossed the threshold)
  if (me2.securityStatus === 'CLEAR') {
    await page.click('[data-testid="view-report"]');
    await expect(page.getByTestId('readiness-label')).toBeVisible();
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-testid="download-pdf"]')]);
    expect(download.suggestedFilename()).toBe(`Finsckool-Career-Readiness-Report-${cid}.pdf`);
    // 18. Book counselling
    await page.goto('/student/counselling');
    await page.click('[data-testid="slot-14:00"]'); await page.click('[data-testid="book-session"]');
    await expect(page.getByTestId('booking-row').first()).toBeVisible();
  } else {
    expect(me2.securityStatus).toBe('UNDER_REVIEW');
    await page.goto('/student/career-report');
    await expect(page.getByText('under security review')).toBeVisible();
  }

  // 19-20. The candidate is in the admin CRM with derived tags
  await demoLogin(page, 'ADMIN');
  await page.goto(`/admin/candidates/${cid}`);
  await expect(page.getByRole('heading', { name: 'Journey Tester' }).first()).toBeVisible();
  const db3 = await page.evaluate(() => JSON.parse(localStorage.getItem('fsk_demo_db')!));
  const me3 = db3.students.find((s: any) => s.id === cid);
  expect(me3.tags).toEqual(expect.arrayContaining(['META_ADS', 'WORKING_PROFESSIONAL', 'PAYMENT_SUCCESS', 'TEST_COMPLETED']));
  if (me2.securityStatus === 'CLEAR') { expect(me3.tags).toEqual(expect.arrayContaining(['SECURITY_CLEAR', 'FOUNDATION', 'COUNSELLING_BOOKED'])); expect(me3.crmStage).toBe('Counselling Booked'); }
  await page.goto('/admin/crm');
  await expect(page.getByText('Journey Tester').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('failed payment grants no access and can be retried', async ({ page }) => {
  await demoLogin(page, 'STUDENT');
  // Use a sample candidate whose payment is still pending.
  const pending = await page.evaluate(() => JSON.parse(localStorage.getItem('fsk_demo_db')!).students.find((s: any) => s.paymentStatus === 'PENDING'));
  await page.request.post('/api/auth/demo-login', { data: { role: 'STUDENT', student: { id: pending.id, name: pending.name, email: pending.email } } });
  await page.goto('/checkout');
  await page.click('[data-testid="pay-now"]'); await page.click('[data-testid="sim-failure"]');
  await page.waitForURL('**/payment/failed**');
  await expect(page.getByTestId('payment-failed')).toBeVisible();
  const s = await page.evaluate((id) => JSON.parse(localStorage.getItem('fsk_demo_db')!).students.find((x: any) => x.id === id), pending.id);
  expect(s.paymentStatus).toBe('FAILED'); expect(s.access).toBeUndefined(); expect(s.assessmentStatus).toBe('NOT_AVAILABLE');
  await page.getByRole('link', { name: 'Retry payment' }).click();
  await expect(page.getByTestId('pay-now')).toBeVisible();
  await page.click('[data-testid="pay-now"]'); await page.click('[data-testid="sim-pending"]');
  await expect(page.getByTestId('pending-state')).toBeVisible();
  const s2 = await page.evaluate((id) => JSON.parse(localStorage.getItem('fsk_demo_db')!).students.find((x: any) => x.id === id), pending.id);
  expect(s2.access).toBeUndefined();
});

test('a second tab cannot run the same assessment', async ({ page, context }) => {
  await demoLogin(page, 'STUDENT');
  await page.goto('/student/assessment/device-check');
  await page.waitForSelector('[data-testid="panel-camPermission"]');
  await page.click('[data-testid="skip-camera"]'); await page.click('[data-testid="skip-mic"]');
  await page.check('[data-testid="confirm-identity"]'); await page.click('[data-testid="identity-next"]');
  await page.check('[data-testid="accept-rules"]'); await page.click('[data-testid="rules-next"]');
  await page.check('[data-testid="accept-consent"]'); await page.click('[data-testid="consent-next"]');
  await page.click('[data-testid="begin-exam"]');
  await page.waitForSelector('[data-testid="question-text"]');
  const second = await context.newPage();
  await second.goto('/student/assessment/exam');
  await expect(second.getByTestId('duplicate-tab')).toBeVisible();
  await expect(second.getByTestId('question-text')).toHaveCount(0);
  await second.close();
  await expect(page.getByTestId('question-text')).toBeVisible();
});
