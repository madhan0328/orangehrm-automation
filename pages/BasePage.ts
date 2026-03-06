// pages/BasePage.ts
// Base Page Object Model - all pages extend this

import { Page, Locator, expect } from '@playwright/test';
import { logger } from '../utils/logger';

export class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ─── Navigation ───────────────────────────────────────────────
  async navigateTo(url: string): Promise<void> {
    logger.info(`Navigating to: ${url}`);
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle');
  }

  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  // ─── Interactions ─────────────────────────────────────────────
  async clickElement(locator: Locator, description = 'element'): Promise<void> {
    logger.debug(`Clicking: ${description}`);
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
  }

  async fillInput(locator: Locator, value: string, description = 'field'): Promise<void> {
    logger.debug(`Filling ${description} with: ${value}`);
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.clear();
    await locator.fill(value);
  }

  async selectDropdownOption(locator: Locator, optionText: string): Promise<void> {
    logger.debug(`Selecting option: ${optionText}`);
    await locator.waitFor({ state: 'visible' });
    await locator.click();
    // Wait for dropdown options to appear
    await this.page.waitForTimeout(500);
    const option = this.page.getByRole('option', { name: optionText });
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.click();
  }

  // ─── Waits & Assertions ───────────────────────────────────────
  async waitForToast(expectedText?: string, timeout = 10000): Promise<string> {
    const toast = this.page.locator('.oxd-toast, .oxd-alert-content-text, [class*="toast"]');
    await toast.first().waitFor({ state: 'visible', timeout });
    const text = await toast.first().textContent() || '';
    logger.info(`Toast message: ${text.trim()}`);
    if (expectedText) {
      expect(text).toContain(expectedText);
    }
    return text.trim();
  }

  async waitForUrl(urlPattern: string | RegExp, timeout = 15000): Promise<void> {
    logger.debug(`Waiting for URL: ${urlPattern}`);
    await this.page.waitForURL(urlPattern, { timeout });
  }

  async isVisible(locator: Locator): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  // ─── Utility ──────────────────────────────────────────────────
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `test-results/screenshots/${name}-${Date.now()}.png`,
      fullPage: true,
    });
    logger.info(`Screenshot saved: ${name}`);
  }

  async clearAndFill(locator: Locator, value: string): Promise<void> {
    await locator.clear();
    await locator.fill(value);
    await locator.press('Tab');
  }
}
