// tests/personal-details.spec.ts
import { test, expect, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { CREDENTIALS, generateEmployeeData } from '../test-data/test-data';
import { logger } from '../utils/logger';

// Shared employee data
const employee = generateEmployeeData();
let employeePageUrl = '';

// ─── Helper: Login ────────────────────────────────────────────
async function doLogin(page: Page) {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.loginAndWaitForDashboard(
    CREDENTIALS.valid.username,
    CREDENTIALS.valid.password
  );
}

// ─── Helper: Wait until input has value ──────────────────────
async function waitForFieldValue(page: Page, fieldName: string): Promise<string> {
  await page.waitForFunction(
    (name) => {
      const el = document.querySelector(`input[name="${name}"]`) as HTMLInputElement;
      return el && el.value.trim().length > 0;
    },
    fieldName,
    { timeout: 20000 }
  );
  return await page.locator(`input[name="${fieldName}"]`).inputValue();
}

// ─── SETUP: Create employee once ─────────────────────────────
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  try {
    logger.info('SETUP: Creating employee...');
    await doLogin(page);

    await page.goto(
      'https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee'
    );
    await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });

    // Fill name fields
    await page.locator('input[name="firstName"]').clear();
    await page.locator('input[name="firstName"]').fill(employee.firstName);
    await page.locator('input[name="lastName"]').clear();
    await page.locator('input[name="lastName"]').fill(employee.lastName);

    // Fill Employee ID
    const empIdInput = page.locator('.oxd-input-group')
      .filter({ hasText: 'Employee Id' })
      .locator('input');
    await empIdInput.clear();
    await empIdInput.fill(employee.employeeId);

    // Save
    await page.locator('button[type="submit"]:has-text("Save")').click();
    await page.waitForURL('**/pim/viewPersonalDetails/**', { timeout: 30000 });
    await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });
    await page.waitForTimeout(3000);

    // Save URL for all tests
    employeePageUrl = page.url();
    logger.pass(`SETUP DONE — URL: ${employeePageUrl}`);

  } catch (err) {
    logger.error(`SETUP FAILED: ${err}`);
    throw err;
  } finally {
    await page.close();
  }
});

// ─── TESTS ───────────────────────────────────────────────────
test.describe('Personal Details Management', () => {

  test('TC_PD_01 - Verify employee name on personal details page',
    async ({ page }) => {
      logger.testStart('TC_PD_01');

      await doLogin(page);
      await page.goto(employeePageUrl);
      await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });

      // Wait for Vue.js to populate fields
      const firstName = await waitForFieldValue(page, 'firstName');
      const lastName  = await waitForFieldValue(page, 'lastName');

      logger.info(`Found    → "${firstName}" "${lastName}"`);
      logger.info(`Expected → "${employee.firstName}" "${employee.lastName}"`);

      expect(firstName).toBe(employee.firstName);
      expect(lastName).toBe(employee.lastName);

      logger.testEnd('TC_PD_01', 'PASSED');
    }
  );

  test('TC_PD_02 - Submit personal details with driver license',
    async ({ page }) => {
      logger.testStart('TC_PD_02');

      await doLogin(page);
      await page.goto(employeePageUrl);
      await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });
      await page.waitForTimeout(2000);

      // Fill license
      const licenseInput = page.locator('.oxd-input-group')
        .filter({ hasText: 'License Number' })
        .locator('input');
      await licenseInput.clear();
      await licenseInput.fill(employee.driverLicenseNumber);

      // Save
      await page.locator('button[type="submit"]:has-text("Save")').first().click();
      await page.locator('.oxd-toast--success').waitFor({ timeout: 15000 });
      logger.pass('Saved successfully');

      // Reload and verify
      await page.reload();
      await page.waitForTimeout(3000);
      const saved = await licenseInput.inputValue();
      expect(saved).toBe(employee.driverLicenseNumber);

      logger.testEnd('TC_PD_02', 'PASSED');
    }
  );

  test('TC_PD_03 - Select nationality and marital status',
    async ({ page }) => {
      logger.testStart('TC_PD_03');

      await doLogin(page);
      await page.goto(employeePageUrl);
      await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });
      await page.waitForTimeout(2000);

      // Nationality
      await page.locator('.oxd-input-group')
        .filter({ hasText: 'Nationality' })
        .locator('.oxd-select-text')
        .click();
      await page.waitForTimeout(500);
      await page.getByRole('option', { name: 'American' }).click();

      // Marital Status
      await page.locator('.oxd-input-group')
        .filter({ hasText: 'Marital Status' })
        .locator('.oxd-select-text')
        .click();
      await page.waitForTimeout(500);
      await page.getByRole('option', { name: 'Single' }).click();

      // Save
      await page.locator('button[type="submit"]:has-text("Save")').first().click();
      await page.locator('.oxd-toast--success').waitFor({ timeout: 15000 });
      logger.pass('Nationality and marital status saved');

      logger.testEnd('TC_PD_03', 'PASSED');
    }
  );

  test('TC_PD_04 - Edit employee first name and save',
    async ({ page }) => {
      logger.testStart('TC_PD_04');

      await doLogin(page);
      await page.goto(employeePageUrl);
      await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });

      // Wait for field populated
      await waitForFieldValue(page, 'firstName');

      // Update name
      const updatedName = `${employee.firstName}Edit`;
      const firstNameInput = page.locator('input[name="firstName"]');
      await firstNameInput.clear();
      await firstNameInput.fill(updatedName);

      // Save
      await page.locator('button[type="submit"]:has-text("Save")').first().click();
      await page.locator('.oxd-toast--success').waitFor({ timeout: 15000 });
      logger.pass(`Updated to: ${updatedName}`);

      // Restore original
      await firstNameInput.clear();
      await firstNameInput.fill(employee.firstName);
      await page.locator('button[type="submit"]:has-text("Save")').first().click();
      await page.waitForTimeout(2000);

      logger.testEnd('TC_PD_04', 'PASSED');
    }
  );

  test('TC_PD_05 - Employee ID is present and not empty',
    async ({ page }) => {
      logger.testStart('TC_PD_05');

      await doLogin(page);
      await page.goto(employeePageUrl);
      await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });
      await page.waitForTimeout(2000);

      const empId = await page.locator('.oxd-input-group')
        .filter({ hasText: 'Employee Id' })
        .locator('input')
        .inputValue();

      logger.info(`Employee ID: "${empId}"`);
      expect(empId).toBeTruthy();
      expect(empId.length).toBeGreaterThan(0);

      logger.testEnd('TC_PD_05', 'PASSED');
    }
  );

  test('TC_PD_06 - Data is correctly reflected after saving',
    async ({ page }) => {
      logger.testStart('TC_PD_06');

      await doLogin(page);
      await page.goto(employeePageUrl);
      await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });

      const firstNameBefore = await waitForFieldValue(page, 'firstName');
      const lastNameBefore  = await waitForFieldValue(page, 'lastName');
      logger.info(`Before: ${firstNameBefore} ${lastNameBefore}`);

      // Save
      await page.locator('button[type="submit"]:has-text("Save")').first().click();
      await page.locator('.oxd-toast--success').waitFor({ timeout: 15000 });

      // Reload and check
      await page.reload();
      await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });
      const firstNameAfter = await waitForFieldValue(page, 'firstName');
      const lastNameAfter  = await waitForFieldValue(page, 'lastName');
      logger.info(`After: ${firstNameAfter} ${lastNameAfter}`);

      expect(firstNameAfter).toBe(employee.firstName);
      expect(lastNameAfter).toBe(employee.lastName);

      logger.pass('Data persisted correctly');
      logger.testEnd('TC_PD_06', 'PASSED');
    }
  );

});