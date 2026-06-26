// @ts-nocheck
const { test, expect } = require('@playwright/test');
const { DashboardPage } = require('../pages/DashboardPage');
const { testData } = require('../utils/testData');
const { loginAsAdmin } = require('../utils/testHelpers');

/**
 * dashboard.spec.js — Dashboard test scenarios
 * Story SCRUM-6: Playwright Testing Framework
 *
 * Test scenarios:
 * 8. User can view dashboard stats
 */

test.describe('Dashboard', () => {
  let dashboardPage;

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
  });

  test('TC-DASH-01: Dashboard loads after login', async ({ page }) => {
    await expect(page).toHaveURL(/.*\/dashboard/);
    const isLoaded = await dashboardPage.isLoaded();
    expect(isLoaded).toBeTruthy();
  });

  test('TC-DASH-02: Dashboard shows greeting with user name', async ({ page }) => {
    const headingText = await dashboardPage.getHeadingText();
    // Should contain a greeting (Good morning/afternoon/evening)
    expect(headingText).toMatch(/Good (morning|afternoon|evening)/i);
  });

  test('TC-DASH-03: Dashboard shows Today stat card', async ({ page }) => {
    await expect(dashboardPage.todayStatCard).toBeVisible({ timeout: 10000 });
  });

  test('TC-DASH-04: Dashboard shows This Week stat card', async ({ page }) => {
    await expect(dashboardPage.weekStatCard).toBeVisible({ timeout: 10000 });
  });

  test('TC-DASH-05: Dashboard shows This Month stat card', async ({ page }) => {
    await expect(dashboardPage.monthStatCard).toBeVisible({ timeout: 10000 });
  });

  test('TC-DASH-06: Dashboard shows Recent Time Entries section', async ({ page }) => {
    await expect(dashboardPage.recentEntriesSection).toBeVisible({ timeout: 10000 });
  });

  test('TC-DASH-07: Dashboard timer is present', async ({ page }) => {
    // Timer component should be on the dashboard
    const timerVisible = await dashboardPage.timerStartButton.isVisible()
      .catch(() => false);
    const timerProjectVisible = await dashboardPage.timerProjectSelect.isVisible()
      .catch(() => false);

    // At least one timer element should be present
    expect(timerVisible || timerProjectVisible).toBeTruthy();
  });

  test('TC-DASH-08: Navigation to Time Entries page works', async ({ page }) => {
    // Click the sidebar link to Time Entries
    await page.locator('a[href="/time-entries"], a:has-text("Time")').first().click();
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/time-entries');
  });

  test('TC-DASH-09: Navigation to Projects page works', async ({ page }) => {
    await page.locator('a[href="/projects"], a:has-text("Project")').first().click();
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/projects');
  });

  test('TC-DASH-10: Stats data loads without error', async ({ page }) => {
    await dashboardPage.waitForStats();

    // No error states should be visible
    const errorVisible = await page.locator('text=Error, text=Failed, text=Something went wrong')
      .first()
      .isVisible()
      .catch(() => false);

    expect(errorVisible).toBeFalsy();
  });
});
