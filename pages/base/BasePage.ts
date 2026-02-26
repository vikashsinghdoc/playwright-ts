import { Page, Locator, expect } from '@playwright/test';
import AllureLogger from '../../utils/logger/AllureLogger';
import { allure } from 'allure-playwright';

/**
 * Base Page Object Model
 * All page objects should extend this class
 */
export default class BasePage {
  protected readonly page: Page;
  protected readonly baseURL: string;

  constructor(page: Page) {
    this.page = page;
    this.baseURL = process.env.BASE_URL || '';
  }

  /**
   * Navigate to a URL
   */
  async navigate(path: string = ''): Promise<void> {
    const url = path.startsWith('http') ? path : `${this.baseURL}${path}`;
    await AllureLogger.step(`Navigate to ${url}`, async () => {
      await this.page.goto(url);
      AllureLogger.info(`Successfully navigated to: ${url}`);
    });
  }

  /**
   * Click on element with logging
   */
  async click(locator: Locator, description?: string): Promise<void> {
    const elementDescription = description || 'element';
    await AllureLogger.step(`Click ${elementDescription}`, async () => {
      await locator.waitFor({ state: 'visible', timeout: 15000 });
      await locator.click();
      AllureLogger.info(`Clicked on: ${elementDescription}`);
    });
  }

  /**
   * Double click on element
   */
  async doubleClick(locator: Locator, description?: string): Promise<void> {
    const elementDescription = description || 'element';
    await AllureLogger.step(`Double click ${elementDescription}`, async () => {
      await locator.waitFor({ state: 'visible' });
      await locator.dblclick();
      AllureLogger.info(`Double clicked on: ${elementDescription}`);
    });
  }

  /**
   * Fill input field
   */
  async fill(locator: Locator, value: string, description?: string): Promise<void> {
    const fieldDescription = description || 'input field';
    await AllureLogger.step(`Fill ${fieldDescription} with "${value}"`, async () => {
      await locator.waitFor({ state: 'visible' });
      await locator.fill(value);
      AllureLogger.info(`Filled ${fieldDescription} with: ${value}`);
    });
  }

  /**
   * Type text slowly (character by character)
   */
  async type(locator: Locator, text: string, description?: string): Promise<void> {
    const fieldDescription = description || 'input field';
    await AllureLogger.step(`Type "${text}" in ${fieldDescription}`, async () => {
      await locator.waitFor({ state: 'visible' });
      await locator.pressSequentially(text);
      AllureLogger.info(`Typed in ${fieldDescription}: ${text}`);
    });
  }

  /**
   * Clear input field
   */
  async clear(locator: Locator, description?: string): Promise<void> {
    const fieldDescription = description || 'input field';
    await AllureLogger.step(`Clear ${fieldDescription}`, async () => {
      await locator.clear();
      AllureLogger.info(`Cleared ${fieldDescription}`);
    });
  }

  /**
   * Get text from element
   */
  async getText(locator: Locator, description?: string): Promise<string> {
    const elementDescription = description || 'element';
    return await AllureLogger.step(`Get text from ${elementDescription}`, async () => {
      await locator.waitFor({ state: 'visible' });
      const text = (await locator.textContent()) || '';
      AllureLogger.info(`Retrieved text from ${elementDescription}: ${text}`);
      return text;
    });
  }

  /**
   * Get value from input field
   */
  async getValue(locator: Locator, description?: string): Promise<string> {
    const fieldDescription = description || 'input field';
    return await AllureLogger.step(`Get value from ${fieldDescription}`, async () => {
      const value = await locator.inputValue();
      AllureLogger.info(`Retrieved value from ${fieldDescription}: ${value}`);
      return value;
    });
  }

  /**
   * Check if element is visible
   */
  async isVisible(locator: Locator, timeout?: number): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout: timeout || 5000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Wait for element to be visible
   */
  async waitForVisible(locator: Locator, timeout?: number): Promise<void> {
    await AllureLogger.step('Wait for element to be visible', async () => {
      await locator.waitFor({
        state: 'visible',
        timeout: timeout || 30000,
      });
      AllureLogger.info('Element is now visible');
    });
  }

  /**
   * Wait for element to be hidden
   */
  async waitForHidden(locator: Locator, timeout?: number): Promise<void> {
    await AllureLogger.step('Wait for element to be hidden', async () => {
      await locator.waitFor({
        state: 'hidden',
        timeout: timeout || 30000,
      });
      AllureLogger.info('Element is now hidden');
    });
  }

  /**
   * Verify element is visible
   */
  async verifyVisible(locator: Locator, description?: string): Promise<void> {
    const elementDescription = description || 'element';
    await AllureLogger.step(`Verify ${elementDescription} is visible`, async () => {
      await expect(locator).toBeVisible();
      AllureLogger.info(`${elementDescription} is visible`);
    });
  }

  /**
   * Verify element is hidden
   */
  async verifyHidden(locator: Locator, description?: string): Promise<void> {
    const elementDescription = description || 'element';
    await AllureLogger.step(`Verify ${elementDescription} is hidden`, async () => {
      await expect(locator).toBeHidden();
      AllureLogger.info(`${elementDescription} is hidden`);
    });
  }

  /**
   * Verify text content
   */
  async verifyText(
    locator: Locator,
    expectedText: string,
    description?: string
  ): Promise<void> {
    const elementDescription = description || 'element';
    await AllureLogger.step(
      `Verify ${elementDescription} contains "${expectedText}"`,
      async () => {
        await expect(locator).toContainText(expectedText);
        AllureLogger.info(`${elementDescription} contains expected text: ${expectedText}`);
      }
    );
  }

  /**
   * Verify exact text
   */
  async verifyExactText(
    locator: Locator,
    expectedText: string,
    description?: string
  ): Promise<void> {
    const elementDescription = description || 'element';
    await AllureLogger.step(`Verify ${elementDescription} has exact text "${expectedText}"`, async () => {
      await expect(locator).toHaveText(expectedText);
      AllureLogger.info(`${elementDescription} has exact text: ${expectedText}`);
    });
  }

  /**
   * Take screenshot
   */
  async takeScreenshot(name: string): Promise<void> {
    await AllureLogger.step(`Take screenshot: ${name}`, async () => {
      const screenshot = await this.page.screenshot({ fullPage: true });
      await allure.attachment(name, screenshot, 'image/png');
      AllureLogger.info(`Screenshot captured: ${name}`);
    });
  }

  /**
   * Wait for page load
   */
  async waitForPageLoad(): Promise<void> {
    await AllureLogger.step('Wait for page to load', async () => {
      await this.page.waitForLoadState('networkidle');
      AllureLogger.info('Page loaded completely (network idle)');
    });
  }

  /**
   * Wait for DOM content loaded
   */
  async waitForDOMContentLoaded(): Promise<void> {
    await AllureLogger.step('Wait for DOM content loaded', async () => {
      await this.page.waitForLoadState('domcontentloaded');
      AllureLogger.info('DOM content loaded');
    });
  }

  /**
   * Get current URL
   */
  getCurrentUrl(): string {
    const url = this.page.url();
    AllureLogger.info(`Current URL: ${url}`);
    return url;
  }

  /**
   * Get page title
   */
  async getTitle(): Promise<string> {
    const title = await this.page.title();
    AllureLogger.info(`Page title: ${title}`);
    return title;
  }

  /**
   * Reload page
   */
  async reload(): Promise<void> {
    await AllureLogger.step('Reload page', async () => {
      await this.page.reload();
      AllureLogger.info('Page reloaded');
    });
  }

  /**
   * Go back in browser history
   */
  async goBack(): Promise<void> {
    await AllureLogger.step('Navigate back', async () => {
      await this.page.goBack();
      AllureLogger.info('Navigated back');
    });
  }

  /**
   * Go forward in browser history
   */
  async goForward(): Promise<void> {
    await AllureLogger.step('Navigate forward', async () => {
      await this.page.goForward();
      AllureLogger.info('Navigated forward');
    });
  }

  /**
   * Select option from dropdown
   */
  async selectOption(
    locator: Locator,
    option: string | string[],
    description?: string
  ): Promise<void> {
    const dropdownDescription = description || 'dropdown';
    await AllureLogger.step(`Select option "${option}" from ${dropdownDescription}`, async () => {
      await locator.selectOption(option);
      AllureLogger.info(`Selected option: ${option}`);
    });
  }

  /**
   * Check checkbox or radio button
   */
  async check(locator: Locator, description?: string): Promise<void> {
    const elementDescription = description || 'checkbox';
    await AllureLogger.step(`Check ${elementDescription}`, async () => {
      await locator.check();
      AllureLogger.info(`Checked ${elementDescription}`);
    });
  }

  /**
   * Uncheck checkbox
   */
  async uncheck(locator: Locator, description?: string): Promise<void> {
    const elementDescription = description || 'checkbox';
    await AllureLogger.step(`Uncheck ${elementDescription}`, async () => {
      await locator.uncheck();
      AllureLogger.info(`Unchecked ${elementDescription}`);
    });
  }

  /**
   * Hover over element
   */
  async hover(locator: Locator, description?: string): Promise<void> {
    const elementDescription = description || 'element';
    await AllureLogger.step(`Hover over ${elementDescription}`, async () => {
      await locator.hover();
      AllureLogger.info(`Hovered over ${elementDescription}`);
    });
  }

  /**
   * Press keyboard key
   */
  async pressKey(key: string): Promise<void> {
    await AllureLogger.step(`Press key: ${key}`, async () => {
      await this.page.keyboard.press(key);
      AllureLogger.info(`Pressed key: ${key}`);
    });
  }

  /**
   * Scroll element into view
   */
  async scrollIntoView(locator: Locator, description?: string): Promise<void> {
    const elementDescription = description || 'element';
    await AllureLogger.step(`Scroll ${elementDescription} into view`, async () => {
      await locator.scrollIntoViewIfNeeded();
      AllureLogger.info(`Scrolled ${elementDescription} into view`);
    });
  }

  /**
   * Wait for specific time (use sparingly!)
   */
  async wait(milliseconds: number): Promise<void> {
    AllureLogger.warn(`Hard wait for ${milliseconds}ms - consider using waitFor instead`);
    await this.page.waitForTimeout(milliseconds);
  }
}