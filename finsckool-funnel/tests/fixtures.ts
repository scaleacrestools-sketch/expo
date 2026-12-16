import { test as base, expect, type Page, type Route } from "@playwright/test";

export const LP = "/finance-career-advancement-and-placement-track";
export const APPLY = "/lp/placement-track/apply";
export const DASH = "/lp/placement-track/dashboard";

export type Captured = { url: string; body: Record<string, unknown> };

type Fixtures = {
  leads: Captured[];
  hooks: Captured[];
  /** make the next lead-create calls fail with this HTTP status (0 = succeed) */
  failLead: { status: number; delayMs: number };
  failHook: { status: number };
  consoleErrors: string[];
};

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });

export const test = base.extend<Fixtures>({
  leads: async ({}, use) => use([]),
  hooks: async ({}, use) => use([]),
  failLead: async ({}, use) => use({ status: 0, delayMs: 0 }),
  failHook: async ({}, use) => use({ status: 0 }),
  consoleErrors: async ({}, use) => use([]),
  page: async ({ page, baseURL, leads, hooks, failLead, failHook, consoleErrors }, use) => {
    const origin = new URL(baseURL!).origin;
    // 1. Never let a test reach production or a third party (tracking, fonts CDN, api.finsckool.com …).
    await page.route("**/*", (route) => {
      const u = new URL(route.request().url());
      if (u.origin !== origin && !u.protocol.startsWith("data")) return route.abort();
      return route.fallback();
    });
    // 2. Lead API (whatever base URL the build was given).
    await page.route(/\/api\/v1\/lead\/create/, async (route) => {
      leads.push({ url: route.request().url(), body: route.request().postDataJSON() });
      if (failLead.delayMs) await new Promise((r) => setTimeout(r, failLead.delayMs));
      if (failLead.status) return json(route, failLead.status, { success: false, message: "Mocked failure" });
      return json(route, 200, { success: true, data: { id: "test-lead" } });
    });
    // 3. Placement webhook proxy.
    await page.route(/\/api\/placement-application$/, (route) => {
      hooks.push({ url: route.request().url(), body: route.request().postDataJSON() });
      if (failHook.status) return json(route, failHook.status, { ok: false });
      return json(route, 200, { ok: true });
    });
    page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const t = m.text();
      // Expected noise: blocked third-party requests and errors we provoke on purpose.
      if (/net::ERR_FAILED|Failed to load resource|ERR_BLOCKED/.test(t)) return;
      if (/Hero sign-up failed|Error submitting form|Portal notify failed|Placement application|Mocked failure|AxiosError|status code 5\d\d/i.test(t)) return;
      consoleErrors.push(t);
    });
    await use(page);
  },
});

export { expect };

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024;

export const PREFILL = { fullName: "Test Applicant", email: "test.applicant@example.com", phone: "9876543210", gender: "Female" };

export const record = (extra: Record<string, unknown> = {}) => ({
  name: "Test Applicant",
  fullName: "Test Applicant",
  email: "test.applicant@example.com",
  phone: "9876543210",
  submittedAt: Date.now() - 3_600_000,
  lowScore: false,
  ...extra,
});

export async function seed(page: Page, items: Record<string, unknown>) {
  await page.addInitScript((s) => {
    if (sessionStorage.getItem("__seeded")) return; // seed once per tab so reloads keep app state
    sessionStorage.setItem("__seeded", "1");
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
  }, items);
}

export const readLS = (page: Page, key: string) =>
  page.evaluate((k) => {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : null;
  }, key);

/** Answer every visible required question in the current application section. */
export async function fillSection(page: Page, opts: { emi?: "ok" | "low" } = {}) {
  // Two passes: answers can reveal conditional questions (e.g. company after "Working full time").
  await fillPass(page, opts);
  await fillPass(page, opts);
}

async function fillPass(page: Page, opts: { emi?: "ok" | "low" }) {
  const ids = await page.locator('[id^="q-"]:not(#q-consent)').evaluateAll((els) => els.map((e) => e.id.slice(2)));
  for (const id of ids) {
    const box = page.locator(`#q-${id}`);
    if (!(await box.isVisible())) continue;
    const select = box.locator("select");
    const textarea = box.locator("textarea");
    const radios = box.locator('input[type="radio"]');
    const checks = box.locator('input[type="checkbox"]');
    if (await select.count()) {
      if ((await select.inputValue()) !== "") continue;
      if (id === "payMode") await select.selectOption(opts.emi ? "6-month EMI" : "One-time payment");
      else if (id === "creditScore") await select.selectOption(opts.emi === "low" ? "Below 680" : "750 or above");
      else if (id === "status") await select.selectOption("Working full time");
      else await select.selectOption({ index: 1 });
    } else if (await textarea.count()) {
      if (!(await textarea.inputValue()))
        await textarea.fill("I have learned financial modelling and valuation and now want a focused path to an analyst role.");
    } else if (await radios.count()) {
      if (!(await box.locator('input[type="radio"]:checked').count())) await radios.first().locator("xpath=ancestor::label[1]").click();
    } else if (await checks.count()) {
      if (!(await box.locator('input[type="checkbox"]:checked').count())) await checks.first().locator("xpath=ancestor::label[1]").click();
    } else {
      const input = box.locator("input");
      if (!(await input.count()) || (await input.inputValue())) continue;
      const v: Record<string, string> = {
        fullName: "Test Applicant",
        email: "test.applicant@example.com",
        phone: "9876543210",
        city: "Pune, Maharashtra",
        gradYear: "2023",
        company: "Analyst at Example Ltd",
        college: "Example University",
      };
      if (id === "linkedin") continue; // optional
      await input.fill(v[id] ?? "Test value");
    }
  }
}

export const continueBtn = (page: Page) => page.getByRole("button", { name: /save & continue/i });
export const submitBtn = (page: Page) => page.getByRole("button", { name: /submit application/i });
