import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";

const testEnvironment = process.env.TEST_ENV ?? "testing";
const environmentFile = path.resolve(__dirname, `.env.${testEnvironment}`);

// Load the selected environment first, then use .env as a fallback for missing values.
dotenv.config({ path: environmentFile });
dotenv.config({ path: path.resolve(__dirname, ".env") });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
const isCI = Boolean(
  (globalThis as { process?: { env?: { CI?: string } } }).process?.env?.CI,
);

export default defineConfig({
  // globalTimeout: 60_000,
  timeout: Math.max(60_000, (Number(process.env.OTP_EMAIL_TIMEOUT_MS) || 30_000) + 30_000),
  testDir: "./",
  testMatch: ["tests/**/*.spec.ts", "e2e/**/*.spec.ts"],
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: isCI,
  /* Retry on CI only */
  retries: isCI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: isCI ? 1 : undefined,
  globalSetup: require.resolve("./tests/helpers/global-setup.ts"),
  globalTeardown: require.resolve("./tests/helpers/global-teardown.ts"),

  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ["html"],
    ["junit", { outputFile: "zephyr-results/junit.xml" }],
    [
      "allure-playwright",
      {
        detail: true,
        suittitle: true,
        environmentInfo: {
          Application: "LEDSAK",
          "Release Version": "2.4.0",
          "Build Number": "105",
          Environment: testEnvironment.toUpperCase(),
          "Base URL": process.env.APP_URL,
          Browser: "Chromium",
          // 'Operating System': `${os.platform()} ${os.release()}`,
          // 'Node Version': process.version,
        },
      },
    ],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: process.env.APP_URL,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    // video: "retain-on-failure",
    ignoreHTTPSErrors: true,
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: {
        // ...devices["Desktop Chrome"],
        viewport: null,
        launchOptions: {
          args: ["--start-maximized"],
        },
      },
    },

    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },

    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
