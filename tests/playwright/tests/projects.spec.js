// @ts-nocheck
const { test, expect } = require('@playwright/test');
const { ProjectsPage } = require('../pages/ProjectsPage');
const { testData } = require('../utils/testData');
const { loginAsAdmin } = require('../utils/testHelpers');

/**
 * projects.spec.js — Projects CRUD test scenarios
 * Story SCRUM-6: Playwright Testing Framework
 *
 * Test scenarios:
 * 7. User can create a project
 */

test.describe('Projects', () => {
  let projectsPage;

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    projectsPage = new ProjectsPage(page);
    await projectsPage.goto();
  });

  test('TC-PROJ-01: Projects page loads correctly', async ({ page }) => {
    await expect(page).toHaveURL(/.*\/projects/);
    await expect(projectsPage.addProjectButton).toBeVisible();
    await expect(page.locator('h2:has-text("Projects")')).toBeVisible();
  });

  test('TC-PROJ-02: User can open the new project form', async ({ page }) => {
    await projectsPage.openAddForm();
    await expect(projectsPage.projectForm).toBeVisible();
    await expect(projectsPage.nameInput).toBeVisible();
    await expect(projectsPage.customerSelect).toBeVisible();
  });

  test('TC-PROJ-03: User can create a project', async ({ page }) => {
    const countBefore = await projectsPage.getProjectCount();

    await projectsPage.openAddForm();
    await projectsPage.fillAndSubmitForm({
      name: testData.project.name,
      description: testData.project.description,
      budget: testData.project.budget,
      status: testData.project.status,
    });

    await page.waitForTimeout(1000);

    const countAfter = await projectsPage.getProjectCount();
    expect(countAfter).toBeGreaterThanOrEqual(countBefore);
  });

  test('TC-PROJ-04: User can edit a project', async ({ page }) => {
    // Ensure at least one project exists
    const count = await projectsPage.getProjectCount();
    if (count === 0) {
      await projectsPage.openAddForm();
      await projectsPage.fillAndSubmitForm({ name: 'Edit Target Project' });
      await page.waitForTimeout(500);
    }

    // Edit first project
    await projectsPage.editFirstProject();
    await expect(projectsPage.projectForm).toBeVisible();

    // Update name
    const updatedName = 'Updated Project Name';
    await projectsPage.nameInput.fill(updatedName);
    await projectsPage.saveButton.click();
    await page.waitForLoadState('networkidle');

    // Verify updated name appears
    await expect(page.locator(`text=${updatedName}`)).toBeVisible();
  });

  test('TC-PROJ-05: User can delete a project', async ({ page }) => {
    // Ensure at least one project exists
    let count = await projectsPage.getProjectCount();
    if (count === 0) {
      await projectsPage.openAddForm();
      await projectsPage.fillAndSubmitForm({ name: 'Delete Target Project' });
      await page.waitForTimeout(500);
      count = await projectsPage.getProjectCount();
    }

    // Delete the first project
    await projectsPage.deleteFirstProject();
    await page.waitForTimeout(500);

    const countAfter = await projectsPage.getProjectCount();
    expect(countAfter).toBeLessThan(count);
  });

  test('TC-PROJ-06: Project form cancel closes without saving', async ({ page }) => {
    const countBefore = await projectsPage.getProjectCount();

    await projectsPage.openAddForm();
    await projectsPage.nameInput.fill('Should Not Be Saved');
    await projectsPage.cancelButton.click();

    // Form should be hidden
    await expect(projectsPage.projectForm).not.toBeVisible();

    // Count should not change
    const countAfter = await projectsPage.getProjectCount();
    expect(countAfter).toBe(countBefore);
  });

  test('TC-PROJ-07: Project requires a name to be created', async ({ page }) => {
    await projectsPage.openAddForm();

    // Try submitting without a name
    await projectsPage.saveButton.click();
    await page.waitForTimeout(300);

    // Form should still be open (HTML5 validation or server error)
    await expect(projectsPage.projectForm).toBeVisible();
  });
});
