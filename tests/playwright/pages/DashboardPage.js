// @ts-nocheck
/**
 * DashboardPage — Page Object Model
 * Encapsulates all interactions with the Dashboard page (/dashboard)
 */
class DashboardPage {
  constructor(page) {
    this.page = page;

    // Locators — matched to Dashboard.jsx structure
    this.heading = page.locator('h2').first();
    this.statsCards = page.locator('.grid .rounded-2xl, [class*="gradient"]');
    this.todayStatCard = page.locator('text=Today').first();
    this.weekStatCard = page.locator('text=This Week').first();
    this.monthStatCard = page.locator('text=This Month').first();
    this.recentEntriesTable = page.locator('table').first();
    this.recentEntriesSection = page.locator('text=Recent Time Entries').first();
    this.loadingIndicator = page.locator('text=Loading...').first();
    this.noDataMessage = page.locator('text=No time entries yet, text=No data yet').first();

    // Timer locators (Timer component on Dashboard)
    this.timerStartButton = page.locator('button:has-text("Start"), button:has-text("▶")').first();
    this.timerStopButton = page.locator('button:has-text("Stop"), button:has-text("■")').first();
    this.timerDisplay = page.locator('[class*="timer"], [class*="Timer"]').first();
    this.timerProjectSelect = page.locator('select').first();
  }

  /**
   * Navigate to dashboard page
   */
  async goto() {
    await this.page.goto('/dashboard');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if dashboard is loaded (heading visible)
   */
  async isLoaded() {
    try {
      await this.heading.waitFor({ timeout: 10000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Wait for stats data to load (loading indicator gone)
   */
  async waitForStats() {
    try {
      await this.loadingIndicator.waitFor({ state: 'detached', timeout: 15000 });
    } catch {
      // If loading indicator never appeared, stats loaded immediately
    }
  }

  /**
   * Get the page title/greeting text
   */
  async getHeadingText() {
    return await this.heading.textContent();
  }

  /**
   * Start timer by selecting a project and clicking Start
   * @param {string} [projectName] - Optional project name to select
   */
  async startTimer(projectName) {
    if (projectName) {
      const options = await this.timerProjectSelect.locator('option').allTextContents();
      const match = options.find((o) => o.toLowerCase().includes(projectName.toLowerCase()));
      if (match) {
        await this.timerProjectSelect.selectOption({ label: match });
      }
    }
    await this.timerStartButton.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Stop the running timer
   */
  async stopTimer() {
    await this.timerStopButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if timer is currently running
   */
  async isTimerRunning() {
    try {
      await this.timerStopButton.waitFor({ timeout: 2000 });
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = { DashboardPage };
