# Agent: Automate Tests for a Product

> **Triggered when:** User wants to write Playwright test specs for an existing or newly onboarded product.
>
> **Read first:** `.github/copilot-instructions.md` must already be loaded. All rules defined there apply here.
>
> **Dependency:** Page objects for this product must already exist in `pages/<productName>/`. If they don't, run the `onboard-product` agent first.

---

## Step 0 — Gather Requirements (Ask Before Writing Any Code)

Before generating any test files, collect the following. If anything is missing, ask the user. Do not assume.

1. **Product name** — Which product are these tests for? (must match the folder name in `pages/<productName>/`)
2. **Features to test** — Which features/pages need test coverage? (e.g. Login, Registration, Checkout)
3. **Test types** — Should these be `@smoke`, `@regression`, or both? Ask if not specified.
4. **Positive vs negative** — Should the tests cover only happy paths, or also negative/edge cases?
5. **Test data source** — Are credentials/test data already in `test-data/<productName>/`? If not, what values should be used?
6. **Existing page objects** — Confirm which page objects exist. If you are unsure, list the files in `pages/<productName>/` before proceeding.
7. **Authentication required?** — Do tests need a logged-in state? If yes, should login happen in `beforeEach` or via a shared fixture/storageState?

> If the user says "write all tests" without specifying features, ask which features to prioritise, or write tests for all pages found in `pages/<productName>/`.

---

## Checklist — Execute in Order

### [ ] 1. Verify page objects exist

Before writing any test, confirm:
- `pages/<productName>/` folder exists
- Required page object files are present

If page objects are missing, **stop** and tell the user to run the `onboard-product` agent first.

---

### [ ] 2. Create the test folder

```
tests/<productName>/
```

The `tests/` folder mirrors the `pages/` folder. One subfolder per product.

---

### [ ] 3. Write one spec file per feature/page

**File:** `tests/<productName>/<featureName>.spec.ts`

**Required structure for every spec file:**

```typescript
import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import AllureLogger from '@utils/logger/AllureLogger';
import <PageObject> from '@pages/<productName>/<PageObject>';
// import additional page objects as needed

test.describe('<Feature Name>', () => {
  let <pageName>: <PageObject>;

  test.beforeEach(async ({ page }) => {
    await allure.epic('<Product Name>');
    await allure.feature('<Feature Name>');

    <pageName> = new <PageObject>(page);
    await <pageName>.navigateTo();
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await <pageName>.takeScreenshot(`failure-${testInfo.title}`);
    }
  });

  // ── Tests below ───────────────────────────────────────
});
```

---

### [ ] 4. Write individual test cases

**Each test must include:**

```typescript
test('<description> @<tag>', async ({ page }) => {
  await allure.story('<Story Name>');
  await allure.severity('<critical|normal|minor|trivial|blocker>');

  AllureLogger.info('<What this test is doing>');

  // test steps using page object methods
  // assertions using expect()

  AllureLogger.info('<What was verified>');
});
```

**Severity guide:**
| Scenario | Severity |
|---|---|
| Login, checkout, core user flow | `critical` |
| Standard feature functionality | `normal` |
| UI display, navigation, labels | `minor` |
| Edge case, rarely hit path | `trivial` |
| If broken, nothing works | `blocker` |

**Tag guide:**
- `@smoke` → core happy path, must pass on every deploy
- `@regression` → full test, runs in full regression suites
- A test can have both: `'should login successfully @smoke @regression'`

---

### [ ] 5. Cover the following test scenarios (minimum)

For every page/feature, write tests in this order:

**Positive (happy path):**
- [ ] Page loads and key elements are visible
- [ ] Primary user action succeeds (e.g. login, submit, navigate)
- [ ] Correct navigation/redirect after action

**Negative (error handling):**
- [ ] Empty required fields trigger validation
- [ ] Invalid input shows correct error message
- [ ] Boundary conditions (too long, wrong format, etc.)

**Navigation:**
- [ ] Links and buttons route to correct pages
- [ ] Back navigation works as expected

---

### [ ] 6. Test data usage

If tests need data (credentials, product IDs, etc.):

```typescript
import testData from '@test-data/<productName>/users.json';

// Use as:
await loginPage.login(testData.validUser.email, testData.validUser.password);
```

Never hardcode test values inline. Always source from `@test-data/`.

If test data doesn't exist yet, note it clearly with a `TODO` comment and placeholder strings.

---

### [ ] 7. Handle authenticated test suites

If tests require login state, use one of these patterns:

**Option A — Login in `beforeEach` (simple):**
```typescript
test.beforeEach(async ({ page }) => {
  loginPage = new LoginPage(page);
  await loginPage.navigateToLogin();
  await loginPage.loginSuccessfully(testData.validUser.email, testData.validUser.password);
});
```

**Option B — `storageState` (faster, for large suites):**
Document this in a comment and flag to the user that a global setup file may be needed.

---

### [ ] 8. Final checks before handing off

- [ ] All imports use `@pages/`, `@utils/`, `@config/`, `@test-data/` aliases
- [ ] No `console.log` — only `AllureLogger`
- [ ] No hardcoded URLs or credentials
- [ ] No direct Playwright calls in test files (`page.click`, `page.fill` etc.) — only page object methods
- [ ] No locators defined in test files — all in page objects
- [ ] Every test has `allure.story()` and `allure.severity()`
- [ ] Every test has at least one `AllureLogger.info()` call
- [ ] `afterEach` has a failure screenshot block
- [ ] Tags (`@smoke`, `@regression`) are on every test
- [ ] Tests are logically grouped in `test.describe()` blocks

---

## Output Summary to User

After completing all steps, tell the user:

1. Which spec files were created and where
2. How many tests were written per file and what they cover
3. Which `TODO` items still need attention (missing locators, test data, etc.)
4. The command to run only these tests: `npx playwright test tests/<productName>/`
5. The command to run smoke tests only: `npx playwright test tests/<productName>/ --grep @smoke`