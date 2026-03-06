# AGENT.md — Playwright TypeScript Automation Framework

> This file gives complete context to any LLM or AI agent working on this repository.
> Read this fully before writing any code, creating any file, or suggesting any changes.

---

## What This Framework Is

An **enterprise-grade Playwright + TypeScript test automation framework** designed to support **multiple products** under a single codebase. It handles UI testing, API testing, and is structured so that onboarding a new product never touches core framework code — only new folders are added.

**Tech stack:** Playwright Test · TypeScript · Allure Reporting · Winston Logging · dotenv

---

## Repository Structure

```
root/
├── src/                        # Framework engine — reusable, product-agnostic
│   ├── api/
│   │   ├── core/
│   │   │   └── baseApi.ts      # Abstract base for all API clients
│   │   └── <product>/          # One folder per product (e.g. restful-booker/)
│   │       └── bookingClient.ts
│   │
│   ├── config/
│   │   └── environments.ts     # Single source of truth for all env config
│   │
│   ├── pages/
│   │   ├── base/
│   │   │   └── BasePage.ts     # Abstract base for all page objects
│   │   └── <product>/          # One folder per product (e.g. demowebshop/)
│   │       ├── LoginPage.ts
│   │       └── HomePage.ts
│   │
│   └── utils/
│       ├── helpers/
│       │   ├── DateHelper.ts
│       │   └── StringHelper.ts
│       └── logger/
│           ├── Logger.ts        # Winston singleton logger
│           └── AllureLogger.ts  # Dual logger: Winston + Allure attachments
│
├── test-data/                  # Static test data (JSON files, fixtures)
│   └── users.json
│
├── tests/                      # Test suites — mirrors product structure in src/
│   └── <product>/              # One folder per product (e.g. demowebshop/)
│       ├── login.spec.ts
│       └── products.spec.ts
│
├── playwright.config.ts        # Playwright configuration (projects, reporters)
├── package.json
└── tsconfig.json               # Path aliases: @pages/*, @utils/*, @tests/*, @config/*
```

---

## Core Design Principles

### 1. Multi-Product Architecture
Every product gets its **own folder** inside `src/pages/`, `src/api/`, and `tests/`. The core framework (`BasePage`, `BaseApi`, `utils/`, `config/`) is **never modified** when adding a new product.

### 2. Base + Product Pattern
- `BasePage` contains all reusable browser interactions (click, fill, navigate, wait, verify, etc.)
- Product pages extend `BasePage` and only define **locators** and **business-level methods**
- `BaseApi` contains generic HTTP methods (get, post, patch, delete)
- Product API clients extend `BaseApi` and only define **endpoint-specific methods**

### 3. Tests Mirror Source
The `tests/<product>/` structure directly mirrors `src/pages/<product>/` and `src/api/<product>/`. If you have `src/pages/demowebshop/LoginPage.ts`, the test lives at `tests/demowebshop/login.spec.ts`.

### 4. Single Config Source
All environment-specific config (BASE_URL, credentials, timeouts) comes from `src/config/environments.ts`. Never hardcode URLs or env values in test files or page objects.

### 5. Dual Logging
Every action is logged to both **Winston** (file/console) and **Allure** (test report) via `AllureLogger`. Always use `AllureLogger` in page objects and tests, never `console.log`.

---

## src/config/environments.ts

This is the **single source of truth** for all environment config. It reads from `.env` or `process.env` and exports a typed config object.

```typescript
// Pattern — adapt as needed
import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  BASE_URL: process.env.BASE_URL || 'https://demowebshop.tricentis.com',
  ENV_NAME: process.env.ENV || 'dev',
  // Add product-specific base URLs here
  BOOKER_URL: process.env.BOOKER_URL || 'https://restful-booker.herokuapp.com',
};
```

Import it as: `import { ENV } from '@config/environments';`

---

## How to Add a New Product

Follow these steps exactly when automating a new product:

### Step 1 — Add Pages
Create `src/pages/<productName>/` and add page objects:

```typescript
// src/pages/<productName>/SomePage.ts
import BasePage from '../base/BasePage';
import { Page, Locator } from '@playwright/test';
import AllureLogger from '../../utils/logger/AllureLogger';

export default class SomePage extends BasePage {
  readonly someButton: Locator;

  constructor(page: Page) {
    super(page);
    this.someButton = page.locator('#some-button');
  }

  async clickSomething(): Promise<void> {
    await AllureLogger.step('Click something', async () => {
      await this.click(this.someButton, 'Some button');
    });
  }
}
```

### Step 2 — Add API Client (if needed)
Create `src/api/<productName>/` and add clients:

```typescript
// src/api/<productName>/SomeClient.ts
import { BaseApi } from '../core/baseApi';
import { SomeDto } from '../dto/<productName>/some.dto';

export class SomeClient extends BaseApi {
  async getSomething(id: string): Promise<SomeDto> {
    return this.get<SomeDto>(`/endpoint/${id}`);
  }
}
```

Add DTOs at `src/api/dto/<productName>/some.dto.ts`.

### Step 3 — Add Tests
Create `tests/<productName>/` and write spec files:

```typescript
// tests/<productName>/some.spec.ts
import { test, expect } from '@playwright/test';
import SomePage from '@pages/<productName>/SomePage';
import { allure } from 'allure-playwright';
import AllureLogger from '@utils/logger/AllureLogger';

test.describe('Feature Name', () => {
  let somePage: SomePage;

  test.beforeEach(async ({ page }) => {
    await allure.epic('Product Name');
    await allure.feature('Feature Name');
    somePage = new SomePage(page);
    await somePage.navigate('/path');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await somePage.takeScreenshot(`failure-${testInfo.title}`);
    }
  });

  test('should do something @smoke', async ({ page }) => {
    await allure.story('Story Name');
    await allure.severity('critical');
    // test steps here
  });
});
```

### Step 4 — Add Test Data (if needed)
Add JSON files under `test-data/<productName>/`.

---

## BasePage API Reference

All page objects inherit these methods. **Always use these — never call Playwright directly from tests.**

| Method | Description |
|--------|-------------|
| `navigate(path)` | Navigate to URL or path |
| `click(locator, description)` | Click element with Allure logging |
| `fill(locator, value, description)` | Fill input field |
| `type(locator, text, description)` | Type character by character |
| `clear(locator, description)` | Clear input field |
| `getText(locator, description)` | Get text content |
| `getValue(locator, description)` | Get input value |
| `isVisible(locator, timeout)` | Returns boolean |
| `waitForVisible(locator, timeout)` | Wait until visible |
| `waitForHidden(locator, timeout)` | Wait until hidden |
| `verifyVisible(locator, description)` | Assert visible (throws if not) |
| `verifyHidden(locator, description)` | Assert hidden |
| `verifyText(locator, text, description)` | Assert contains text |
| `verifyExactText(locator, text, description)` | Assert exact text |
| `selectOption(locator, option, description)` | Select dropdown option |
| `check(locator, description)` | Check checkbox/radio |
| `hover(locator, description)` | Hover over element |
| `scrollIntoView(locator, description)` | Scroll element into view |
| `takeScreenshot(name)` | Capture + attach to Allure |
| `waitForPageLoad()` | Wait for networkidle |
| `getCurrentUrl()` | Returns current URL string |
| `getTitle()` | Returns page title |
| `reload()` | Reload page |

---

## BaseApi API Reference

All API clients inherit these methods:

| Method | Description |
|--------|-------------|
| `get<T>(url, headers?)` | HTTP GET, returns typed response |
| `post<T>(url, body, headers?)` | HTTP POST with JSON body |
| `patch<T>(url, body, headers?)` | HTTP PATCH with JSON body |
| `delete<T>(url, headers?)` | HTTP DELETE |

All methods automatically assert `status < 300` and return typed JSON.

---

## AllureLogger API Reference

Always use this for logging — it writes to both Winston and Allure report simultaneously.

```typescript
AllureLogger.info('message')          // Info log
AllureLogger.error('message', error)  // Error log
AllureLogger.warn('message')          // Warning log
AllureLogger.debug('message')         // Debug log
AllureLogger.step('Step name', async () => { ... })  // Allure step wrapper
AllureLogger.attachJSON('name', data) // Attach JSON to report
AllureLogger.attachText('name', text) // Attach text to report
```

---

## Allure Annotations (use in every test)

```typescript
await allure.epic('Product / Domain');       // Top-level grouping
await allure.feature('Feature being tested');
await allure.story('Specific user story');
await allure.severity('critical' | 'normal' | 'minor' | 'trivial' | 'blocker');
```

---

## Test Tagging Convention

Tags go at the end of the test name string:

| Tag | When to use |
|-----|-------------|
| `@smoke` | Critical path, runs on every deployment |
| `@regression` | Full regression suite |
| `@api` | API-only tests |
| `@ui` | UI-only tests |

Run by tag: `npx playwright test --grep @smoke`

---

## Import Path Aliases

Always use aliases — never use relative `../../` paths in tests or page objects:

| Alias | Resolves to |
|-------|-------------|
| `@pages/*` | `src/pages/*` |
| `@utils/*` | `src/utils/*` |
| `@config/*` | `src/config/*` |
| `@tests/*` | `tests/*` |
| `@test-data/*` | `test-data/*` |

---

## Playwright Projects (playwright.config.ts)

| Project | Runs |
|---------|------|
| `API Tests` | `tests/restful-api/` — no browser, uses `request` fixture |
| `chromium` | All UI tests on Chrome |
| `firefox` | All UI tests on Firefox |
| `webkit` | All UI tests on Safari |

---

## Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| Page object files | PascalCase + `Page` suffix | `LoginPage.ts` |
| API client files | PascalCase + `Client` suffix | `BookingClient.ts` |
| DTO files | camelCase + `.dto.ts` | `booking.dto.ts` |
| Test files | camelCase + `.spec.ts` | `login.spec.ts` |
| Test data files | camelCase + `.json` | `users.json` |
| Locators in pages | `readonly` camelCase | `readonly loginButton: Locator` |
| Helper classes | PascalCase + `Helper` suffix | `StringHelper.ts` |

---

## Helpers Available

### StringHelper (`@utils/helpers/StringHelper`)
```typescript
StringHelper.randomString(length)        // Random alphanumeric string
StringHelper.randomEmail(domain?)        // Unique email for test registration
StringHelper.randomNumber(min, max)      // Random number in range
StringHelper.capitalize(str)             // Capitalize first letter
StringHelper.toTitleCase(str)            // Title Case String
```

### DateHelper (`@utils/helpers/DateHelper`)
```typescript
DateHelper.getCurrentDate()              // 'YYYY-MM-DD'
DateHelper.getCurrentTimestamp()         // Unix timestamp
DateHelper.getFormattedDate('short'|'long')
DateHelper.addDays(n)                    // Date + n days
DateHelper.getFileNameDate()             // 'YYYYMMDD_HHMMSS' for file names
```

---

## Running Tests

```bash
npm test                          # All tests
npm run test:chrome               # Chromium only
npm run test:firefox              # Firefox only
npm run test:safari               # WebKit only
npm run test:headed               # Headed mode (see browser)
npm run test:debug                # Debug mode
npx playwright test --grep @smoke # Smoke tests only
npx playwright test tests/demowebshop/  # Single product suite

# Reports
npm run allure:generate           # Generate Allure report
npm run allure:open               # Open Allure report
npm run allure:serve              # Live Allure server

# Code quality
npm run lint                      # ESLint check
npm run lint:fix                  # Auto-fix lint issues
npm run format                    # Prettier format
npm run type-check                # TypeScript check (no emit)
```

---

## Environment Variables

Set these in `.env` at the root or pass via CI:

```
BASE_URL=https://demowebshop.tricentis.com
ENV=dev                  # dev | qa | uat | prod
HEADLESS=true
LOG_LEVEL=info           # debug | info | warn | error
CI=true                  # enables stricter retries + forbidOnly
```

---

## What NOT to Do

- ❌ Never call `page.locator()`, `page.click()` etc. directly in test files — use page object methods
- ❌ Never hardcode URLs in tests or page objects — use `ENV` from `@config/environments`
- ❌ Never use `console.log` — use `AllureLogger`
- ❌ Never put shared/reusable logic in `tests/` — it belongs in `src/`
- ❌ Never modify `BasePage.ts` or `BaseApi.ts` for product-specific needs — extend them
- ❌ Never use relative `../../` imports — use path aliases
- ❌ Never put locators in test files — they belong in page objects

---

## Quick Reference — Where Does New Code Go?

| What you're adding | Where it goes |
|--------------------|---------------|
| New product UI pages | `src/pages/<product>/` |
| New product API client | `src/api/<product>/` |
| API data models / DTOs | `src/api/dto/<product>/` |
| Reusable utility function | `src/utils/helpers/` |
| Environment config | `src/config/environments.ts` |
| Test spec files | `tests/<product>/` |
| Static test data | `test-data/<product>/` |
| Base framework methods | `src/pages/base/BasePage.ts` or `src/api/core/baseApi.ts` |
