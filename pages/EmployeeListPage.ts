// pages/EmployeeListPage.ts
// Page Object Model for PIM > Employee List

import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

export class EmployeeListPage extends BasePage {
  // ─── Locators ─────────────────────────────────────────────────
  private readonly addEmployeeBtn = () => this.page.locator('button:has-text("Add Employee"), a:has-text("Add Employee")');
  private readonly searchEmployeeNameInput = () => this.page.locator('.oxd-input').nth(1);
  private readonly employeeIdInput = () => this.page.locator('.oxd-input').nth(2);
  private readonly searchBtn = () => this.page.locator('button[type="submit"]:has-text("Search")');
  private readonly resetBtn = () => this.page.locator('button[type="reset"]:has-text("Reset"), button:has-text("Reset")');
  private readonly employeeTableRows = () => this.page.locator('.oxd-table-body .oxd-table-row');
  private readonly tableNoRecords = () => this.page.locator('.oxd-table-card:has-text("No Records Found"), span:has-text("No Records Found")');
  private readonly deleteConfirmBtn = () => this.page.locator('.oxd-button--label-danger:has-text("Yes, Delete"), button:has-text("Yes, Delete")');
  private readonly jobTitleDropdown = () => this.page.locator('.oxd-select-text').nth(1);
  private readonly pimMenuItem = () => this.page.locator('.oxd-main-menu-item:has-text("PIM"), a[href*="pim"]');
  private readonly employeeListLink = () => this.page.locator('a:has-text("Employee List"), .oxd-topbar-body-nav-tab:has-text("Employee List")');

  constructor(page: Page) {
    super(page);
  }

  // ─── Navigation ───────────────────────────────────────────────
  async goto(): Promise<void> {
    await this.navigateTo('/web/index.php/pim/viewEmployeeList');
    await this.page.waitForSelector('.oxd-table, button:has-text("Add Employee")', { timeout: 20000 });
    logger.info('Employee List page loaded');
  }

  async clickAddEmployee(): Promise<void> {
    logger.info('Clicking Add Employee button');
    await this.clickElement(this.addEmployeeBtn(), 'Add Employee button');
    await this.page.waitForURL('**/pim/addEmployee', { timeout: 15000 });
    logger.info('Navigated to Add Employee page');
  }

  // ─── Search & Filter ──────────────────────────────────────────
  async searchByEmployeeName(name: string): Promise<void> {
    logger.info(`Searching by employee name: ${name}`);
    const nameInput = this.page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Name")) input');
    await nameInput.waitFor({ state: 'visible', timeout: 10000 });
    await nameInput.click();
    await nameInput.fill(name);
    // Wait for autocomplete suggestion
    await this.page.waitForTimeout(1500);
    const suggestion = this.page.locator('.oxd-autocomplete-option, [role="option"]').first();
    const hasSuggestion = await suggestion.isVisible().catch(() => false);
    if (hasSuggestion) {
      await suggestion.click();
    }
  }

  async searchByEmployeeId(empId: string): Promise<void> {
    logger.info(`Searching by Employee ID: ${empId}`);
    const idInput = this.page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Id")) input');
    await idInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.fillInput(idInput, empId, 'Employee ID');
  }

  async searchByJobTitle(jobTitle: string): Promise<void> {
    logger.info(`Filtering by Job Title: ${jobTitle}`);
    const dropdown = this.page.locator('.oxd-input-group:has(.oxd-label:has-text("Job Title")) .oxd-select-text');
    await this.selectDropdownOption(dropdown, jobTitle);
  }

  async clickSearch(): Promise<void> {
    logger.info('Clicking Search button');
    await this.clickElement(this.searchBtn(), 'Search button');
    await this.page.waitForTimeout(2000);
    await this.waitForPageLoad();
  }

  async clickReset(): Promise<void> {
    logger.info('Resetting search filters');
    await this.clickElement(this.resetBtn(), 'Reset button');
    await this.page.waitForTimeout(1000);
  }

  // ─── Table Operations ─────────────────────────────────────────
  async getRowCount(): Promise<number> {
    await this.page.waitForTimeout(1500);
    const rows = this.employeeTableRows();
    const count = await rows.count();
    logger.info(`Found ${count} employee rows`);
    return count;
  }

  async findEmployeeInTable(firstName: string, lastName: string): Promise<boolean> {
    const fullName = `${firstName} ${lastName}`;
    logger.info(`Looking for employee: ${fullName}`);
    await this.page.waitForTimeout(1500);
    const rows = this.employeeTableRows();
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      const rowText = await rows.nth(i).textContent();
      if (rowText && rowText.includes(firstName) && rowText.includes(lastName)) {
        logger.pass(`Found employee: ${fullName}`);
        return true;
      }
    }
    logger.warn(`Employee not found: ${fullName}`);
    return false;
  }

  async getEmployeeRowByName(firstName: string, lastName: string) {
    await this.page.waitForTimeout(1500);
    const rows = this.employeeTableRows();
    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      const rowText = await rows.nth(i).textContent();
      if (rowText && rowText.includes(firstName) && rowText.includes(lastName)) {
        return rows.nth(i);
      }
    }
    return null;
  }

  async clickEditForEmployee(firstName: string, lastName: string): Promise<void> {
    logger.info(`Clicking edit for employee: ${firstName} ${lastName}`);
    const row = await this.getEmployeeRowByName(firstName, lastName);
    if (!row) throw new Error(`Employee ${firstName} ${lastName} not found in table`);
    const editBtn = row.locator('button:has(.bi-pencil-fill), [title="Edit"], button i.bi-pencil-fill');
    await editBtn.click();
    await this.page.waitForURL('**/pim/viewPersonalDetails/**', { timeout: 15000 });
    logger.info('Navigated to Edit Employee page');
  }

  async clickDeleteForEmployee(firstName: string, lastName: string): Promise<void> {
    logger.info(`Clicking delete for employee: ${firstName} ${lastName}`);
    const row = await this.getEmployeeRowByName(firstName, lastName);
    if (!row) throw new Error(`Employee ${firstName} ${lastName} not found in table`);
    const deleteBtn = row.locator('button:has(.bi-trash), [title="Delete"], button i.bi-trash');
    await deleteBtn.click();
  }

  async confirmDelete(): Promise<void> {
    logger.info('Confirming delete action');
    const confirmBtn = this.deleteConfirmBtn();
    await confirmBtn.waitFor({ state: 'visible', timeout: 10000 });
    await confirmBtn.click();
    await this.page.waitForTimeout(2000);
    logger.pass('Delete confirmed');
  }

  async assertNoRecordsFound(): Promise<void> {
    await this.page.waitForTimeout(1500);
    const noRecords = this.page.locator('span:has-text("No Records Found"), .oxd-table-body:empty');
    await expect(noRecords.first()).toBeVisible({ timeout: 10000 });
    logger.pass('No records found as expected');
  }

  async assertEmployeeExists(firstName: string, lastName: string): Promise<void> {
    const found = await this.findEmployeeInTable(firstName, lastName);
    expect(found).toBeTruthy();
    logger.pass(`Employee ${firstName} ${lastName} found in list`);
  }

  async assertEmployeeNotExists(firstName: string, lastName: string): Promise<void> {
    await this.page.waitForTimeout(1500);
    const rows = this.employeeTableRows();
    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      const rowText = await rows.nth(i).textContent();
      if (rowText && rowText.includes(firstName) && rowText.includes(lastName)) {
        throw new Error(`Employee ${firstName} ${lastName} still exists in list`);
      }
    }
    logger.pass(`Employee ${firstName} ${lastName} successfully removed`);
  }
}
