import { Page, Locator } from '@playwright/test';
import BasePage from '../base/BasePage';
import AllureLogger from '../../utils/logger/AllureLogger';

/**
 * Login Page Object Model
 * URL: https://demowebshop.tricentis.com/login
 *
 * Locators verified via live DOM inspection:
 *   Email field  → id="Email"
 *   Password     → id="Password"
 *   Login button → .login-button (button[type=submit] inside login form)
 */
export default class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerButton: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly forgotPasswordLink: Locator;
  readonly errorMessage: Locator;
  readonly validationSummary: Locator;

  constructor(page: Page) {
    super(page);

    // Exact IDs confirmed from live DOM
    this.emailInput = page.locator('#Email');
    this.passwordInput = page.locator('#Password');
    this.loginButton = page.locator('input.button-1.login-button');
    this.registerButton = page.locator('input.button-1.register-button');
    this.rememberMeCheckbox = page.locator('#RememberMe');
    this.forgotPasswordLink = page.locator('a[href="/passwordrecovery"]');
    this.errorMessage = page.locator('.validation-summary-errors');
    this.validationSummary = page.locator('.message-error');
  }

  /**
   * Navigate to login page
   */
  async navigateToLogin(): Promise<void> {
    await this.navigate('/login');
    await this.waitForPageLoad();
    AllureLogger.info('Navigated to Login page');
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<void> {
    await AllureLogger.step(`Login with email: ${email}`, async () => {
      await this.fill(this.emailInput, email, 'Email field');
      await this.fill(this.passwordInput, password, 'Password field');
      await this.click(this.loginButton, 'Login button');
      await this.waitForPageLoad();
      AllureLogger.info(`Login submitted for: ${email}`);
    });
  }

  /**
   * Login and expect success (redirects to home)
   */
  async loginSuccessfully(email: string, password: string): Promise<void> {
    await this.login(email, password);
    await AllureLogger.step('Verify successful login redirect', async () => {
      await this.page.waitForURL('**/');
      AllureLogger.info('Successfully logged in — redirected to home page');
    });
  }

  /**
   * Verify login error message is shown
   */
  async verifyLoginError(expectedText?: string): Promise<void> {
    await AllureLogger.step('Verify login error is displayed', async () => {
      await this.verifyVisible(this.validationSummary, 'Login error message');
      if (expectedText) {
        await this.verifyText(this.validationSummary, expectedText, 'Error message text');
      }
      AllureLogger.info('Login error message verified');
    });
  }

  /**
   * Click forgot password link
   */
  async clickForgotPassword(): Promise<void> {
    await this.click(this.forgotPasswordLink, 'Forgot password link');
    await this.waitForPageLoad();
  }

  /**
   * Click register button (navigates to register page)
   */
  async clickRegister(): Promise<void> {
    await this.click(this.registerButton, 'Register button on login page');
    await this.waitForPageLoad();
  }
}