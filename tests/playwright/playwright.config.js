// @ts-nocheck
const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright configuration for Kimai MERN automated testing.
 * Docs: https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  // Directory containing test files
  testDir: './tests',

  // Run tests in parallel
  fullyParallel: true,

  // Fail the build on CI if test.only() is left in source
  forbidOnly: !!process.env.CI,

  // Retry failed tests none
  retries: 0,

  // Single worker in CI, auto-detect locally
  workers: process.env.CI ? 1 : undefined,

  // Reporters: HTML report + Jira custom reporter
  reporter: [
    ['html', { outputFolder: '../../reports/playwright-report', open: 'never' }],
    ['./utils/jiraReporter.js'],
  ],
  // Note: The jiraReporter.js custom reporter auto-creates Jira bugs for failed tests.

  // Global test settings
  use: {
    // Base URL for the frontend app
    baseURL: process.env.FRONTEND_URL || 'http://localhost:5178',

    // Collect trace on retry
    trace: 'on-first-retry',

    // Screenshot only on failure
    screenshot: 'only-on-failure',

    // Video off by default (saves disk)
    video: 'off',

    // Default navigation timeout
    navigationTimeout: 30000,

    // Default action timeout
    actionTimeout: 15000,
  },

  // Screenshot output folder
  outputDir: '../../screenshots',

  // Test projects (browser configurations)
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        headless: true,
      },
    },
  ],
});
