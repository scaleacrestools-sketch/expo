import { test, expect, DASH, APPLY, LP, seed, record, readLS, isMobile } from "./fixtures";

test.describe("Applicant portal", () => {
  test("without an application the portal redirects to the form", async ({ page }) => {
    await page.goto(DASH);
    await page.waitForURL(new RegExp(APPLY));
  });

  test("under review state", async ({ page, consoleErrors }) => {
    await seed(page, { "pt-application": record() });
    await page.goto(DASH);
    await expect(page.getByText(/under review/i).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /choose your mentor review call slot/i })).toHaveCount(0);
    expect(consoleErrors).toEqual([]);
  });

  test("selected → book a slot (IST), webhook payload, then reschedule", async ({ page, hooks }) => {
    await seed(page, { "pt-application": record() });
    await page.goto(`${DASH}?result=selected`);
    await expect(page.getByRole("heading", { name: /choose your mentor review call slot/i })).toBeVisible();
    const book = page.getByRole("button", { name: /select a time slot/i });
    await expect(book).toBeDisabled();
    await page.locator('input[name="slot-time"][value="11:30 AM"]').check({ force: true });
    await page.getByRole("button", { name: /^Book .*11:30 AM/ }).click();
    await expect(page.getByText("Your call is booked")).toBeVisible();
    const hook = hooks.find((h) => h.body.type === "slot-booking");
    expect(hook?.body).toMatchObject({ type: "slot-booking", time: "11:30 AM", email: "test.applicant@example.com" });
    expect(String(hook?.body.date)).toMatch(/^[A-Z][a-z]+day, \d{1,2} [A-Z][a-z]{2} \d{4}$/);
    expect((await readLS(page, "pt-application"))?.slot?.time).toBe("11:30 AM");
    await page.reload();
    await page.getByRole("button", { name: /choose a different slot/i }).click();
    await expect(page.getByRole("heading", { name: /choose your mentor review call slot/i })).toBeVisible();
  });

  test("slot days skip Sundays", async ({ page }) => {
    await seed(page, { "pt-application": record() });
    await page.goto(`${DASH}?result=selected`);
    const days = await page.locator('input[name="slot-day"]').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
    expect(days.length).toBeGreaterThan(0);
    for (const d of days) expect(d.startsWith("Sunday")).toBeFalsy();
  });

  test("support ticket: validation, payload and list", async ({ page, hooks }) => {
    await seed(page, { "pt-application": record() });
    await page.goto(DASH);
    await page.getByRole("button", { name: /questions about your application/i }).click();
    const dialog = page.getByRole("dialog");
    const create = dialog.getByRole("button", { name: "Create ticket" });
    await expect(create).toBeDisabled();
    await dialog.locator("#t-category").selectOption({ index: 1 });
    await dialog.locator("#t-title").fill("Question about EMI");
    await create.click();
    await expect.poll(() => hooks.filter((h) => h.body.type === "support-ticket").length).toBe(1);
    await expect.poll(async () => (await readLS(page, "pt-application"))?.tickets?.[0]?.title).toBe("Question about EMI");
  });

  test("low credit score note is shown", async ({ page }) => {
    await seed(page, { "pt-application": record({ lowScore: true }) });
    await page.goto(DASH);
    await expect(page.getByText(/EMI is not available for you/)).toBeVisible();
  });

  test("account menu: sign out clears local data and returns to the program page", async ({ page }) => {
    await seed(page, { "pt-application": record(), "pt-prefill": { fullName: "Test Applicant" } });
    await page.goto(DASH);
    await page.getByRole("button", { name: "Open my account menu" }).click();
    await page.getByRole("button", { name: /sign out/i }).click();
    await page.waitForURL((u) => !u.pathname.startsWith(DASH));
    expect(await readLS(page, "pt-application")).toBeNull();
    expect(await readLS(page, "pt-prefill")).toBeNull();
  });

  test("referral link can be copied", async ({ page, context }) => {
    test.skip(isMobile(page), "clipboard permission is desktop-only in Chromium emulation");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await seed(page, { "pt-application": record() });
    await page.goto(DASH);
    await page.getByRole("button", { name: "Open my account menu" }).click();
    await page.getByRole("button", { name: /refer/i }).click();
    await page.getByRole("button", { name: /copy link/i }).first().click();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain(LP);
  });
});

test.describe("Thank-you page", () => {
  test("renders with correct brand spelling and noindex header", async ({ page }) => {
    const res = await page.goto("/thankyou");
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator("body")).toContainText("Finsckool");
    await expect(page.locator("body")).not.toContainText("Finskool");
  });
});
