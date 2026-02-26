import { test, expect } from '@playwright/test';
import RegisterPage from '../../pages/modules/RegisterPage';
import { allure } from 'allure-playwright';
import AllureLogger from '../../utils/logger/AllureLogger';
import { StringHelper } from '../../utils/helpers/StringHelper';

/**
 * Registration Tests for Tricentis Demo Web Shop
 * Base URL: https://demowebshop.tricentis.com
 *
 * NOTE: Each test registers with a UNIQUE email using StringHelper.randomEmail()
 * so tests stay independent and don't conflict with each other.
 */

test.describe('Registration Functionality', () => {
  let registerPage: RegisterPage;

  test.beforeEach(async ({ page }) => {
    await allure.epic('Authentication');
    await allure.feature('Registration');

    registerPage = new RegisterPage(page);
    await registerPage.navigateToRegister();
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await registerPage.takeScreenshot(`failure-${testInfo.title}`);
    }
  });

  // ─────────────────────────────────────────────
  // POSITIVE TESTS
  // ─────────────────────────────────────────────

  test('should display register page correctly @smoke', async ({ page }) => {
    await allure.story('Page Load');
    await allure.severity('normal');

    AllureLogger.info('Verifying register page elements');

    await registerPage.verifyVisible(registerPage.firstNameInput, 'First name field');
    await registerPage.verifyVisible(registerPage.lastNameInput, 'Last name field');
    await registerPage.verifyVisible(registerPage.emailInput, 'Email field');
    await registerPage.verifyVisible(registerPage.passwordInput, 'Password field');
    await registerPage.verifyVisible(registerPage.confirmPasswordInput, 'Confirm password field');
    await registerPage.verifyVisible(registerPage.registerButton, 'Register button');

    const title = await registerPage.getTitle();
    expect(title).toContain('Register');

    AllureLogger.info('Register page displays all required fields');
  });

  test('should register successfully with valid data @smoke @regression', async () => {
    await allure.story('Successful Registration');
    await allure.severity('critical');

    // Generate unique email to avoid duplicate registration conflicts
    const uniqueEmail = StringHelper.randomEmail('testdemo.com');

    AllureLogger.info(`Attempting registration with email: ${uniqueEmail}`);

    await registerPage.registerNewUser({
      gender: 'male',
      firstName: 'John',
      lastName: 'Doe',
      email: uniqueEmail,
      password: 'Test@1234',
    });

    await registerPage.verifyRegistrationSuccess();

    AllureLogger.info('User registered successfully');
  });

  test('should register successfully as female user @regression', async () => {
    await allure.story('Successful Registration');
    await allure.severity('normal');

    const uniqueEmail = StringHelper.randomEmail('testdemo.com');

    await registerPage.registerNewUser({
      gender: 'female',
      firstName: 'Jane',
      lastName: 'Smith',
      email: uniqueEmail,
      password: 'Test@1234',
    });

    await registerPage.verifyRegistrationSuccess();

    AllureLogger.info('Female user registered successfully');
  });

  // ─────────────────────────────────────────────
  // NEGATIVE TESTS
  // ─────────────────────────────────────────────

  test('should show error when first name is missing @regression', async () => {
    await allure.story('Form Validation');
    await allure.severity('normal');

    AllureLogger.info('Testing registration without first name');

    await registerPage.fillRegistrationForm({
      lastName: 'Doe',
      email: StringHelper.randomEmail(),
      password: 'Test@1234',
      confirmPassword: 'Test@1234',
    });
    await registerPage.submitRegistration();

    await registerPage.verifyFieldError('First name is required');

    AllureLogger.info('Validation error shown for missing first name');
  });

  test('should show error when last name is missing @regression', async () => {
    await allure.story('Form Validation');
    await allure.severity('normal');

    AllureLogger.info('Testing registration without last name');

    await registerPage.fillRegistrationForm({
      firstName: 'John',
      email: StringHelper.randomEmail(),
      password: 'Test@1234',
      confirmPassword: 'Test@1234',
    });
    await registerPage.submitRegistration();

    await registerPage.verifyFieldError('Last name is required');

    AllureLogger.info('Validation error shown for missing last name');
  });

  test('should show error when email is missing @regression', async () => {
    await allure.story('Form Validation');
    await allure.severity('normal');

    AllureLogger.info('Testing registration without email');

    await registerPage.fillRegistrationForm({
      firstName: 'John',
      lastName: 'Doe',
      email: '',
      password: 'Test@1234',
      confirmPassword: 'Test@1234',
    });
    await registerPage.submitRegistration();

    await registerPage.verifyFieldError('Email is required');

    AllureLogger.info('Validation error shown for missing email');
  });

  test('should show error when passwords do not match @regression', async () => {
    await allure.story('Form Validation');
    await allure.severity('normal');

    AllureLogger.info('Testing registration with mismatched passwords');

    await registerPage.fillRegistrationForm({
      firstName: 'John',
      lastName: 'Doe',
      email: StringHelper.randomEmail(),
      password: 'Test@1234',
      confirmPassword: 'Different@5678',
    });
    await registerPage.submitRegistration();

    await registerPage.verifyFieldError('password');

    AllureLogger.info('Validation error shown for password mismatch');
  });

  test('should show error for already registered email @regression', async () => {
    await allure.story('Duplicate Registration');
    await allure.severity('normal');

    // Use a fixed email that is known to already be registered on the demo site
    const existingEmail = 'admin@yourstore.com';

    AllureLogger.info(`Testing duplicate registration with: ${existingEmail}`);

    await registerPage.registerNewUser({
      firstName: 'Test',
      lastName: 'User',
      email: existingEmail,
      password: 'Test@1234',
    });

    await registerPage.verifyFieldError('already registered');

    AllureLogger.info('Duplicate email error shown correctly');
  });

  test('should show error when password is too short @regression', async () => {
    await allure.story('Form Validation');
    await allure.severity('minor');

    AllureLogger.info('Testing registration with short password');

    await registerPage.fillRegistrationForm({
      firstName: 'John',
      lastName: 'Doe',
      email: StringHelper.randomEmail(),
      password: '123',
      confirmPassword: '123',
    });
    await registerPage.submitRegistration();

    await registerPage.verifyFieldError('must have at least');

    AllureLogger.info('Validation error shown for short password');
  });
});