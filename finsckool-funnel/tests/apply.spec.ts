import { test, expect, APPLY, DASH, PREFILL, seed, readLS, fillSection, continueBtn, submitBtn } from "./fixtures";

const SECTIONS = 6;

async function completeTo(page: import("@playwright/test").Page, last: number, opts: { emi?: "ok" | "low" } = {}) {
  for (let i = 1; i < last; i++) {
    await fillSection(page, opts);
    await continueBtn(page).click();
    await expect(page).toHaveURL(new RegExp(`#section-${i + 1}`));
  }
}

test.describe("Application form", () => {
  test("requires a section to be valid before continuing", async ({ page }) => {
    await seed(page, { "pt-prefill": PREFILL });
    await page.goto(APPLY);
    await expect(page.getByText("We already have your details")).toBeVisible();
    await continueBtn(page).click();
    await expect(page.locator('[role="alert"]').first()).toBeVisible();
    await expect(page).not.toHaveURL(/#section-2/);
  });

  test("works without prefill (direct visit) and validates contact fields", async ({ page }) => {
    await page.goto(APPLY);
    await page.locator("#phone").fill("12345");
    await continueBtn(page).click();
    await expect(page.locator("#q-phone [role=alert]")).toBeVisible();
    await expect(page.locator("#q-fullName [role=alert]")).toBeVisible();
  });

  test("conditional questions follow the answers", async ({ page }) => {
    await seed(page, { "pt-prefill": PREFILL });
    await page.goto(APPLY);
    await completeTo(page, 2);
    await page.locator("#status").selectOption("Studying");
    await expect(page.locator("#q-studyYear")).toBeVisible();
    await expect(page.locator("#q-company")).toHaveCount(0);
    await page.locator("#status").selectOption("Working full time");
    await expect(page.locator("#q-company")).toBeVisible();
    await expect(page.locator("#q-studyYear")).toHaveCount(0);
  });

  test("answers survive a refresh (draft) and back/forward moves between sections", async ({ page }) => {
    await seed(page, { "pt-prefill": PREFILL });
    await page.goto(APPLY);
    await completeTo(page, 3);
    await page.locator("#college").fill("Draft University");
    await page.waitForTimeout(700); // autosave debounce
    expect((await readLS(page, "pt-application-draft"))?.answers?.college).toBe("Draft University");
    await page.reload();
    await expect(page.locator("#college")).toHaveValue("Draft University");
    await page.goBack();
    await expect(page).toHaveURL(/#section-2/);
    await expect(page.locator("#status")).toHaveValue("Working full time");
    await page.goForward();
    await expect(page).toHaveURL(/#section-3/);
  });

  test("EMI with a low credit score shows the warning and is recorded", async ({ page, leads, hooks }) => {
    await seed(page, { "pt-prefill": PREFILL });
    await page.goto(APPLY);
    await completeTo(page, SECTIONS, { emi: "low" });
    await fillSection(page, { emi: "low" });
    await expect(page.getByText(/not eligible for EMI/i)).toBeVisible();
    await submitBtn(page).click();
    await expect(page.locator("#consent-error")).toBeVisible();
    await page.locator("#q-consent input[type=checkbox]").check();
    await submitBtn(page).click();
    await page.waitForURL(new RegExp(DASH));
    expect(leads).toHaveLength(1);
    expect(leads[0].body).toMatchObject({ formTitle: "Apply - Career Advancement & Placement Track" });
    await expect.poll(() => hooks.length).toBeGreaterThanOrEqual(1);
    const app = hooks.find((h) => h.body.answers);
    expect(app?.body.emiEligible).toBe(false);
    expect((await readLS(page, "pt-application"))?.lowScore).toBe(true);
    expect(await readLS(page, "pt-application-draft")).toBeNull();
  });

  test("full submit (one-time payment) → portal; double click sends once", async ({ page, leads, failLead }) => {
    await seed(page, { "pt-prefill": PREFILL });
    await page.goto(`${APPLY}?utm_source=ig`);
    await completeTo(page, SECTIONS);
    await fillSection(page);
    await page.locator("#q-consent input[type=checkbox]").check();
    failLead.delayMs = 600;
    await submitBtn(page).dblclick();
    await page.waitForURL(new RegExp(DASH));
    expect(page.url()).toContain("utm_source=ig");
    expect(leads).toHaveLength(1);
    const rec = await readLS(page, "pt-application");
    expect(rec).toMatchObject({ fullName: "Test Applicant", email: "test.applicant@example.com", lowScore: false });
  });

  test("submit API failure keeps answers and shows an error", async ({ page, failLead }) => {
    await seed(page, { "pt-prefill": PREFILL });
    await page.goto(APPLY);
    await completeTo(page, SECTIONS);
    await fillSection(page);
    await page.locator("#q-consent input[type=checkbox]").check();
    failLead.status = 500;
    await submitBtn(page).click();
    await expect(page.getByText(/something went wrong|could not|try again/i).first()).toBeVisible();
    await expect(page).toHaveURL(/apply/);
    expect((await readLS(page, "pt-application"))?.submittedAt).toBeUndefined();
    expect(await readLS(page, "pt-application-draft")).not.toBeNull();
  });

  test("an applicant who already submitted is sent to the portal", async ({ page }) => {
    await seed(page, { "pt-application": { fullName: "Test Applicant", submittedAt: Date.now() } });
    await page.goto(APPLY);
    await page.waitForURL(new RegExp(DASH));
  });
});
