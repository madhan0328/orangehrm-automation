// pages/LoginPage.ts
// Page Object Model for Login Page

import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

export class LoginPage extends BasePage {
  // ─── Locators ─────────────────────────────────────────────────
  private readonly usernameInput = () => this.page.locator('input[name="username"]');
  private readonly passwordInput = () => this.page.locator('input[name="password"]');
  private readonly loginButton = () => this.page.locator('button[type="submit"]');
  private readonly errorMessage = () => this.page.locator('.oxd-alert-content-text, .oxd-input-field-error-message');
  private readonly logoImage = () => this.page.locator('.orangehrm-login-logo img');
  private readonly usernameError = () => this.page.locator('input[name="username"] ~ span.oxd-input-field-error-message, .oxd-form-row:first-of-type .oxd-input-field-error-message');
  private readonly passwordError = () => this.page.locator('input[name="password"] ~ span.oxd-input-field-error-message, .oxd-form-row:last-of-type .oxd-input-field-error-message');
  private readonly forgotPasswordLink = () => this.page.locator('.orangehrm-login-forgot >> text=Forgot');
  private readonly loginTitle = () => this.page.locator('.orangehrm-login-title');

  constructor(page: Page) {
    super(page);
  }

  // ─── Actions ──────────────────────────────────────────────────
  async goto(): Promise<void> {
    await this.navigateTo('/web/index.php/auth/login');
    await this.page.waitForSelector('input[name="username"]', { timeout: 15000 });
    logger.info('Login page loaded');
  }

  async enterUsername(username: string): Promise<void> {
    await this.fillInput(this.usernameInput(), username, 'username');
  }

  async enterPassword(password: string): Promise<void> {
    await this.fillInput(this.passwordInput(), password, 'password');
  }

  async clickLogin(): Promise<void> {
    await this.clickElement(this.loginButton(), 'Login button');
  }

  async login(username: string, password: string): Promise<void> {
    logger.info(`Logging in as: ${username}`);
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  async loginAndWaitForDashboard(username: string, password: string): Promise<void> {
    await this.login(username, password);
    await this.page.waitForURL('**/dashboard**', { timeout: 20000 });
    logger.pass('Login successful - Dashboard loaded');
  }

  // ─── Assertions ───────────────────────────────────────────────
  async assertLoginPageVisible(): Promise<void> {
    await expect(this.loginButton()).toBeVisible();
    logger.pass('Login page is visible');
  }

  async assertErrorMessage(expectedMessage: string): Promise<void> {
    const error = this.errorMessage();
    await expect(error.first()).toBeVisible({ timeout: 10000 });
    const text = await error.first().textContent();
    logger.info(`Error message: ${text}`);
    expect(text).toContain(expectedMessage);
    logger.pass(`Error message verified: ${expectedMessage}`);
  }

  async assertFieldErrors(): Promise<void> {
    // Check that required field errors appear
    const errors = this.page.locator('.oxd-input-field-error-message');
    const count = await errors.count();
    expect(count).toBeGreaterThan(0);
    logger.pass('Field validation errors are shown');
  }

  async assertLoggedOut(): Promise<void> {
    await expect(this.loginButton()).toBeVisible({ timeout: 15000 });
    logger.pass('User is logged out - Login page visible');
  }
}
