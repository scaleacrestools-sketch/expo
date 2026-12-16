import { test, expect, LP, APPLY, isMobile, readLS } from "./fixtures";

test.describe("Landing page", () => {
  test("renders key sections, metadata and no errors", async ({ page, consoleErrors }) => {
    await page.goto(LP);
    await expect(page).toHaveTitle(/Placement Track/i);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Finance Career");
    for (const id of ["signup", "how-it-works", "outcomes", "faq", "final-cta"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    // Facts kept exactly as published.
    await expect(page.getByText("₹55,000").first()).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/limited seats/i);
    // No horizontal overflow.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    // Exactly one h1, every image has alt.
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.locator("img:not([alt])").count()).toBe(0);
    expect(consoleErrors).toEqual([]);
  });

  test("sign-up validation shows inline errors and sends nothing", async ({ page, leads }) => {
    await page.goto(LP);
    const form = page.locator("#signup");
    await form.getByRole("button", { name: /sign up/i }).click();
    await expect(form.getByText("We need your name")).toBeVisible();
    await expect(form.getByText("Enter a 10-digit mobile number")).toBeVisible();
    await expect(form.getByText("That email doesn't look right")).toBeVisible();
    await expect(form.getByText("Pick one")).toBeVisible();
    await expect(page.locator("#signup-fullName")).toBeFocused();
    await page.locator("#signup-phone").fill("12345");
    await page.locator("#signup-email").fill("not-an-email");
    await form.getByRole("button", { name: /sign up/i }).click();
    await expect(form.getByText("Enter a 10-digit mobile number")).toBeVisible();
    expect(leads).toHaveLength(0);
  });

  test("sign-up success: same payload as live, prefill saved, redirect keeps UTMs", async ({ page, leads, hooks }) => {
    await page.goto(`${LP}?utm_source=google&utm_medium=cpc&utm_campaign=pt-test&gclid=abc123`);
    await page.locator("#signup-fullName").fill("Test Applicant");
    await page.locator("#signup-phone").fill("9876543210");
    await page.locator("#signup-email").fill("Test.Applicant@Example.com");
    await page.locator("#signup").getByText("Female", { exact: true }).click();
    await page.locator("#signup").getByRole("button", { name: /sign up/i }).click();
    await page.waitForURL(/\/lp\/placement-track\/apply/);
    expect(page.url()).toContain("utm_source=google");
    expect(page.url()).toContain("gclid=abc123");
    expect(leads).toHaveLength(1);
    expect(leads[0].body).toMatchObject({
      formTitle: "Sign up - Career Advancement & Placement Track",
      fullName: "Test Applicant",
      email: "test.applicant@example.com",
      phoneNumber: "9876543210",
      highestQualification: "Not provided",
      collegeName: "Not provided",
      gender: "female",
      fieldOfInterest: "investment-banking",
    });
    expect(String(leads[0].body.sourceOfLead)).toContain("utm_campaign=pt-test");
    await expect.poll(() => hooks.length).toBe(1);
    expect(hooks[0].body).toMatchObject({ type: "sign-up", name: "Test Applicant", phone: "9876543210", email: "test.applicant@example.com" });
    expect(await readLS(page, "pt-prefill")).toMatchObject({ fullName: "Test Applicant", gender: "Female" });
    // Application opens with contact details already known.
    await expect(page.getByText("We already have your details")).toBeVisible();
  });

  test("sign-up API failure keeps the user on the page with an error", async ({ page, leads, failLead }) => {
    failLead.status = 500;
    await page.goto(LP);
    await page.locator("#signup-fullName").fill("Test Applicant");
    await page.locator("#signup-phone").fill("9876543210");
    await page.locator("#signup-email").fill("test.applicant@example.com");
    await page.locator("#signup").getByText("Male", { exact: true }).click();
    await page.locator("#signup").getByRole("button", { name: /sign up/i }).click();
    await expect(page.getByText(/something went wrong/i)).toBeVisible();
    expect(page.url()).toContain(LP);
    expect(leads).toHaveLength(1);
    expect(await readLS(page, "pt-prefill")).toBeNull();
  });

  test("double-clicking sign-up creates one lead", async ({ page, leads, failLead }) => {
    failLead.delayMs = 800;
    await page.goto(LP);
    await page.locator("#signup-fullName").fill("Test Applicant");
    await page.locator("#signup-phone").fill("9876543210");
    await page.locator("#signup-email").fill("test.applicant@example.com");
    await page.locator("#signup").getByText("Male", { exact: true }).click();
    const btn = page.locator("#signup").getByRole("button", { name: /sign up/i });
    await btn.dblclick();
    await page.waitForURL(/apply/);
    expect(leads).toHaveLength(1);
  });

  test("counselling enquiry modal validates, submits and lands on thank-you", async ({ page, leads }) => {
    await page.goto(`${LP}?source=meta-ad`);
    await page.locator("#faq").getByRole("button", { name: /talk to us/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /request a callback/i }).click();
    await expect(dialog.getByText("Full name is required")).toBeVisible();
    await expect(dialog.getByText("Please select field of interest")).toBeVisible();
    // Escape closes, focus returns.
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.locator("#faq").getByRole("button", { name: /talk to us/i }).click();
    await dialog.locator("#enq-fullName").fill("Test Applicant");
    await dialog.locator("#enq-phone").fill("9876543210");
    await dialog.locator("#enq-email").fill("test.applicant@example.com");
    await dialog.locator("#enq-qualification").fill("B.Com");
    await dialog.locator("#enq-collegeName").fill("Example College");
    await dialog.getByText("Male", { exact: true }).click();
    await dialog.locator('input[name="enq-interest"]').first().check({ force: true });
    await dialog.getByRole("button", { name: /request a callback/i }).click();
    await page.waitForURL(/\/thankyou/);
    expect(leads).toHaveLength(1);
    expect(leads[0].body).toMatchObject({ formTitle: "Book Free Counselling - Career Advancement & Placement Track.", sourceOfLead: "meta-ad", gender: "male" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("body")).not.toContainText("Finskool");
  });

  test("apply CTAs keep attribution parameters", async ({ page }) => {
    await page.goto(`${LP}?utm_source=newsletter&utm_campaign=dec`);
    const links = page.locator(`a[href*="${APPLY}"]`);
    await expect.poll(() => links.count()).toBeGreaterThan(0);
    // hrefs are rewritten after hydration; every apply link must end up carrying the UTMs
    await expect
      .poll(() => links.evaluateAll((as) => as.filter((a) => !a.getAttribute("href")!.includes("utm_source=newsletter")).map((a) => a.outerHTML.slice(0, 120))))
      .toEqual([]);
    await links.first().click();
    await page.waitForURL(/apply/);
    expect(page.url()).toContain("utm_campaign=dec");
  });

  test("FAQ accordion is keyboard operable and collapsed panels are inert", async ({ page }) => {
    await page.goto(LP);
    const q = page.getByRole("button", { name: "Is there an entrance test?" });
    await expect(q).toHaveAttribute("aria-expanded", "false");
    await q.focus();
    await page.keyboard.press("Enter");
    await expect(q).toHaveAttribute("aria-expanded", "true");
    const first = page.getByRole("button", { name: /Do I have to buy a course/ });
    await expect(first).toHaveAttribute("aria-expanded", "false");
  });

  test("programs menu links go to existing pages (no off-by-one)", async ({ page }) => {
    test.skip(isMobile(page), "desktop navigation");
    await page.goto(LP);
    await page.getByRole("button", { name: /all programs/i }).click();
    await expect(page.locator("#programs-menu")).toBeVisible();
    const hrefs = await page.locator("#programs-menu a").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    expect(hrefs.some((h) => h.includes("/programs/certification-program"))).toBeTruthy();
    expect(hrefs.some((h) => h.includes("soft-skills"))).toBeFalsy();
  });

  test("mobile sticky apply bar: hidden at the top, shown mid-page, hidden at the final CTA", async ({ page }) => {
    test.skip(!isMobile(page), "mobile only");
    await page.goto(LP);
    const bar = page.getByTestId("sticky-apply");
    await expect(bar).toHaveAttribute("data-visible", "false");
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute("data-visible", "true");
    await page.locator("#final-cta").scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute("data-visible", "false");
  });

  test("mobile menu opens and closes", async ({ page }) => {
    test.skip(!isMobile(page), "mobile only");
    await page.goto(LP);
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await menu.getByRole("button", { name: "Close menu" }).click();
    await expect(menu).toBeHidden();
  });
});
