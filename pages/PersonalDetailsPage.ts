// pages/PersonalDetailsPage.ts
// Page Object for Personal Details tab of Employee record

import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

export class PersonalDetailsPage extends BasePage {
  // ─── Locators ─────────────────────────────────────────────────
  private readonly firstNameInput = () => this.page.locator('input[name="firstName"]');
  private readonly middleNameInput = () => this.page.locator('input[name="middleName"]');
  private readonly lastNameInput = () => this.page.locator('input[name="lastName"]');
  private readonly employeeIdDisplay = () => this.page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Id")) input');
  private readonly driverLicenseInput = () => this.page.locator('.oxd-input-group:has(.oxd-label:has-text("Driver")) input');
  private readonly nationalityDropdown = () => this.page.locator('.oxd-select-wrapper:has(.oxd-label:has-text("Nationality")) .oxd-select-text, .oxd-input-group:has(.oxd-label:has-text("Nationality")) .oxd-select-text');
  private readonly maritalStatusDropdown = () => this.page.locator('.oxd-input-group:has(.oxd-label:has-text("Marital")) .oxd-select-text');
  private readonly genderMaleRadio = () => this.page.locator('input[type="radio"][value="1"], input[type="radio"] + i + label:has-text("Male")');
  private readonly genderFemaleRadio = () => this.page.locator('input[type="radio"][value="2"]');
  private readonly dateOfBirthInput = () => this.page.locator('.oxd-input-group:has(.oxd-label:has-text("Date of Birth")) input');
  private readonly savePersonalDetailsBtn = () => this.page.locator('button[type="submit"]:has-text("Save")').first();
  private readonly personalDetailsTab = () => this.page.locator('.orangehrm-tabs-item:has-text("Personal Details"), a:has-text("Personal Details")');
  private readonly successMessage = () => this.page.locator('.oxd-toast--success, .oxd-toast-content--success');

  constructor(page: Page) {
    super(page);
  }

  // ─── Actions ──────────────────────────────────────────────────
  async assertPageLoaded(): Promise<void> {
    await this.page.waitForSelector('input[name="firstName"]', { timeout: 20000 });
    await this.page.waitForURL('**/pim/viewPersonalDetails/**', { timeout: 20000 });
    logger.pass('Personal Details page loaded');
  }

  async getEmployeeFullName(): Promise<{ firstName: string; lastName: string }> {
    const firstName = await this.firstNameInput().inputValue();
    const lastName = await this.lastNameInput().inputValue();
    logger.info(`Employee name from form: ${firstName} ${lastName}`);
    return { firstName, lastName };
  }

  async getEmployeeId(): Promise<string> {
    const empId = await this.employeeIdDisplay().inputValue();
    logger.info(`Employee ID: ${empId}`);
    return empId;
  }

  async updateFirstName(firstName: string): Promise<void> {
    logger.info(`Updating first name to: ${firstName}`);
    const input = this.firstNameInput();
    await input.clear();
    await input.fill(firstName);
  }

  async updateLastName(lastName: string): Promise<void> {
    logger.info(`Updating last name to: ${lastName}`);
    const input = this.lastNameInput();
    await input.clear();
    await input.fill(lastName);
  }

  async fillDriverLicense(licenseNumber: string): Promise<void> {
    logger.info(`Setting driver license: ${licenseNumber}`);
    const input = this.driverLicenseInput();
    await input.waitFor({ state: 'visible', timeout: 10000 });
    await input.clear();
    await input.fill(licenseNumber);
  }

  async selectNationality(nationality: string): Promise<void> {
    logger.info(`Selecting nationality: ${nationality}`);
    const dropdown = this.nationalityDropdown();
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    await dropdown.click();
    const option = this.page.getByRole('option', { name: nationality });
    await option.waitFor({ state: 'visible', timeout: 5000 });
    await option.click();
  }

  async selectMaritalStatus(status: string): Promise<void> {
    logger.info(`Selecting marital status: ${status}`);
    const dropdown = this.maritalStatusDropdown();
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    await dropdown.click();
    const option = this.page.getByRole('option', { name: status });
    await option.waitFor({ state: 'visible', timeout: 5000 });
    await option.click();
  }

  async selectGender(gender: 'Male' | 'Female'): Promise<void> {
    logger.info(`Selecting gender: ${gender}`);
    const radio = gender === 'Male' ? this.genderMaleRadio() : this.genderFemaleRadio();
    await radio.waitFor({ state: 'visible', timeout: 10000 });
    await radio.click();
  }

  async setDateOfBirth(date: string): Promise<void> {
    logger.info(`Setting date of birth: ${date}`);
    const input = this.dateOfBirthInput();
    await input.waitFor({ state: 'visible', timeout: 10000 });
    await input.clear();
    await input.fill(date);
    await input.press('Tab');
  }

  async savePersonalDetails(): Promise<void> {
    logger.info('Saving personal details');
    await this.clickElement(this.savePersonalDetailsBtn(), 'Save button');
    await this.waitForSuccessToast();
  }

  async waitForSuccessToast(): Promise<void> {
    const toast = this.page.locator('.oxd-toast--success');
    await toast.waitFor({ state: 'visible', timeout: 15000 });
    const msg = await toast.textContent();
    logger.pass(`Success toast: ${msg?.trim()}`);
  }

  async fillAndSavePersonalDetails(details: {
    driverLicense?: string;
    nationality?: string;
    maritalStatus?: string;
    gender?: 'Male' | 'Female';
    dateOfBirth?: string;
  }): Promise<void> {
    if (details.driverLicense) await this.fillDriverLicense(details.driverLicense);
    if (details.nationality) await this.selectNationality(details.nationality);
    if (details.maritalStatus) await this.selectMaritalStatus(details.maritalStatus);
    if (details.gender) await this.selectGender(details.gender);
    if (details.dateOfBirth) await this.setDateOfBirth(details.dateOfBirth);
    await this.savePersonalDetails();
  }

  // ─── Assertions ───────────────────────────────────────────────
  async assertEmployeeName(firstName: string, lastName: string): Promise<void> {
    const firstNameVal = await this.firstNameInput().inputValue();
    const lastNameVal = await this.lastNameInput().inputValue();
    expect(firstNameVal).toBe(firstName);
    expect(lastNameVal).toBe(lastName);
    logger.pass(`Employee name verified: ${firstName} ${lastName}`);
  }

  async assertPersonalDetailsSaved(): Promise<void> {
    const toast = this.page.locator('.oxd-toast--success');
    await expect(toast).toBeVisible({ timeout: 15000 });
    logger.pass('Personal details saved successfully');
  }

  async assertFieldValue(fieldLabel: string, expectedValue: string): Promise<void> {
    const field = this.page.locator(`.oxd-input-group:has(.oxd-label:has-text("${fieldLabel}")) input`);
    const value = await field.inputValue();
    expect(value).toContain(expectedValue);
    logger.pass(`Field "${fieldLabel}" has expected value: ${expectedValue}`);
  }
}
