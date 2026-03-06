# 🧪 OrangeHRM Playwright Automation Framework

A production-grade UI test automation framework using **Playwright + TypeScript** with **Page Object Model (POM)** for testing OrangeHRM.

---

## 📁 Project Structure

```
orangehrm-automation/
├── pages/                      # Page Object Models (POM)
│   ├── BasePage.ts             # Base class with shared methods
│   ├── LoginPage.ts            # Login page interactions
│   ├── DashboardPage.ts        # Dashboard & navigation
│   ├── EmployeeListPage.ts     # PIM Employee List
│   ├── AddEmployeePage.ts      # Add Employee form
│   └── PersonalDetailsPage.ts  # Employee personal details
│
├── tests/                      # Test Specifications
│   ├── login.spec.ts           # Login/Logout tests (8 tests)
│   ├── employee.spec.ts        # Employee CRUD tests (8 tests)
│   └── personal-details.spec.ts # Personal details tests (6 tests)
│
├── test-data/
│   └── test-data.ts            # Centralized test data
│
├── utils/
│   ├── logger.ts               # Custom logging utility
│   └── custom-reporter.ts      # HTML test report generator
│
├── reports/                    # Generated reports (auto-created)
├── playwright-report/          # Playwright HTML report
├── test-results/               # Screenshots & videos on failure
├── playwright.config.ts        # Playwright configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Project dependencies
```

---

## ⚡ Quick Start (Step by Step)

### Step 1: Install Node.js
Download from https://nodejs.org (version 18 or higher)

Verify:
```bash
node --version   # Should be v18+
npm --version
```

### Step 2: Extract the project
Unzip the downloaded folder and open it in your terminal:
```bash
cd orangehrm-automation
```

### Step 3: Install dependencies
```bash
npm install
```

### Step 4: Install Playwright browsers
```bash
npx playwright install chromium
```
> This downloads the Chromium browser (~150MB). Takes ~2 minutes.

### Step 5: Run all tests
```bash
npm test
```

---

## 🎯 Running Specific Tests

```bash
# Run only login tests
npm run test:login

# Run only employee CRUD tests
npm run test:employee

# Run only personal details tests
npm run test:personal

# Run in headed mode (see browser)
npm run test:headed

# Run with Playwright UI (interactive test explorer)
npm run test:ui

# Open HTML test report after run
npm run test:report
```

---

## 📊 Test Coverage

### ✅ Login & Logout (8 tests)
| Test ID | Scenario | Type |
|---------|----------|------|
| TC_LOGIN_01 | Valid login with correct credentials | Positive |
| TC_LOGIN_02 | Successful logout after login | Positive |
| TC_LOGIN_03 | Login page URL verification | Positive |
| TC_LOGIN_04 | Invalid login with wrong credentials | Negative |
| TC_LOGIN_05 | Login with empty username and password | Negative |
| TC_LOGIN_06 | Login with empty username only | Negative |
| TC_LOGIN_07 | Login with empty password only | Negative |
| TC_LOGIN_08 | Correct username but wrong password | Negative |

### ✅ Employee Management (8 tests)
| Test ID | Scenario | Type |
|---------|----------|------|
| TC_EMP_01 | Create new employee in PIM module | Positive |
| TC_EMP_02 | Search employee by name | Positive |
| TC_EMP_03 | Search employee by Employee ID | Positive |
| TC_EMP_04 | Search with non-existent name | Negative |
| TC_EMP_05 | Reset search filters | Positive |
| TC_EMP_06 | Edit employee details | Positive |
| TC_EMP_07 | Delete employee record | Positive |
| TC_EMP_08 | Create employee with empty fields | Negative |

### ✅ Personal Details (6 tests)
| Test ID | Scenario | Type |
|---------|----------|------|
| TC_PD_01 | Verify employee name on personal details page | Positive |
| TC_PD_02 | Submit personal details with driver license | Positive |
| TC_PD_03 | Nationality and marital status | Positive |
| TC_PD_04 | Edit employee first name and save | Positive |
| TC_PD_05 | Employee ID is present | Positive |
| TC_PD_06 | Data persistence after save | Positive |

**Total: 22 tests**

---

## 🏗️ Architecture: Page Object Model (POM)

**What is POM?** Instead of writing all selectors and actions inside test files, we create a "Page" class for each page. Tests call methods on these classes, making tests readable and easy to maintain.

```
WITHOUT POM (messy):
  await page.locator('input[name="username"]').fill('Admin');
  await page.locator('input[name="password"]').fill('admin123');
  await page.locator('button[type="submit"]').click();

WITH POM (clean):
  await loginPage.login('Admin', 'admin123');
```

**Inheritance chain:**
```
BasePage (shared utilities)
    ↑ extends
LoginPage | DashboardPage | EmployeeListPage | AddEmployeePage | PersonalDetailsPage
```

---

## 📋 Reports Generated

After running tests, two reports are created:

1. **Custom HTML Report**: `reports/test-report.html`
   - Summary cards with pass/fail counts
   - Pass rate visualization bar
   - Detailed results table with error messages

2. **Playwright HTML Report**: `playwright-report/index.html`
   - Step-by-step test traces
   - Screenshots on failure
   - Video recordings on failure

3. **JUnit XML**: `reports/junit-results.xml`
   - For CI/CD integration (Jenkins, GitHub Actions)

4. **Log File**: `reports/test-log-*.log`
   - Timestamped step-by-step execution log

---

## ⚙️ Configuration

Edit `playwright.config.ts` to change:
- **Browser**: chromium, firefox, webkit
- **Headless mode**: set `headless: false` to see browser
- **Timeout**: increase if tests are slow
- **Retries**: number of retry attempts on failure

---

## 🔧 Test Data Management

All test data is in `test-data/test-data.ts`:
- `CREDENTIALS` - login credentials (valid/invalid)
- `generateEmployeeData()` - generates unique employee data per run
- `MESSAGES` - expected success/error messages
- `URLS` - application URLs

Dynamic data generation prevents test conflicts when running multiple times.

---

## ❓ Troubleshooting

**Tests failing with timeout?**
- Increase `timeout` in `playwright.config.ts`
- Check your internet connection (app is live)
- Try `npm run test:headed` to see what's happening

**Browser not found?**
```bash
npx playwright install
```

**Tests skipped?**
- Some tests depend on previous tests (e.g., search needs an employee to exist)
- Run full suite: `npm test`
