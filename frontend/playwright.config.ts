import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;
/** Set to test an already-running site (e.g. a preview deployment) instead of starting one. */
const externalBaseUrl = process.env.PLAYWRIGHT_TEST_BASE_URL;

/**
 * End-to-end smoke suite. On CI it runs against the production build
 * (`next start`); locally against the dev server. Chromium only (desktop +
 * mobile) to keep the pipeline fast; the specs avoid anything browser-specific.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 45_000,
  reporter: isCI
    ? [["github"], ["list"], ["junit", { outputFile: "reports/e2e-junit.xml" }], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: externalBaseUrl || "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop-chrome", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
    { name: "mobile-chrome", use: { ...devices["Pixel 5"] } },
  ],
  webServer: externalBaseUrl
    ? undefined
    : {
        command: isCI ? "npm run start" : "npm run dev",
        url: "http://localhost:3000/en",
        reuseExistingServer: !isCI,
        timeout: 180_000,
      },
});
