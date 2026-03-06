// pages/DashboardPage.ts
// Page Object Model for Dashboard

import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

export class DashboardPage extends BasePage {
  // ─── Locators ─────────────────────────────────────────────────
  private readonly userDropdown = () => this.page.locator('.oxd-userdropdown-tab');
  private readonly logoutMenuItem = () => this.page.locator('a:has-text("Logout"), .oxd-userdropdown-link:has-text("Logout")');
  private readonly dashboardTitle = () => this.page.locator('h6:has-text("Dashboard")');
  private readonly pimMenuItem = () => this.page.locator('a[href*="pim"], .oxd-main-menu-item:has-text("PIM")');
  private readonly sidebarMenuItems = () => this.page.locator('.oxd-main-menu-item');
  private readonly userDropdownName = () => this.page.locator('.oxd-userdropdown-name');

  constructor(page: Page) {
    super(page);
  }

  // ─── Actions ──────────────────────────────────────────────────
  async logout(): Promise<void> {
    logger.info('Performing logout');
    await this.clickElement(this.userDropdown(), 'User dropdown');
    await this.page.waitForTimeout(500);
    await this.clickElement(this.logoutMenuItem(), 'Logout menu item');
    await this.page.waitForURL('**/auth/login', { timeout: 15000 });
    logger.pass('Logout successful');
  }

  async navigateToPIM(): Promise<void> {
    logger.info('Navigating to PIM module');
    await this.clickElement(this.pimMenuItem(), 'PIM menu item');
    await this.page.waitForURL('**/pim/**', { timeout: 15000 });
    logger.pass('Navigated to PIM module');
  }

  // ─── Assertions ───────────────────────────────────────────────
  async assertDashboardLoaded(): Promise<void> {
    await this.page.waitForURL('**/dashboard**', { timeout: 20000 });
    await expect(this.dashboardTitle()).toBeVisible({ timeout: 15000 });
    logger.pass('Dashboard loaded successfully');
  }

  async assertUserLoggedIn(expectedUsername?: string): Promise<void> {
    await expect(this.userDropdown()).toBeVisible({ timeout: 10000 });
    if (expectedUsername) {
      const name = await this.userDropdownName().textContent();
      logger.info(`Logged in as: ${name}`);
    }
    logger.pass('User is logged in');
  }
}
