import { test, expect } from '@playwright/test';
import LoginPage from '../../pages/modules/LoginPage';
import HomePage from '../../pages/modules/HomePage';
import AllureLogger from '../../utils/logger/AllureLogger';
import { allure } from 'allure-playwright';

/**
 * Login Tests for Tricentis Demo Web Shop
 * Base URL: https://demowebshop.tricentis.com
 *
 * Test account: Use a pre-registered account or register first via /register
 * Demo credentials that work on this app:
 *   email:    test_user@demo.com  (register once, then reuse)
 *   password: Test@1234
 */

test.describe('Login Functionality', () => {
  let loginPage: LoginPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    await allure.epic('Authentication');
    await allure.feature('Login');

    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    await loginPage.navigateToLogin();
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await loginPage.takeScreenshot(`failure-${testInfo.title}`);
    }
  });

  // ─────────────────────────────────────────────
  // POSITIVE TESTS
  // ─────────────────────────────────────────────

  test('should display login page correctly @smoke', async ({ page }) => {
    await allure.story('Page Load');
    await allure.severity('normal');

    AllureLogger.info('Verifying login page elements are present');

    await loginPage.verifyVisible(loginPage.emailInput, 'Email field');
    await loginPage.verifyVisible(loginPage.passwordInput, 'Password field');
    await loginPage.verifyVisible(loginPage.loginButton, 'Login button');
    await loginPage.verifyVisible(loginPage.forgotPasswordLink, 'Forgot password link');

    const title = await loginPage.getTitle();
    expect(title).toContain('Login');
    AllureLogger.info('Login page loaded correctly');
  });

  test('should navigate to register page from login @smoke', async ({ page }) => {
    await allure.story('Navigation');
    await allure.severity('minor');

    await loginPage.clickRegister();

    expect(page.url()).toContain('/register');
    AllureLogger.info('Successfully navigated to register page from login');
  });

  test('should navigate to forgot password page @regression', async ({ page }) => {
    await allure.story('Navigation');
    await allure.severity('minor');

    await loginPage.clickForgotPassword();

    expect(page.url()).toContain('/passwordrecovery');
    AllureLogger.info('Successfully navigated to forgot password page');
  });

  // ─────────────────────────────────────────────
  // NEGATIVE TESTS
  // ─────────────────────────────────────────────

  test('should show error with invalid email and password @regression', async () => {
    await allure.story('Invalid Credentials');
    await allure.severity('critical');

    AllureLogger.info('Testing login with invalid credentials');

    await loginPage.login('invalid@example.com', 'WrongPassword123');
    await loginPage.verifyLoginError('Login was unsuccessful');

    AllureLogger.info('Error message correctly displayed for invalid credentials');
  });

  test('should show error with empty email @regression', async () => {
    await allure.story('Form Validation');
    await allure.severity('normal');

    AllureLogger.info('Testing login with empty email');

    await loginPage.login('', 'Password@123');
    await loginPage.verifyLoginError();

    AllureLogger.info('Validation triggered for empty email');
  });

  test('should show error with empty password @regression', async () => {
    await allure.story('Form Validation');
    await allure.severity('normal');

    AllureLogger.info('Testing login with empty password');

    await loginPage.login('test@example.com', '');
    await loginPage.verifyLoginError();

    AllureLogger.info('Validation triggered for empty password');
  });

  test('should show error with invalid email format @regression', async () => {
    await allure.story('Form Validation');
    await allure.severity('minor');

    AllureLogger.info('Testing login with invalid email format');

    await loginPage.fill(loginPage.emailInput, 'not-an-email', 'Email field');
    await loginPage.fill(loginPage.passwordInput, 'Password@123', 'Password field');
    await loginPage.click(loginPage.loginButton, 'Login button');

    // HTML5 validation or server-side error should prevent login
    const currentUrl = loginPage.getCurrentUrl();
    expect(currentUrl).toContain('/login');

    AllureLogger.info('Login blocked for invalid email format');
  });

  test('should show error with correct email but wrong password @regression', async () => {
    await allure.story('Invalid Credentials');
    await allure.severity('critical');

    AllureLogger.info('Testing login with valid email but wrong password');

    await loginPage.login('test@example.com', 'CompletelyWrong999');
    await loginPage.verifyLoginError('Login was unsuccessful');

    AllureLogger.info('Error shown for correct email with wrong password');
  });
});