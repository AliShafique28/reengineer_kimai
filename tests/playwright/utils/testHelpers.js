// @ts-nocheck
const { LoginPage } = require('../pages/LoginPage');

/**
 * testHelpers.js — Shared utility functions for Playwright tests
 */

/**
 * Login as admin and store authentication state.
 * Call this in beforeEach or beforeAll to ensure authenticated session.
 * @param {import('@playwright/test').Page} page
 */
async function loginAsAdmin(page) {
  const loginPage = new LoginPage(page);
  await loginPage.loginAsAdmin();

  // Verify we're no longer on login page
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 15000 });
}

/**
 * Wait for a toast/notification to appear and disappear.
 * Handles both success and error notifications.
 * @param {import('@playwright/test').Page} page
 * @param {number} [timeout=5000]
 */
async function waitForNotification(page, timeout = 5000) {
  try {
    const notification = page.locator('[class*="toast"], [class*="alert"], [role="alert"]').first();
    await notification.waitFor({ timeout });
    return await notification.textContent();
  } catch {
    return null;
  }
}

/**
 * Ensure user is on the expected page. Navigates if not already there.
 * @param {import('@playwright/test').Page} page
 * @param {string} path - e.g. '/dashboard'
 */
async function ensureOnPage(page, path) {
  if (!page.url().includes(path)) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
}

/**
 * Wait for all pending network requests to settle.
 * Useful after form submissions.
 * @param {import('@playwright/test').Page} page
 */
async function waitForNetworkIdle(page) {
  await page.waitForLoadState('networkidle');
}

/**
 * Get current URL path
 * @param {import('@playwright/test').Page} page
 * @returns {string}
 */
function getCurrentPath(page) {
  return new URL(page.url()).pathname;
}

/**
 * Dismiss any open dialog (confirm/alert)
 * @param {import('@playwright/test').Page} page
 * @param {boolean} [accept=true]
 */
function handleNextDialog(page, accept = true) {
  page.once('dialog', (dialog) => {
    if (accept) dialog.accept();
    else dialog.dismiss();
  });
}

module.exports = {
  loginAsAdmin,
  waitForNotification,
  ensureOnPage,
  waitForNetworkIdle,
  getCurrentPath,
  handleNextDialog,
};
