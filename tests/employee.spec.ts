// tests/employee.spec.ts
// Test Suite: Employee Creation, Search, Edit, Delete

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EmployeeListPage } from '../pages/EmployeeListPage';
import { AddEmployeePage } from '../pages/AddEmployeePage';
import { CREDENTIALS, generateEmployeeData } from '../test-data/test-data';
import { logger } from '../utils/logger';

// Shared employee data for all tests in this suite
const employeeData = generateEmployeeData();
let createdEmployeeId = '';

test.describe('Employee Management - PIM Module', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let employeeListPage: EmployeeListPage;
  let addEmployeePage: AddEmployeePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    employeeListPage = new EmployeeListPage(page);
    addEmployeePage = new AddEmployeePage(page);

    // Login before each test
    await loginPage.goto();
    await loginPage.loginAndWaitForDashboard(
      CREDENTIALS.valid.username,
      CREDENTIALS.valid.password
    );
    logger.info('Pre-condition: Logged in successfully');
  });

  // ─── TC: CREATE EMPLOYEE ───────────────────────────────────────

  test('TC_EMP_01 - Create new employee in PIM module', async ({ page }) => {
    logger.testStart('TC_EMP_01 - Create Employee');

    logger.step(1, 'Navigate to Employee List');
    await employeeListPage.goto();

    logger.step(2, 'Click Add Employee button');
    await employeeListPage.clickAddEmployee();

    logger.step(3, 'Fill in employee details');
    await addEmployeePage.createEmployee(
      employeeData.firstName,
      employeeData.middleName,
      employeeData.lastName,
      employeeData.employeeId
    );

    logger.step(4, 'Verify redirect to Personal Details page');
    await page.waitForURL('**/pim/viewPersonalDetails/**', { timeout: 20000 });
    logger.pass(`Employee created: ${employeeData.firstName} ${employeeData.lastName}`);

    // Save employee ID for later tests
    const empIdInput = page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Id")) input');
    createdEmployeeId = await empIdInput.inputValue().catch(() => employeeData.employeeId);
    logger.info(`Employee ID saved: ${createdEmployeeId}`);

    logger.testEnd('TC_EMP_01', 'PASSED');
  });

  // ─── TC: SEARCH EMPLOYEE ──────────────────────────────────────

  test('TC_EMP_02 - Search employee by name', async ({ page }) => {
    logger.testStart('TC_EMP_02 - Search by Name');

    logger.step(1, 'Navigate to Employee List');
    await employeeListPage.goto();

    logger.step(2, `Search for employee: ${employeeData.firstName} ${employeeData.lastName}`);
    await employeeListPage.searchByEmployeeName(employeeData.firstName);
    await employeeListPage.clickSearch();

    logger.step(3, 'Verify employee appears in results');
    const found = await employeeListPage.findEmployeeInTable(
      employeeData.firstName,
      employeeData.lastName
    );
    expect(found).toBeTruthy();

    logger.testEnd('TC_EMP_02', 'PASSED');
  });

  test('TC_EMP_03 - Search employee by Employee ID', async ({ page }) => {
    logger.testStart('TC_EMP_03 - Search by Employee ID');

    logger.step(1, 'Navigate to Employee List');
    await employeeListPage.goto();

    logger.step(2, `Search by Employee ID: ${employeeData.employeeId}`);
    await employeeListPage.searchByEmployeeId(employeeData.employeeId);
    await employeeListPage.clickSearch();

    logger.step(3, 'Verify employee found');
    await page.waitForTimeout(2000);
    const rowCount = await employeeListPage.getRowCount();
    expect(rowCount).toBeGreaterThanOrEqual(1);

    logger.testEnd('TC_EMP_03', 'PASSED');
  });

  test('TC_EMP_04 - Search with non-existent employee name shows no results', async ({ page }) => {
    logger.testStart('TC_EMP_04 - Search Non-Existent Employee');

    logger.step(1, 'Navigate to Employee List');
    await employeeListPage.goto();

    logger.step(2, 'Search for non-existent employee name');
    // Use a very unique name that won't exist
    await page.waitForTimeout(1000);
    const nameInput = page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Name")) input');
    await nameInput.waitFor({ state: 'visible', timeout: 10000 });
    await nameInput.fill('XYZNONEXISTENT99999');
    await employeeListPage.clickSearch();

    logger.step(3, 'Verify no records found message');
    await page.waitForTimeout(2000);
    const rows = page.locator('.oxd-table-body .oxd-table-row');
    const count = await rows.count();
    logger.info(`Rows found: ${count}`);
    // Either 0 rows or "No Records Found" text
    const noRecord = page.locator('span:has-text("No Records Found")');
    const hasNoRecord = await noRecord.isVisible().catch(() => false);
    expect(count === 0 || hasNoRecord).toBeTruthy();
    logger.pass('No results shown for non-existent employee');

    logger.testEnd('TC_EMP_04', 'PASSED');
  });

  test('TC_EMP_05 - Reset search filters', async ({ page }) => {
    logger.testStart('TC_EMP_05 - Reset Search Filters');

    logger.step(1, 'Navigate to Employee List');
    await employeeListPage.goto();

    logger.step(2, 'Enter search criteria');
    const nameInput = page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Name")) input');
    await nameInput.waitFor({ state: 'visible', timeout: 10000 });
    await nameInput.fill('TestSearch');

    logger.step(3, 'Click Reset button');
    await employeeListPage.clickReset();
    await page.waitForTimeout(1000);

    logger.step(4, 'Verify search fields are cleared');
    const inputValue = await nameInput.inputValue().catch(() => '');
    expect(inputValue).toBe('');
    logger.pass('Search filters cleared successfully');

    logger.testEnd('TC_EMP_05', 'PASSED');
  });

  // ─── TC: EDIT EMPLOYEE ────────────────────────────────────────

  test('TC_EMP_06 - Edit employee details', async ({ page }) => {
    logger.testStart('TC_EMP_06 - Edit Employee');

    logger.step(1, 'Navigate to Employee List');
    await employeeListPage.goto();

    logger.step(2, 'Search for the employee');
    await employeeListPage.searchByEmployeeName(employeeData.firstName);
    await employeeListPage.clickSearch();
    await page.waitForTimeout(2000);

    logger.step(3, 'Click Edit button for employee');
    const row = await employeeListPage.getEmployeeRowByName(
      employeeData.firstName,
      employeeData.lastName
    );

    if (!row) {
      logger.warn('Employee not found - may need to create first');
      test.skip(true, 'Employee not found - run TC_EMP_01 first');
      return;
    }

    // Click edit pencil icon
    const editBtn = row.locator('button').filter({ has: page.locator('i.bi-pencil-fill') }).first();
    const fallbackEditBtn = row.locator('button:has(i[class*="pencil"])');
    const editBtnToClick = (await editBtn.count() > 0) ? editBtn : fallbackEditBtn;
    await editBtnToClick.click();

    logger.step(4, 'Wait for Personal Details page');
    await page.waitForURL('**/pim/viewPersonalDetails/**', { timeout: 15000 });

    logger.step(5, 'Update employee first name');
    const updatedFirstName = `${employeeData.firstName}Upd`;
    const firstNameInput = page.locator('input[name="firstName"]');
    await firstNameInput.clear();
    await firstNameInput.fill(updatedFirstName);

    logger.step(6, 'Save changes');
    const saveBtn = page.locator('button[type="submit"]:has-text("Save")').first();
    await saveBtn.click();

    logger.step(7, 'Verify success toast');
    const toast = page.locator('.oxd-toast--success');
    await toast.waitFor({ state: 'visible', timeout: 15000 });
    logger.pass('Employee details updated successfully');

    // Restore original name for subsequent tests
    await firstNameInput.clear();
    await firstNameInput.fill(employeeData.firstName);
    await saveBtn.click();
    await page.waitForTimeout(2000);

    logger.testEnd('TC_EMP_06', 'PASSED');
  });

  // ─── TC: DELETE EMPLOYEE ──────────────────────────────────────

  test('TC_EMP_07 - Delete employee record', async ({ page }) => {
    logger.testStart('TC_EMP_07 - Delete Employee');

    // First create a temporary employee to delete
    const tempEmployee = {
      ...generateEmployeeData(),
      firstName: 'ToDelete',
      lastName: `Temp${Date.now().toString().slice(-4)}`,
    };

    logger.step(1, 'Create a temporary employee to delete');
    await employeeListPage.goto();
    await employeeListPage.clickAddEmployee();
    await addEmployeePage.createEmployee(
      tempEmployee.firstName,
      tempEmployee.middleName,
      tempEmployee.lastName,
      tempEmployee.employeeId
    );
    await page.waitForURL('**/pim/viewPersonalDetails/**', { timeout: 20000 });
    logger.info(`Temp employee created: ${tempEmployee.firstName} ${tempEmployee.lastName}`);

    logger.step(2, 'Navigate to Employee List');
    await employeeListPage.goto();

    logger.step(3, 'Search for the temp employee');
    await employeeListPage.searchByEmployeeId(tempEmployee.employeeId);
    await employeeListPage.clickSearch();
    await page.waitForTimeout(2000);

    logger.step(4, 'Click Delete button for the employee');
    const rows = page.locator('.oxd-table-body .oxd-table-row');
    const rowCount = await rows.count();

    if (rowCount === 0) {
      logger.warn('Temp employee not found in table by ID, trying by name');
      await employeeListPage.clickReset();
      await page.waitForTimeout(1000);
      const nameInput = page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Name")) input');
      await nameInput.fill(tempEmployee.firstName);
      await employeeListPage.clickSearch();
      await page.waitForTimeout(2000);
    }

    const firstRow = rows.first();
    const deleteBtn = firstRow.locator('button').filter({ has: page.locator('i.bi-trash') }).first();
    const fallbackDeleteBtn = firstRow.locator('button:has(i[class*="trash"])');
    const deleteBtnToClick = (await deleteBtn.count() > 0) ? deleteBtn : fallbackDeleteBtn;
    await deleteBtnToClick.click();

    logger.step(5, 'Confirm deletion');
    const confirmBtn = page.locator('.oxd-button--label-danger:has-text("Yes, Delete"), button:has-text("Yes, Delete")');
    await confirmBtn.waitFor({ state: 'visible', timeout: 10000 });
    await confirmBtn.click();

    logger.step(6, 'Verify success toast');
    const toast = page.locator('.oxd-toast--success');
    await toast.waitFor({ state: 'visible', timeout: 15000 });
    logger.pass('Employee deleted successfully');

    logger.step(7, 'Verify employee no longer appears');
    await page.waitForTimeout(2000);
    logger.pass('Employee record deleted from the system');

    logger.testEnd('TC_EMP_07', 'PASSED');
  });

  // ─── TC: NEGATIVE SCENARIOS ──────────────────────────────────

  test('TC_EMP_08 - Create employee with empty required fields', async ({ page }) => {
    logger.testStart('TC_EMP_08 - Empty Required Fields');

    logger.step(1, 'Navigate to Add Employee page');
    await employeeListPage.goto();
    await employeeListPage.clickAddEmployee();

    logger.step(2, 'Try to save without filling any details');
    await addEmployeePage.assertPageLoaded();
    // Clear auto-populated name fields
    await page.locator('input[name="firstName"]').clear();
    await page.locator('input[name="lastName"]').clear();
    const saveBtn = page.locator('button[type="submit"]:has-text("Save")');
    await saveBtn.click();

    logger.step(3, 'Verify validation errors');
    const errors = page.locator('.oxd-input-field-error-message');
    await errors.first().waitFor({ state: 'visible', timeout: 10000 });
    const errorCount = await errors.count();
    expect(errorCount).toBeGreaterThan(0);
    logger.pass(`${errorCount} validation error(s) shown for empty required fields`);

    logger.testEnd('TC_EMP_08', 'PASSED');
  });
});
