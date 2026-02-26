import { Page, Locator } from '@playwright/test';
import BasePage from '../base/BasePage';
import AllureLogger from '../../utils/logger/AllureLogger';

/**
 * Home Page Object Model
 * URL: https://demowebshop.tricentis.com/
 */
export default class HomePage extends BasePage {
  // Header navigation
  readonly registerLink: Locator;
  readonly loginLink: Locator;
  readonly shoppingCartLink: Locator;
  readonly wishlistLink: Locator;

  // Search
  readonly searchInput: Locator;
  readonly searchButton: Locator;

  // Top nav categories
  readonly booksNavLink: Locator;
  readonly computersNavLink: Locator;
  readonly electronicsNavLink: Locator;
  readonly apparelNavLink: Locator;

  // Featured products section
  readonly featuredProducts: Locator;
  readonly featuredProductItems: Locator;

  constructor(page: Page) {
    super(page);

    // Header nav — using exact IDs/text from DOM
    this.registerLink = page.locator('a[href="/register"]');
    this.loginLink = page.locator('a[href="/login"]');
    this.shoppingCartLink = page.locator('a[href="/cart"]').first();
    this.wishlistLink = page.locator('a[href="/wishlist"]').first();

    // Search
    this.searchInput = page.locator('#small-searchterms');
    this.searchButton = page.locator('input[type="submit"][value="Search"]');

    // Top navigation
    this.booksNavLink = page.locator('.top-menu a[href="/books"]');
    this.computersNavLink = page.locator('.top-menu a[href="/computers"]');
    this.electronicsNavLink = page.locator('.top-menu a[href="/electronics"]');
    this.apparelNavLink = page.locator('.top-menu a[href="/apparel-shoes"]');

    // Featured products
    this.featuredProducts = page.locator('.product-grid');
    this.featuredProductItems = page.locator('.product-item');
  }

  /**
   * Navigate to home page
   */
  async navigateToHome(): Promise<void> {
    await this.navigate('/');
    await this.waitForPageLoad();
    AllureLogger.info('Navigated to Home Page');
  }

  /**
   * Search for a product
   */
  async searchForProduct(keyword: string): Promise<void> {
    await AllureLogger.step(`Search for product: "${keyword}"`, async () => {
      await this.fill(this.searchInput, keyword, 'Search input');
      await this.click(this.searchButton, 'Search button');
      await this.waitForPageLoad();
      AllureLogger.info(`Searched for: ${keyword}`);
    });
  }

  /**
   * Click on a top nav category
   */
  async navigateToCategory(category: 'books' | 'computers' | 'electronics' | 'apparel'): Promise<void> {
    await AllureLogger.step(`Navigate to category: ${category}`, async () => {
      const categoryMap = {
        books: this.booksNavLink,
        computers: this.computersNavLink,
        electronics: this.electronicsNavLink,
        apparel: this.apparelNavLink,
      };
      await this.click(categoryMap[category], `${category} nav link`);
      await this.waitForPageLoad();
    });
  }

  /**
   * Get shopping cart count from header
   */
  async getCartCount(): Promise<string> {
    return await AllureLogger.step('Get cart count from header', async () => {
      const cartText = await this.shoppingCartLink.textContent() || '';
      const match = cartText.match(/\((\d+)\)/);
      const count = match ? match[1] : '0';
      AllureLogger.info(`Cart count: ${count}`);
      return count;
    });
  }

  /**
   * Get wishlist count from header
   */
  async getWishlistCount(): Promise<string> {
    return await AllureLogger.step('Get wishlist count from header', async () => {
      const wishlistText = await this.wishlistLink.textContent() || '';
      const match = wishlistText.match(/\((\d+)\)/);
      const count = match ? match[1] : '0';
      AllureLogger.info(`Wishlist count: ${count}`);
      return count;
    });
  }

  /**
   * Verify user is logged in by checking header for account link
   */
  async isLoggedIn(): Promise<boolean> {
    return await AllureLogger.step('Check if user is logged in', async () => {
      const accountLink = this.page.locator('.account');
      const visible = await this.isVisible(accountLink, 3000);
      AllureLogger.info(`User logged in: ${visible}`);
      return visible;
    });
  }

  /**
   * Click logout
   */
  async logout(): Promise<void> {
    await AllureLogger.step('Logout user', async () => {
      const logoutLink = this.page.locator('a[href="/logout"]');
      await this.click(logoutLink, 'Logout link');
      await this.waitForPageLoad();
      AllureLogger.info('User logged out');
    });
  }
}