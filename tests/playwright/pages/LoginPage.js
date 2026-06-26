// @ts-nocheck
/**
 * LoginPage — Page Object Model
 * Encapsulates all interactions with the Login page (/login)
 */
class LoginPage {
  constructor(page) {
    this.page = page;

    // Locators
    this.emailInput = page.locator('input[type="email"], input[name="email"], input[placeholder*="email" i]').first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.loginButton = page.locator('button[type="submit"]').first();
    this.errorMessage = page.locator('.error, [class*="error"], [class*="alert"], [role="alert"]').first();
    this.logoutButton = page.locator('button:has-text("Logout"), a:has-text("Logout"), button:has-text("Sign Out")').first();
  }

  /**
   * Navigate to the login page
   */
  async goto() {
    await this.page.goto('/login');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Perform login with given credentials
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    await this.goto();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    // Wait for navigation after login
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Login with valid test credentials
   */
  async loginAsAdmin() {
    const email = process.env.TEST_EMAIL || 'admin@kimai.local';
    const password = process.env.TEST_PASSWORD || 'admin123';
    await this.login(email, password);
  }

  /**
   * Perform logout
   */
  async logout() {
    await this.logoutButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if user is on login page
   */
  async isOnLoginPage() {
    return this.page.url().includes('/login');
  }

  /**
   * Get error message text
   */
  async getErrorMessage() {
    try {
      await this.errorMessage.waitFor({ timeout: 3000 });
      return await this.errorMessage.textContent();
    } catch {
      return null;
    }
  }
}

module.exports = { LoginPage };
