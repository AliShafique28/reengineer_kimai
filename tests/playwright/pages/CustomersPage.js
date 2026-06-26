// @ts-nocheck
/**
 * CustomersPage — Page Object Model
 * Encapsulates all interactions with the Customers page (/customers)
 * Based on Customers.jsx — IDs: add-customer-btn, customer-form, cust-name,
 * cust-company, cust-email, cust-phone, cust-city, cust-country, cust-save-btn
 */
class CustomersPage {
  constructor(page) {
    this.page = page;

    // Toolbar
    this.addCustomerButton = page.locator('#add-customer-btn');

    // Form fields
    this.customerForm = page.locator('#customer-form');
    this.nameInput = page.locator('#cust-name');
    this.companyInput = page.locator('#cust-company');
    this.emailInput = page.locator('#cust-email');
    this.phoneInput = page.locator('#cust-phone');
    this.cityInput = page.locator('#cust-city');
    this.countryInput = page.locator('#cust-country');
    this.saveButton = page.locator('#cust-save-btn');
    this.cancelButton = page.locator('button:has-text("Cancel")');
    this.formError = page.locator('.text-red-400');

    // Table
    this.customersTable = page.locator('.data-table, table').first();
    this.editButtons = page.locator('button:has-text("Edit")');
    this.deleteButtons = page.locator('button:has-text("Delete")');
    this.noCustomersMsg = page.locator('text=No customers yet');
  }

  /**
   * Navigate to customers page
   */
  async goto() {
    await this.page.goto('/customers');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Open the new customer form
   */
  async openAddForm() {
    await this.addCustomerButton.click();
    await this.customerForm.waitFor({ timeout: 5000 });
  }

  /**
   * Fill and submit the customer form
   * @param {{ name: string, company?: string, email?: string, phone?: string, city?: string, country?: string }} data
   */
  async fillAndSubmitForm({ name, company, email, phone, city, country } = {}) {
    await this.nameInput.fill(name || 'Test Customer');
    if (company) await this.companyInput.fill(company);
    if (email) await this.emailInput.fill(email);
    if (phone) await this.phoneInput.fill(phone);
    if (city) await this.cityInput.fill(city);
    if (country) await this.countryInput.fill(country);

    await this.saveButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click Edit on the first customer row
   */
  async editFirstCustomer() {
    await this.editButtons.first().click();
    await this.customerForm.waitFor({ timeout: 5000 });
  }

  /**
   * Click Delete on the first customer (handles confirm dialog)
   */
  async deleteFirstCustomer() {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.deleteButtons.first().click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get number of rows in the customers table
   * @returns {Promise<number>}
   */
  async getCustomerCount() {
    try {
      await this.customersTable.waitFor({ timeout: 5000 });
      return await this.customersTable.locator('tbody tr').count();
    } catch {
      return 0;
    }
  }
}

module.exports = { CustomersPage };
