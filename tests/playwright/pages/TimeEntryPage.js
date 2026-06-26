// @ts-nocheck
/**
 * TimeEntryPage — Page Object Model
 * Encapsulates all interactions with the Time Entries page (/time-entries)
 * Based on TimeEntries.jsx structure with IDs: add-entry-btn, time-entry-form,
 * entry-project, entry-date, entry-start, entry-end, entry-task, entry-save-btn
 */
class TimeEntryPage {
  constructor(page) {
    this.page = page;

    // Toolbar
    this.addEntryButton = page.locator('#add-entry-btn');
    this.filterFromInput = page.locator('#filter-from');
    this.filterToInput = page.locator('#filter-to');
    this.filterButton = page.locator('button:has-text("Filter")');

    // Form fields (from TimeEntries.jsx IDs)
    this.entryForm = page.locator('#time-entry-form');
    this.projectSelect = page.locator('#entry-project');
    this.dateInput = page.locator('#entry-date');
    this.startTimeInput = page.locator('#entry-start');
    this.endTimeInput = page.locator('#entry-end');
    this.taskInput = page.locator('#entry-task');
    this.descInput = page.locator('#entry-desc');
    this.saveButton = page.locator('#entry-save-btn');
    this.cancelButton = page.locator('button:has-text("Cancel")');
    this.formError = page.locator('.text-red-400');

    // Table
    this.entriesTable = page.locator('.data-table, table').first();
    this.editButtons = page.locator('button:has-text("Edit")');
    this.deleteButtons = page.locator('button:has-text("Delete")');
    this.noEntriesMsg = page.locator('text=No entries found');

    // Timer on time entries page
    this.timerStartButton = page.locator('button:has-text("Start")').first();
    this.timerStopButton = page.locator('button:has-text("Stop")').first();
  }

  /**
   * Navigate to time entries page
   */
  async goto() {
    await this.page.goto('/time-entries');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Open the Add Entry form
   */
  async openAddForm() {
    await this.addEntryButton.click();
    await this.entryForm.waitFor({ timeout: 5000 });
  }

  /**
   * Fill out and submit the time entry form
   * @param {{ project?: string, date?: string, startTime?: string, endTime?: string, task?: string, description?: string }} data
   */
  async fillAndSubmitForm({ project, date, startTime, endTime, task, description } = {}) {
    // Select project (pick first available if none specified)
    if (project) {
      await this.projectSelect.selectOption({ label: project });
    } else {
      const options = await this.projectSelect.locator('option').allTextContents();
      const validOption = options.find((o) => o.trim() && !o.includes('Select'));
      if (validOption) {
        await this.projectSelect.selectOption({ label: validOption.trim() });
      }
    }

    // Fill date
    const entryDate = date || new Date().toISOString().split('T')[0];
    await this.dateInput.fill(entryDate);

    // Fill start time
    const start = startTime || '09:00';
    await this.startTimeInput.fill(start);

    // Fill end time
    if (endTime) {
      await this.endTimeInput.fill(endTime);
    } else {
      await this.endTimeInput.fill('10:00');
    }

    // Fill task
    if (task) {
      await this.taskInput.fill(task);
    }

    // Fill description
    if (description) {
      await this.descInput.fill(description);
    }

    await this.saveButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click Edit on the first entry in the table
   */
  async editFirstEntry() {
    await this.editButtons.first().click();
    await this.entryForm.waitFor({ timeout: 5000 });
  }

  /**
   * Click Delete on the first entry — handles browser confirm dialog
   */
  async deleteFirstEntry() {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.deleteButtons.first().click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Count the number of rows in the entries table
   * @returns {Promise<number>}
   */
  async getEntryCount() {
    try {
      await this.entriesTable.waitFor({ timeout: 5000 });
      return await this.entriesTable.locator('tbody tr').count();
    } catch {
      return 0;
    }
  }

  /**
   * Start the quick timer on the time entries page
   */
  async startTimer() {
    await this.timerStartButton.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Stop the running timer
   */
  async stopTimer() {
    await this.timerStopButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { TimeEntryPage };
