import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT || 3100);
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

/**
 * E2E suite. Every request to a host other than the app itself is blocked in tests/fixtures.ts,
 * and the lead API + webhook are intercepted, so no test can create a real lead, message or payment.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: BASE_URL,
    trace: "off",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npm run build && ENABLE_MOCK_API=true npx next start -p ${PORT}`,
        url: `${BASE_URL}/finance-career-advancement-and-placement-track`,
        reuseExistingServer: true,
        timeout: 240_000,
      },
});
