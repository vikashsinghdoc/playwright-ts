# Agent: Add a Utility or Shared Helper

> **Triggered when:** User wants to add a reusable utility, helper function, custom logger extension, or shared service that doesn't belong to any single product.
>
> **Read first:** `.github/copilot-instructions.md` must already be loaded. All rules defined there apply here.

---

## Step 0 — Gather Requirements (Ask Before Writing Any Code)

Before generating anything, collect the following. If anything is missing, ask the user.

1. **Utility name** — What is this helper called? (e.g. `FileHelper`, `RetryHelper`, `ApiTokenHelper`)
2. **Purpose** — What does it do in one sentence?
3. **Methods needed** — What specific functions/methods should it expose? For each, ask:
   - Method name
   - Input parameters and types
   - Return type
   - What it should do
4. **Where it will be used** — In page objects, API clients, test files, or all of the above?
5. **Dependencies** — Does it depend on any external libraries? If yes, are they already in `package.json`?

> If the user describes the problem but not the solution ("I need to generate random data"), suggest a sensible method structure and confirm with them before building.

---

## Checklist — Execute in Order

### [ ] 1. Determine the correct location

| Type of utility | Location |
|---|---|
| Data generation (strings, numbers, dates, emails) | `utils/helpers/<HelperName>.ts` |
| Date/time formatting and calculation | `utils/helpers/DateHelper.ts` (extend existing) |
| String manipulation | `utils/helpers/StringHelper.ts` (extend existing) |
| File read/write, path resolution | `utils/helpers/FileHelper.ts` (new) |
| Retry logic, polling, wait utilities | `utils/helpers/RetryHelper.ts` (new) |
| Auth token management | `utils/helpers/AuthHelper.ts` (new) |
| Custom logger extension | `utils/logger/` (extend AllureLogger or Logger) |

> **Before creating a new file**, check if the method belongs in an existing helper (`DateHelper`, `StringHelper`). Extend existing files first before creating new ones.

---

### [ ] 2. Check existing helpers to avoid duplication

**Existing `StringHelper` methods (do not duplicate):**
- `randomString(length)` — random alphanumeric string
- `randomEmail(domain?)` — unique email for test registration
- `randomNumber(min, max)` — random number in range
- `capitalize(str)` — capitalize first letter
- `toTitleCase(str)` — Title Case String

**Existing `DateHelper` methods (do not duplicate):**
- `getCurrentDate()` — `YYYY-MM-DD`
- `getCurrentTimestamp()` — Unix timestamp
- `getFormattedDate('short'|'long')`
- `addDays(n)` — Date + n days
- `getFileNameDate()` — `YYYYMMDD_HHMMSS`

If the new utility is an extension of either of these, add methods to the existing file rather than creating a new one.

---

### [ ] 3. Create the utility file

**Structure for a new helper:**

```typescript
// utils/helpers/<HelperName>.ts

/**
 * <HelperName>
 * <One-line description of what this helper does>
 */
export class <HelperName> {

  /**
   * <Method description>
   * @param <paramName> - <param description>
   * @returns <return description>
   */
  static <methodName>(<params>): <ReturnType> {
    // implementation
  }

  // add more static methods as needed
}
```

**Rules:**
- All methods are `static` — helpers are never instantiated
- All methods have JSDoc comments with `@param` and `@returns`
- No side effects in helpers — they are pure functions
- No `console.log` — use `AllureLogger` if logging is needed
- No product-specific logic — helpers must be product-agnostic

---

### [ ] 4. Export the utility from a barrel (if applicable)

If a `utils/helpers/index.ts` barrel file exists, add an export:

```typescript
export { <HelperName> } from './<HelperName>';
```

If no barrel exists, leave individual imports and note this to the user.

---

### [ ] 5. Write unit-style tests (optional but recommended for complex helpers)

If the helper has non-trivial logic, write a lightweight test file:

**File:** `tests/utils/<helperName>.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import { <HelperName> } from '@utils/helpers/<HelperName>';

test.describe('<HelperName>', () => {
  test('should <do what the method does> @regression', () => {
    const result = <HelperName>.<methodName>(<input>);
    expect(result).<assertion>;
  });
});
```

These tests do not need Allure annotations unless they are included in a full regression run.

---

### [ ] 6. Final checks before handing off

- [ ] Helper is in the correct location under `utils/helpers/` or `utils/logger/`
- [ ] All methods are `static`
- [ ] No product-specific logic in the helper
- [ ] JSDoc on every public method
- [ ] No `console.log` — `AllureLogger` only
- [ ] No duplication of existing `StringHelper` or `DateHelper` methods
- [ ] Barrel export updated (if applicable)
- [ ] If tests written: they cover both valid and invalid/edge case inputs

---

## Output Summary to User

After completing all steps, tell the user:

1. Which file was created or modified and why
2. Which methods were added and what each does (with usage example)
3. How to import and use it: `import { <HelperName> } from '@utils/helpers/<HelperName>';`
4. Any `TODO` items still needing attention