// tests/login.spec.ts
// Test Suite: Login and Logout workflows

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { CREDENTIALS, MESSAGES } from '../test-data/test-data';
import { logger } from '../utils/logger';

test.describe('Login & Logout Workflows', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    await loginPage.goto();
  });

  // ─── POSITIVE SCENARIOS ───────────────────────────────────────

  test('TC_LOGIN_01 - Valid login with correct credentials', async ({ page }) => {
    logger.testStart('TC_LOGIN_01 - Valid Login');

    logger.step(1, 'Navigate to login page');
    await loginPage.assertLoginPageVisible();

    logger.step(2, 'Enter valid credentials and login');
    await loginPage.loginAndWaitForDashboard(
      CREDENTIALS.valid.username,
      CREDENTIALS.valid.password
    );

    logger.step(3, 'Verify dashboard is loaded');
    await dashboardPage.assertDashboardLoaded();
    await dashboardPage.assertUserLoggedIn();

    logger.testEnd('TC_LOGIN_01', 'PASSED');
  });

  test('TC_LOGIN_02 - Successful logout after login', async ({ page }) => {
    logger.testStart('TC_LOGIN_02 - Logout');

    logger.step(1, 'Login with valid credentials');
    await loginPage.loginAndWaitForDashboard(
      CREDENTIALS.valid.username,
      CREDENTIALS.valid.password
    );

    logger.step(2, 'Perform logout');
    await dashboardPage.logout();

    logger.step(3, 'Verify user is redirected to login page');
    await loginPage.assertLoggedOut();

    logger.testEnd('TC_LOGIN_02', 'PASSED');
  });

  test('TC_LOGIN_03 - Login page URL is correct', async ({ page }) => {
    logger.testStart('TC_LOGIN_03 - Login Page URL');
    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('/auth/login');
    logger.pass(`Login URL verified: ${url}`);
    logger.testEnd('TC_LOGIN_03', 'PASSED');
  });

  // ─── NEGATIVE SCENARIOS ───────────────────────────────────────

  test('TC_LOGIN_04 - Invalid login with wrong credentials', async ({ page }) => {
    logger.testStart('TC_LOGIN_04 - Invalid Credentials');

    logger.step(1, 'Enter invalid credentials');
    await loginPage.login(
      CREDENTIALS.invalid.username,
      CREDENTIALS.invalid.password
    );

    logger.step(2, 'Verify error message is displayed');
    await loginPage.assertErrorMessage(MESSAGES.loginError);

    logger.step(3, 'Verify still on login page');
    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('/auth/login');

    logger.testEnd('TC_LOGIN_04', 'PASSED');
  });

  test('TC_LOGIN_05 - Login with empty username and password', async ({ page }) => {
    logger.testStart('TC_LOGIN_05 - Empty Credentials');

    logger.step(1, 'Click Login without entering credentials');
    await loginPage.clickLogin();

    logger.step(2, 'Verify required field validation errors');
    await loginPage.assertFieldErrors();

    logger.testEnd('TC_LOGIN_05', 'PASSED');
  });

  test('TC_LOGIN_06 - Login with empty username only', async ({ page }) => {
    logger.testStart('TC_LOGIN_06 - Empty Username');

    logger.step(1, 'Enter only password, leave username empty');
    await loginPage.login(
      CREDENTIALS.emptyUsername.username,
      CREDENTIALS.emptyUsername.password
    );

    logger.step(2, 'Verify username required error');
    await loginPage.assertFieldErrors();

    logger.testEnd('TC_LOGIN_06', 'PASSED');
  });

  test('TC_LOGIN_07 - Login with empty password only', async ({ page }) => {
    logger.testStart('TC_LOGIN_07 - Empty Password');

    logger.step(1, 'Enter only username, leave password empty');
    await loginPage.login(
      CREDENTIALS.emptyPassword.username,
      CREDENTIALS.emptyPassword.password
    );

    logger.step(2, 'Verify password required error');
    await loginPage.assertFieldErrors();

    logger.testEnd('TC_LOGIN_07', 'PASSED');
  });

  test('TC_LOGIN_08 - Login with correct username but wrong password', async ({ page }) => {
    logger.testStart('TC_LOGIN_08 - Wrong Password');

    logger.step(1, 'Enter correct username with wrong password');
    await loginPage.login('Admin', 'wrongpassword123');

    logger.step(2, 'Verify invalid credentials error');
    await loginPage.assertErrorMessage(MESSAGES.loginError);

    logger.testEnd('TC_LOGIN_08', 'PASSED');
  });
});
