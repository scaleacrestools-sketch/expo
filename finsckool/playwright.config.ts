import { defineConfig, devices } from '@playwright/test';

// E2E_BASE_URL points the suite at an already running or deployed site (for example the
// Netlify preview). Without it, a production build is started locally on port 3210.
const external = process.env.E2E_BASE_URL;
const baseURL = external || 'http://localhost:3210';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL, trace: 'off', screenshot: 'only-on-failure', viewport: { width: 1366, height: 900 },
    permissions: ['camera', 'microphone'],
    launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } }],
  webServer: external ? undefined : { command: 'npm run start -- -p 3210', url: `${baseURL}/api/health`, reuseExistingServer: true, timeout: 120_000 },
});
