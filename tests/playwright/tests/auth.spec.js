// @ts-nocheck
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { testData } = require('../utils/testData');
const { getCurrentPath } = require('../utils/testHelpers');

/**
 * auth.spec.js — Authentication test scenarios
 * Story SCRUM-6: Playwright Testing Framework
 *
 * Test scenarios:
 * 1. User can login with valid credentials
 * 2. User can logout
 */

test.describe('Authentication', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
  });

  test('TC-AUTH-01: User can login with valid credentials', async ({ page }) => {
    await loginPage.goto();

    // Confirm we're on the login page
    expect(page.url()).toContain('/login');

    // Perform login
    await loginPage.login(testData.admin.email, testData.admin.password);

    // Should be redirected away from login
    await expect(page).not.toHaveURL(/.*\/login/);

    // Should be on dashboard
    expect(getCurrentPath(page)).toContain('/dashboard');
  });

  test('TC-AUTH-02: User sees error with invalid credentials', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login(
      testData.invalidCredentials.email,
      testData.invalidCredentials.password
    );

    // Should remain on login or show error
    const isOnLogin = await loginPage.isOnLoginPage();
    const errorMsg = await loginPage.getErrorMessage();

    // Either stayed on login page or error is shown
    expect(isOnLogin || errorMsg !== null).toBeTruthy();
  });

  test('TC-AUTH-03: User can logout', async ({ page }) => {
    // Login first
    await loginPage.loginAsAdmin();
    await expect(page).not.toHaveURL(/.*\/login/);

    // Now logout
    await loginPage.logout();

    // Should be back on login page
    await page.waitForURL(/.*\/login/, { timeout: 10000 });
    expect(getCurrentPath(page)).toContain('/login');
  });

  test('TC-AUTH-04: Protected routes redirect unauthenticated users to login', async ({ page }) => {
    // Try accessing dashboard without auth
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Should be redirected to login
    await page.waitForURL(/.*\/login/, { timeout: 10000 });
    expect(getCurrentPath(page)).toContain('/login');
  });

  test('TC-AUTH-05: Login page is accessible', async ({ page }) => {
    await loginPage.goto();
    await expect(page).toHaveURL(/.*\/login/);

    // Email and password inputs should be visible
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
