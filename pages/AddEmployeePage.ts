// pages/AddEmployeePage.ts
// Page Object Model for Add Employee form

import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

export class AddEmployeePage extends BasePage {
  // ─── Locators ─────────────────────────────────────────────────
  private readonly firstNameInput = () => this.page.locator('input[name="firstName"]');
  private readonly middleNameInput = () => this.page.locator('input[name="middleName"]');
  private readonly lastNameInput = () => this.page.locator('input[name="lastName"]');
  private readonly employeeIdInput = () => this.page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Id")) input');
  private readonly createLoginToggle = () => this.page.locator('.oxd-switch-input');
  private readonly usernameInput = () => this.page.locator('input[autocomplete="off"]:visible');
  private readonly passwordInput = () => this.page.locator('input[type="password"]:visible').first();
  private readonly confirmPasswordInput = () => this.page.locator('input[type="password"]:visible').nth(1);
  private readonly saveButton = () => this.page.locator('button[type="submit"]:has-text("Save")');
  private readonly profilePicture = () => this.page.locator('.orangehrm-employee-image');
  private readonly pageHeader = () => this.page.locator('h6:has-text("Add Employee")');

  constructor(page: Page) {
    super(page);
  }

  // ─── Actions ──────────────────────────────────────────────────
  async assertPageLoaded(): Promise<void> {
    await this.page.waitForSelector('input[name="firstName"]', { timeout: 20000 });
    logger.pass('Add Employee page loaded');
  }

  async fillEmployeeBasicInfo(
    firstName: string,
    middleName: string,
    lastName: string
  ): Promise<void> {
    logger.info(`Filling basic info: ${firstName} ${middleName} ${lastName}`);
    await this.fillInput(this.firstNameInput(), firstName, 'First Name');
    await this.fillInput(this.middleNameInput(), middleName, 'Middle Name');
    await this.fillInput(this.lastNameInput(), lastName, 'Last Name');
  }

  async setEmployeeId(empId: string): Promise<void> {
    logger.info(`Setting Employee ID: ${empId}`);
    const idInput = this.employeeIdInput();
    await idInput.waitFor({ state: 'visible', timeout: 10000 });
    await idInput.clear();
    await idInput.fill(empId);
  }

  async enableCreateLogin(): Promise<void> {
    logger.info('Enabling Create Login Details');
    const toggle = this.createLoginToggle();
    await toggle.waitFor({ state: 'visible', timeout: 10000 });
    const isChecked = await toggle.isChecked().catch(() => false);
    if (!isChecked) {
      await toggle.click();
      await this.page.waitForTimeout(500);
    }
  }

  async fillLoginDetails(username: string, password: string): Promise<void> {
    logger.info(`Setting login username: ${username}`);
    // Wait for login fields to appear after toggle
    await this.page.waitForTimeout(1000);
    const usernameField = this.page.locator('.user-password-row input[autocomplete="off"], .orangehrm-employee-form input[autocomplete="off"]').first();
    await usernameField.waitFor({ state: 'visible', timeout: 10000 });
    await usernameField.fill(username);

    const passwordFields = this.page.locator('input[type="password"]');
    await passwordFields.first().fill(password);
    await passwordFields.nth(1).fill(password);
  }

  async saveEmployee(): Promise<void> {
    logger.info('Saving employee record');
    await this.clickElement(this.saveButton(), 'Save button');
    // Wait for redirect to personal details page
    await this.page.waitForURL('**/pim/viewPersonalDetails/**', { timeout: 30000 });
    logger.pass('Employee saved - redirected to Personal Details');
  }

  async createEmployee(
    firstName: string,
    middleName: string,
    lastName: string,
    employeeId: string,
    createLogin = false,
    username = '',
    password = ''
  ): Promise<void> {
    await this.assertPageLoaded();
    await this.fillEmployeeBasicInfo(firstName, middleName, lastName);
    await this.setEmployeeId(employeeId);

    if (createLogin && username && password) {
      await this.enableCreateLogin();
      await this.fillLoginDetails(username, password);
    }

    await this.saveEmployee();
  }

  // ─── Assertions ───────────────────────────────────────────────
  async assertEmployeeIdGenerated(): Promise<string> {
    const idInput = this.employeeIdInput();
    const value = await idInput.inputValue();
    logger.info(`Auto-generated Employee ID: ${value}`);
    expect(value).toBeTruthy();
    return value;
  }
}
