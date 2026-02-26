import { test, expect } from '@playwright/test';
import HomePage from '../../pages/modules/HomePage';
import ProductListingPage from '../../pages/modules/ProductlistingPage';
import { allure } from 'allure-playwright';
import AllureLogger from '../../utils/logger/AllureLogger';

/**
 * Product & Search Tests for Tricentis Demo Web Shop
 *
 * Products confirmed via live DOM inspection:
 *   Books:     Computing and Internet (10.00), Fiction (24.00), Health Book (10.00), Science (51.00)
 *   Featured:  14.1-inch Laptop (1590), Build your own computer (1200), etc.
 */

test.describe('Product Listing & Search', () => {
  let homePage: HomePage;
  let productListingPage: ProductListingPage;

  test.beforeEach(async ({ page }) => {
    await allure.epic('Product Catalog');

    homePage = new HomePage(page);
    productListingPage = new ProductListingPage(page);
    await homePage.navigateToHome();
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await homePage.takeScreenshot(`failure-${testInfo.title}`);
    }
  });

  // ─────────────────────────────────────────────
  // HOMEPAGE TESTS
  // ─────────────────────────────────────────────

  test('should display home page with featured products @smoke', async ({ page }) => {
    await allure.feature('Homepage');
    await allure.story('Page Load');
    await allure.severity('critical');

    AllureLogger.info('Verifying home page loads with required elements');

    await homePage.verifyVisible(homePage.searchInput, 'Search input');
    await homePage.verifyVisible(homePage.booksNavLink, 'Books nav link');
    await homePage.verifyVisible(homePage.computersNavLink, 'Computers nav link');
    await homePage.verifyVisible(homePage.electronicsNavLink, 'Electronics nav link');

    const title = await homePage.getTitle();
    expect(title).toBe('Demo Web Shop');

    AllureLogger.info('Home page loaded with all required elements');
  });

  test('should display correct initial cart count as 0 @smoke', async () => {
    await allure.feature('Homepage');
    await allure.story('Cart State');
    await allure.severity('normal');

    const cartCount = await homePage.getCartCount();
    expect(cartCount).toBe('0');

    AllureLogger.info('Initial cart count is 0 as expected');
  });

  // ─────────────────────────────────────────────
  // NAVIGATION TESTS
  // ─────────────────────────────────────────────

  test('should navigate to Books category @smoke @regression', async ({ page }) => {
    await allure.feature('Navigation');
    await allure.story('Category Navigation');
    await allure.severity('normal');

    await homePage.navigateToCategory('books');

    expect(page.url()).toContain('/books');
    await productListingPage.verifyPageTitle('Books');

    AllureLogger.info('Navigated to Books category successfully');
  });

  test('should navigate to Computers category @regression', async ({ page }) => {
    await allure.feature('Navigation');
    await allure.story('Category Navigation');
    await allure.severity('normal');

    await homePage.navigateToCategory('computers');

    expect(page.url()).toContain('/computers');

    AllureLogger.info('Navigated to Computers category successfully');
  });

  test('should navigate to Electronics category @regression', async ({ page }) => {
    await allure.feature('Navigation');
    await allure.story('Category Navigation');
    await allure.severity('normal');

    await homePage.navigateToCategory('electronics');

    expect(page.url()).toContain('/electronics');

    AllureLogger.info('Navigated to Electronics category successfully');
  });

  // ─────────────────────────────────────────────
  // PRODUCT LISTING TESTS
  // ─────────────────────────────────────────────

  test('should display products in Books category @regression', async () => {
    await allure.feature('Product Listing');
    await allure.story('Category Products');
    await allure.severity('normal');

    await productListingPage.navigateToCategory('/books');

    const productCount = await productListingPage.getProductCount();
    expect(productCount).toBeGreaterThan(0);

    const productNames = await productListingPage.getAllProductNames();
    AllureLogger.info(`Found ${productCount} books: ${productNames.join(', ')}`);

    // Verify known products from live DOM inspection
    expect(productNames).toContain('Computing and Internet');
    expect(productNames).toContain('Fiction');
  });

  test('should sort books by price low to high @regression', async () => {
    await allure.feature('Product Listing');
    await allure.story('Sort Products');
    await allure.severity('minor');

    await productListingPage.navigateToCategory('/books');
    await productListingPage.sortBy('Price: Low to High');

    const url = productListingPage.getCurrentUrl();
    expect(url).toContain('orderby=10');

    AllureLogger.info('Books sorted by price low to high');
  });

  test('should sort books by name A to Z @regression', async () => {
    await allure.feature('Product Listing');
    await allure.story('Sort Products');
    await allure.severity('minor');

    await productListingPage.navigateToCategory('/books');
    await productListingPage.sortBy('Name: A to Z');

    const url = productListingPage.getCurrentUrl();
    expect(url).toContain('orderby=5');

    AllureLogger.info('Books sorted by name A to Z');
  });

  // ─────────────────────────────────────────────
  // SEARCH TESTS
  // ─────────────────────────────────────────────

  test('should search for a product by keyword @smoke @regression', async ({ page }) => {
    await allure.feature('Search');
    await allure.story('Keyword Search');
    await allure.severity('critical');

    AllureLogger.info('Searching for "book"');

    await homePage.searchForProduct('book');

    expect(page.url()).toContain('/search');
    expect(page.url()).toContain('book');

    AllureLogger.info('Search executed successfully and landed on search results page');
  });

  test('should show results when searching for "computer" @regression', async ({ page }) => {
    await allure.feature('Search');
    await allure.story('Search Results');
    await allure.severity('normal');

    await homePage.searchForProduct('computer');

    expect(page.url()).toContain('q=computer');

    const resultItems = page.locator('.search-results .product-item');
    const count = await resultItems.count();
    expect(count).toBeGreaterThan(0);

    AllureLogger.info(`Search for "computer" returned ${count} results`);
  });

  test('should show no results for unknown product @regression', async ({ page }) => {
    await allure.feature('Search');
    await allure.story('Empty Search Results');
    await allure.severity('minor');

    await homePage.searchForProduct('xyznonexistentproduct123');

    const noResultMessage = page.locator('.no-result, .search-no-results');
    const hasNoResult = await homePage.isVisible(noResultMessage, 5000);

    // Either no results message shows, or zero products appear
    if (!hasNoResult) {
      const resultItems = page.locator('.search-results .product-item');
      const count = await resultItems.count();
      expect(count).toBe(0);
    }

    AllureLogger.info('No results shown for unknown search term');
  });

  // ─────────────────────────────────────────────
  // PRODUCT DETAIL TESTS
  // ─────────────────────────────────────────────

  test('should navigate to product detail from Books listing @regression', async ({ page }) => {
    await allure.feature('Product Detail');
    await allure.story('Product Navigation');
    await allure.severity('normal');

    await productListingPage.navigateToCategory('/books');
    await productListingPage.clickProductByName('Computing and Internet');

    expect(page.url()).toContain('/computing-and-internet');

    // Verify product detail page loaded
    const productName = page.locator('.product-name h1');
    await homePage.verifyVisible(productName, 'Product name on detail page');

    AllureLogger.info('Navigated to product detail page successfully');
  });
});