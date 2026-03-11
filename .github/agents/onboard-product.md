# Agent: Onboard a New Product

> **Triggered when:** User wants to add a new product to the framework — creating page objects, folder structure, environment config, and test data scaffolding.
>
> **Read first:** `.github/copilot-instructions.md` must already be loaded. All rules defined there apply here.

---

## Step 0 — Gather Requirements (Ask Before Writing Any Code)

Before generating any files, you MUST collect the following information. If any item is missing from the user's request, ask for it. Do not assume or skip.

Ask the user:

1. **Product name** — What is the product called? (This becomes the folder name, e.g. `demowebshop`, `adminportal`, `checkoutservice`)
2. **Base URL** — What is the base URL for this product? (e.g. `https://myapp.com`)
3. **Pages to create** — Which pages/screens need page objects? (e.g. Login, Dashboard, Checkout). If not listed, ask.
4. **Locators** — For each page, do you have the HTML locators (IDs, CSS selectors, roles)? If not, state that placeholder locators will be used and must be replaced before running tests.
5. **Authentication** — Does this product require login? If yes, what are the credentials or how are they stored? (`.env` vars, `test-data`, fixture?)
6. **Test data** — Is there any static test data needed (users, products, IDs)? Should a `test-data/<product>/` JSON file be created?
7. **Environment variables** — Are there any product-specific env vars beyond `BASE_URL`? (e.g. `ADMIN_URL`, `API_KEY`)

> If the user says "just scaffold it" or "use placeholders", proceed with clearly marked `TODO` comments in all placeholder areas.

---

## Checklist — Execute in Order

Work through every item. Do not skip steps. Check off each one as you complete it.

### [ ] 1. Create the page folder

```
pages/<productName>/
```

One folder per product. Never add product files into `pages/base/`.

---

### [ ] 2. Create a page object for each identified page

**File:** `pages/<productName>/<PageName>Page.ts`

**Required structure for every page object:**

```typescript
import { Page, Locator } from '@playwright/test';
import BasePage from '@pages/base/BasePage';
import AllureLogger from '@utils/logger/AllureLogger';

export default class <PageName>Page extends BasePage {
  // ── Locators ──────────────────────────────────────────
  readonly <locatorName>: Locator;

  constructor(page: Page) {
    super(page);
    this.<locatorName> = page.locator('<selector>'); // TODO: confirm selector
  }

  // ── Navigation ────────────────────────────────────────
  async navigateTo(): Promise<void> {
    await this.navigate('/<path>');
    await this.waitForPageLoad();
    AllureLogger.info('Navigated to <PageName>');
  }

  // ── Actions ───────────────────────────────────────────
  async <actionName>(): Promise<void> {
    await AllureLogger.step('<Step description>', async () => {
      await this.<basepageMethod>(...);
      AllureLogger.info('<Action confirmed>');
    });
  }
}
```

**Rules:**
- All locators are `readonly` class properties — never inline in methods
- All actions wrap logic in `AllureLogger.step()`
- Always use `BasePage` methods (`this.click`, `this.fill`, etc.) — never call `page.click()` directly
- Use `@pages/` and `@utils/` aliases — never relative paths

---

### [ ] 3. Register the product's base URL in environments.ts

**File:** `config/environments.ts`

Add an entry for the new product:

```typescript
<PRODUCT_NAME>_URL: process.env.<PRODUCT_NAME>_URL || '<default-base-url>',
```

Also add the corresponding variable to `.env.example` or document it clearly with a comment.

---

### [ ] 4. Update BasePage constructor reference if new URL is needed

Page objects for this product should read from `ENV.<PRODUCT_NAME>_URL`. If the existing `this.baseURL` from `BasePage` is already set via `BASE_URL`, confirm whether the product uses a different base URL. If it does:

- Pass the URL explicitly in `navigate()` calls using `ENV.<PRODUCT_NAME>_URL`
- Import: `import { ENV } from '@config/environments';`

---

### [ ] 5. Create test data file (if needed)

**File:** `test-data/<productName>/users.json` (or appropriate name)

```json
{
  "validUser": {
    "email": "user@example.com",
    "password": "Password@123"
  },
  "adminUser": {
    "email": "admin@example.com",
    "password": "Admin@123"
  }
}
```

If the user has not provided test data values, use clearly labelled placeholder values and add a `// TODO` note.

---

### [ ] 6. Create a placeholder index barrel (optional but recommended)

**File:** `pages/<productName>/index.ts`

```typescript
export { default as LoginPage } from './<LoginPage>';
export { default as HomePage } from './<HomePage>';
// add more as needed
```

This makes imports cleaner in test files.

---

### [ ] 7. Verify folder structure is correct

After creating all files, confirm the structure looks like this:

```
pages/
└── <productName>/
    ├── index.ts
    ├── LoginPage.ts
    ├── HomePage.ts
    └── <OtherPage>Page.ts

test-data/
└── <productName>/
    └── users.json

config/
└── environments.ts   ← updated with new URL entry
```

---

### [ ] 8. Final checks before handing off

- [ ] All imports use path aliases (`@pages/`, `@utils/`, `@config/`)
- [ ] No `console.log` anywhere — only `AllureLogger`
- [ ] No hardcoded URLs — all from `ENV`
- [ ] All locators are `readonly` class properties
- [ ] All `TODO` markers are present where real selectors/data are needed
- [ ] `environments.ts` has been updated
- [ ] No changes made to `BasePage.ts`

---

## Output Summary to User

After completing all steps, tell the user:

1. Which files were created and where
2. Which `TODO` items need their attention (locators, credentials, env vars)
3. Whether they should now run the `automate-tests` agent to write tests for this product