import { Page, Locator } from '@playwright/test';
import BasePage from '../base/BasePage';
import AllureLogger from '../../utils/logger/AllureLogger';

/**
 * Product Listing Page Object Model
 * Used for all category pages: /books, /computers, /electronics, etc.
 *
 * Locators verified via live DOM inspection of /books page
 */
export default class ProductListingPage extends BasePage {
  // Page header
  readonly pageTitle: Locator;
  readonly breadcrumb: Locator;

  // Sorting & filtering controls
  readonly sortBySelect: Locator;
  readonly displayPerPageSelect: Locator;
  readonly viewAsSelect: Locator;

  // Product grid
  readonly productItems: Locator;
  readonly productTitles: Locator;
  readonly productPrices: Locator;
  readonly addToCartButtons: Locator;

  // Price filter
  readonly priceFilterLinks: Locator;

  constructor(page: Page) {
    super(page);

    this.pageTitle = page.locator('.category-page h1, .page-title h1');
    this.breadcrumb = page.locator('.breadcrumb');

    // Sorting controls — confirmed from DOM
    this.sortBySelect = page.locator('#products-orderby');
    this.displayPerPageSelect = page.locator('#products-pagesize');
    this.viewAsSelect = page.locator('#products-viewmode');

    // Product items in grid
    this.productItems = page.locator('.product-item');
    this.productTitles = page.locator('.product-item .product-title a');
    this.productPrices = page.locator('.product-item .actual-price');
    this.addToCartButtons = page.locator('.product-item .button-2.product-box-add-to-cart-button');

    this.priceFilterLinks = page.locator('.price-range-filter a');
  }

  /**
   * Navigate to a specific category page
   */
  async navigateToCategory(categoryPath: string): Promise<void> {
    await this.navigate(categoryPath);
    await this.waitForPageLoad();
    AllureLogger.info(`Navigated to category: ${categoryPath}`);
  }

  /**
   * Get count of products on page
   */
  async getProductCount(): Promise<number> {
    return await AllureLogger.step('Get product count on page', async () => {
      const count = await this.productItems.count();
      AllureLogger.info(`Product count: ${count}`);
      return count;
    });
  }

  /**
   * Get all product names on the page
   */
  async getAllProductNames(): Promise<string[]> {
    return await AllureLogger.step('Get all product names', async () => {
      const names = await this.productTitles.allTextContents();
      AllureLogger.info(`Products found: ${names.join(', ')}`);
      return names;
    });
  }

  /**
   * Click on a product by its name
   */
  async clickProductByName(productName: string): Promise<void> {
    await AllureLogger.step(`Click product: "${productName}"`, async () => {
      const productLink = this.page.locator('.product-item .product-title a', { hasText: productName });
      await this.click(productLink, `Product link: ${productName}`);
      await this.waitForPageLoad();
      AllureLogger.info(`Clicked product: ${productName}`);
    });
  }

  /**
   * Add product to cart from listing page by index (0-based)
   */
  async addProductToCartByIndex(index: number): Promise<void> {
    await AllureLogger.step(`Add product at index ${index} to cart`, async () => {
      const button = this.addToCartButtons.nth(index);
      await this.click(button, `Add to cart button at index ${index}`);
      AllureLogger.info(`Added product at index ${index} to cart`);
    });
  }

  /**
   * Add product to cart by name
   */
  async addProductToCartByName(productName: string): Promise<void> {
    await AllureLogger.step(`Add "${productName}" to cart`, async () => {
      const productItem = this.page.locator('.product-item', { hasText: productName });
      const addToCartBtn = productItem.locator('.button-2.product-box-add-to-cart-button');
      await this.click(addToCartBtn, `Add to cart: ${productName}`);
      AllureLogger.info(`Added to cart: ${productName}`);
    });
  }

  /**
   * Sort products
   */
  async sortBy(option: 'Position' | 'Name: A to Z' | 'Name: Z to A' | 'Price: Low to High' | 'Price: High to Low'): Promise<void> {
    await AllureLogger.step(`Sort products by: ${option}`, async () => {
      await this.selectOption(this.sortBySelect, option, `Sort by: ${option}`);
      await this.waitForPageLoad();
      AllureLogger.info(`Sorted by: ${option}`);
    });
  }

  /**
   * Verify page title
   */
  async verifyPageTitle(expectedTitle: string): Promise<void> {
    await this.verifyText(this.pageTitle, expectedTitle, 'Page title');
  }
}