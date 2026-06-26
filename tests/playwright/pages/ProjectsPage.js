// @ts-nocheck
/**
 * ProjectsPage — Page Object Model
 * Encapsulates all interactions with the Projects page (/projects)
 * Based on Projects.jsx — IDs: add-project-btn, project-form, project-name,
 * project-customer, project-desc, project-budget, project-status, project-save-btn
 */
class ProjectsPage {
  constructor(page) {
    this.page = page;

    // Toolbar
    this.addProjectButton = page.locator('#add-project-btn');
    this.projectCountText = page.locator('text=total projects');

    // Form fields
    this.projectForm = page.locator('#project-form');
    this.nameInput = page.locator('#project-name');
    this.customerSelect = page.locator('#project-customer');
    this.descriptionInput = page.locator('#project-desc');
    this.budgetInput = page.locator('#project-budget');
    this.statusSelect = page.locator('#project-status');
    this.saveButton = page.locator('#project-save-btn');
    this.cancelButton = page.locator('button:has-text("Cancel")');
    this.formError = page.locator('.text-red-400');

    // Project cards
    this.projectCards = page.locator('.glass-card .font-semibold.text-white');
    this.editButtons = page.locator('button:has-text("Edit")');
    this.deleteButtons = page.locator('button:has-text("Delete")');
    this.noProjectsMsg = page.locator('text=No projects yet');
  }

  /**
   * Navigate to projects page
   */
  async goto() {
    await this.page.goto('/projects');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Open the new project form
   */
  async openAddForm() {
    await this.addProjectButton.click();
    await this.projectForm.waitFor({ timeout: 5000 });
  }

  /**
   * Fill and submit the project form
   * @param {{ name: string, customer?: string, description?: string, budget?: string, status?: string }} data
   */
  async fillAndSubmitForm({ name, customer, description, budget, status } = {}) {
    await this.nameInput.fill(name || 'Test Project');

    // Select customer (required — pick first available if not specified)
    if (customer) {
      await this.customerSelect.selectOption({ label: customer });
    } else {
      const options = await this.customerSelect.locator('option').allTextContents();
      const validOption = options.find((o) => o.trim() && !o.includes('Select'));
      if (validOption) {
        await this.customerSelect.selectOption({ label: validOption.trim() });
      }
    }

    if (description) {
      await this.descriptionInput.fill(description);
    }
    if (budget) {
      await this.budgetInput.fill(budget);
    }
    if (status) {
      await this.statusSelect.selectOption(status);
    }

    await this.saveButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click Edit on the first project card
   */
  async editFirstProject() {
    await this.editButtons.first().click();
    await this.projectForm.waitFor({ timeout: 5000 });
  }

  /**
   * Click Delete on the first project (handles confirm dialog)
   */
  async deleteFirstProject() {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.deleteButtons.first().click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get count of project cards displayed
   * @returns {Promise<number>}
   */
  async getProjectCount() {
    try {
      await this.projectCards.first().waitFor({ timeout: 5000 });
      return await this.projectCards.count();
    } catch {
      return 0;
    }
  }

  /**
   * Check if a project name is visible in the cards
   * @param {string} name
   */
  async isProjectVisible(name) {
    try {
      await this.page.locator(`text=${name}`).waitFor({ timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = { ProjectsPage };
