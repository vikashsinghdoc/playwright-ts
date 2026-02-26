import { Page, Locator } from '@playwright/test';
import BasePage from '../base/BasePage';
import AllureLogger from '../../utils/logger/AllureLogger';

/**
 * Register Page Object Model
 * URL: https://demowebshop.tricentis.com/register
 *
 * Locators verified via live DOM inspection:
 *   gender-male     → id="gender-male"
 *   gender-female   → id="gender-female"
 *   FirstName       → id="FirstName"
 *   LastName        → id="LastName"
 *   Email           → id="Email"
 *   Password        → id="Password"
 *   ConfirmPassword → id="ConfirmPassword"
 *   Register button → id="register-button"
 */

// ── Type definitions ──────────────────────────────────────────────────────────

export interface RegistrationFormData {
  gender?: 'male' | 'female';
  firstName?: string;       // optional — negative tests can omit
  lastName?: string;        // optional — negative tests can omit
  email?: string;           // optional — negative tests can omit
  password?: string;
  confirmPassword?: string;
}

export interface RegisterUserData {
  gender?: 'male' | 'female';
  firstName: string;        // required for happy-path helper
  lastName: string;
  email: string;
  password: string;
}

// ─────────────────────────────────────────────────────────────────────────────

export default class RegisterPage extends BasePage {
  readonly genderMale: Locator;
  readonly genderFemale: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly registerButton: Locator;
  readonly successMessage: Locator;
  readonly validationErrors: Locator;

  constructor(page: Page) {
    super(page);

    this.genderMale = page.locator('#gender-male');
    this.genderFemale = page.locator('#gender-female');
    this.firstNameInput = page.locator('#FirstName');
    this.lastNameInput = page.locator('#LastName');
    this.emailInput = page.locator('#Email');
    this.passwordInput = page.locator('#Password');
    this.confirmPasswordInput = page.locator('#ConfirmPassword');
    this.registerButton = page.locator('#register-button');
    this.successMessage = page.locator('.result');
    this.validationErrors = page.locator('.field-validation-error, .validation-summary-errors');
  }

  // ── Navigation ──────────────────────────────────────────────────────────────

  async navigateToRegister(): Promise<void> {
    await this.navigate('/register');
    await this.waitForPageLoad();
    AllureLogger.info('Navigated to Register page');
  }

  // ── Form interaction ────────────────────────────────────────────────────────

  /**
   * Fill individual form fields.
   * All fields are optional so negative tests can omit any of them.
   * Passing an empty string '' intentionally leaves the field blank.
   */
  async fillRegistrationForm(data: RegistrationFormData): Promise<void> {
    await AllureLogger.step('Fill registration form', async () => {
      if (data.gender === 'male') {
        await this.click(this.genderMale, 'Male gender radio');
      } else if (data.gender === 'female') {
        await this.click(this.genderFemale, 'Female gender radio');
      }

      // Only fill if the key exists in the object — undefined = skip, '' = clear
      if (data.firstName !== undefined) {
        await this.fill(this.firstNameInput, data.firstName, 'First name');
      }
      if (data.lastName !== undefined) {
        await this.fill(this.lastNameInput, data.lastName, 'Last name');
      }
      if (data.email !== undefined) {
        await this.fill(this.emailInput, data.email, 'Email');
      }
      if (data.password !== undefined) {
        await this.fill(this.passwordInput, data.password, 'Password');
      }
      if (data.confirmPassword !== undefined) {
        await this.fill(this.confirmPasswordInput, data.confirmPassword, 'Confirm password');
      }

      AllureLogger.info('Registration form fields filled');
    });
  }

  /**
   * Submit the registration form
   */
  async submitRegistration(): Promise<void> {
    await AllureLogger.step('Submit registration form', async () => {
      await this.click(this.registerButton, 'Register button');
      await this.waitForPageLoad();
      AllureLogger.info('Registration form submitted');
    });
  }

  /**
   * Happy-path helper: fill all required fields and submit in one call.
   * Uses the stricter RegisterUserData type — nothing can be skipped here.
   */
  async registerNewUser(data: RegisterUserData): Promise<void> {
    await this.fillRegistrationForm({
      gender: data.gender,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: data.password,
      confirmPassword: data.password,   // mirrors password automatically
    });
    await this.submitRegistration();
  }

  // ── Assertions ──────────────────────────────────────────────────────────────

  /**
   * Verify "Your registration completed" success message
   */
  async verifyRegistrationSuccess(): Promise<void> {
    await AllureLogger.step('Verify registration success', async () => {
      await this.verifyVisible(this.successMessage, 'Registration success message');
      await this.verifyText(
        this.successMessage,
        'Your registration completed',
        'Success message text'
      );
      AllureLogger.info('Registration completed successfully');
    });
  }

  /**
   * Verify a validation error containing the expected text is shown
   */
  async verifyFieldError(expectedText: string): Promise<void> {
    await AllureLogger.step(`Verify field error contains: "${expectedText}"`, async () => {
      await this.verifyVisible(this.validationErrors, 'Validation error');
      await this.verifyText(this.validationErrors, expectedText, 'Field error text');
      AllureLogger.info(`Field error verified: ${expectedText}`);
    });
  }
}