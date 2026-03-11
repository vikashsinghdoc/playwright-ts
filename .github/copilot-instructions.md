# Copilot Master Instructions — Playwright TypeScript Automation Framework

## What This Repo Is

An enterprise-grade **Playwright + TypeScript** test automation framework supporting multiple products under a single codebase. It handles UI testing, API testing, and is structured so onboarding a new product never touches core framework code.

**Tech stack:** Playwright Test · TypeScript · Allure Reporting · Winston Logging · dotenv

---

## How to Use These Instructions

Before doing anything, read this file fully. Then, based on what the user is asking, load the relevant agent file(s) from `.github/agents/` and follow them completely.

### Agent Routing Table

| If the user asks to...                                          | Load this agent                          |
|-----------------------------------------------------------------|------------------------------------------|
| Add / onboard a new product (pages, structure, config)         | `.github/agents/onboard-product.md`      |
| Write / generate test specs for a product                       | `.github/agents/automate-tests.md`       |
| Add or extend an API client for a product                       | `.github/agents/api-client.md`           |
| Add a utility, helper, or shared service                        | `.github/agents/add-utility.md`          |
| Do both onboarding AND test automation for a new product        | Load **both** `onboard-product.md` + `automate-tests.md` in order |
| Do onboarding AND add an API client                             | Load **both** `onboard-product.md` + `api-client.md` in order     |

> If a request spans multiple agents, complete each agent's checklist fully before starting the next.

---

## Non-Negotiable Framework Rules (Apply in Every Agent)

These rules are absolute. Any generated code must comply with all of them:

1. **Never call Playwright directly in test files** — always use `BasePage` methods
2. **Never hardcode URLs** — always use `ENV` from `config/environments.ts`
3. **Never use `console.log`** — always use `AllureLogger`
4. **Never use relative `../../` imports** — always use path aliases (`@pages/*`, `@utils/*`, `@config/*`, `@tests/*`, `@test-data/*`)
5. **Never modify `BasePage.ts` or `BaseApi.ts`** for product-specific needs — extend them
6. **Never put locators in test files** — they belong in page objects only
7. **Never put shared/reusable logic in `tests/`** — it belongs in the relevant `src/` folder

---

## Project Structure (Reference)

```
root/
├── .github/
│   ├── copilot-instructions.md   ← YOU ARE HERE
│   └── agents/
│       ├── onboard-product.md
│       ├── automate-tests.md
│       ├── api-client.md
│       └── add-utility.md
│
├── pages/
│   ├── base/BasePage.ts          ← NEVER modify directly
│   └── <product>/                ← one folder per product
│
├── api/
│   ├── core/baseApi.ts           ← NEVER modify directly
│   ├── client/<product>/         ← one folder per product
│   └── dto/<product>/            ← typed DTOs per product
│
├── tests/
│   └── <product>/                ← mirrors pages/<product>/
│
├── utils/
│   ├── helpers/DateHelper.ts
│   ├── helpers/StringHelper.ts
│   └── logger/AllureLogger.ts    ← always use this, never console.log
│
├── config/
│   └── environments.ts           ← single source of truth for env config
│
├── test-data/
│   └── <product>/                ← JSON fixture files per product
│
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

---

## Path Aliases (tsconfig.json)

| Alias           | Resolves to       |
|-----------------|-------------------|
| `@pages/*`      | `pages/*`         |
| `@utils/*`      | `utils/*`         |
| `@config/*`     | `config/*`        |
| `@tests/*`      | `tests/*`         |
| `@test-data/*`  | `test-data/*`     |

---

## Naming Conventions

| Item               | Convention                    | Example                  |
|--------------------|-------------------------------|--------------------------|
| Page object files  | PascalCase + `Page` suffix    | `LoginPage.ts`           |
| API client files   | PascalCase + `Client` suffix  | `BookingClient.ts`       |
| DTO files          | camelCase + `.dto.ts`         | `booking.dto.ts`         |
| Test files         | camelCase + `.spec.ts`        | `login.spec.ts`          |
| Test data files    | camelCase + `.json`           | `users.json`             |
| Locators in pages  | `readonly` camelCase          | `readonly loginButton`   |
| Helper classes     | PascalCase + `Helper` suffix  | `StringHelper.ts`        |

---

## Test Tag Conventions

| Tag           | When to use                             |
|---------------|-----------------------------------------|
| `@smoke`      | Critical path — runs on every deploy    |
| `@regression` | Full regression suite                   |
| `@api`        | API-only tests                          |
| `@ui`         | UI-only tests                           |

Tags go at the **end** of the test name string: `'should login successfully @smoke'`

---

## Allure Annotations (Required in Every Test)

```typescript
await allure.epic('Product / Domain');
await allure.feature('Feature being tested');
await allure.story('Specific user story');
await allure.severity('critical' | 'normal' | 'minor' | 'trivial' | 'blocker');
```

---

## AllureLogger API (Use Instead of console.log)

```typescript
AllureLogger.info('message')
AllureLogger.error('message', error?)
AllureLogger.warn('message')
AllureLogger.debug('message')
AllureLogger.step('Step name', async () => { ... })
AllureLogger.attachJSON('name', data)
AllureLogger.attachText('name', text)
```

---

## Running Tests

```bash
npm test                                      # All tests
npm run test:chrome                           # Chromium only
npx playwright test --grep @smoke             # Smoke tests
npx playwright test tests/<product>/          # Single product
npm run allure:generate && npm run allure:open # Allure report
```