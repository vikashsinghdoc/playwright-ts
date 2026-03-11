# Agent: Add or Extend an API Client

> **Triggered when:** User wants to add a new API client, extend an existing one, or write API test specs for a product.
>
> **Read first:** `.github/copilot-instructions.md` must already be loaded. All rules defined there apply here.

---

## Step 0 — Gather Requirements (Ask Before Writing Any Code)

Before generating any files, collect the following. If anything is missing, ask the user. Do not proceed with assumptions.

1. **Product name** — Which product is this API client for? (becomes the folder name, e.g. `restful-booker`, `paymentsapi`)
2. **Base URL** — What is the base URL for this API? (e.g. `https://api.myproduct.com`)
3. **Endpoints** — Which endpoints need to be implemented? For each, ask:
   - HTTP method (GET, POST, PATCH, DELETE)
   - Path (e.g. `/booking/:id`)
   - Request body shape (if POST/PATCH)
   - Response body shape
4. **Authentication** — Does the API require auth? If yes:
   - What type? (Bearer token, Basic auth, API key, cookie)
   - Where is the token/key stored? (`.env`, test-data, obtained via a login endpoint?)
5. **DTOs** — Are request/response shapes already defined? If not, ask the user to describe the shape or provide a sample JSON payload.
6. **Tests needed?** — Should API test specs be written alongside the client, or just the client itself?

> If the user says "just the client" without specifying endpoints, ask them to list at least the endpoint names and methods so nothing is missed.

---

## Checklist — Execute in Order

### [ ] 1. Create the DTO files

**Folder:** `api/dto/<productName>/`

Create one DTO file per resource. Every DTO is a TypeScript `interface`, not a `class`.

```typescript
// api/dto/<productName>/<resource>.dto.ts
export interface <Resource> {
  id?: string;              // optional if returned only by server
  fieldName: string;
  numericField: number;
  booleanField: boolean;
  nestedObject?: <NestedType>;
}
```

Create a barrel export file:

```typescript
// api/dto/<productName>/index.ts
export type { <Resource> } from './<resource>.dto';
export type { <AnotherResource> } from './<anotherResource>.dto';
```

**Rules:**
- Use `interface`, not `type` or `class`
- Mark server-generated fields (e.g. `id`) as optional with `?`
- Nest DTOs where appropriate rather than flattening everything

---

### [ ] 2. Register the API base URL in environments.ts

**File:** `config/environments.ts`

Add an entry:

```typescript
<PRODUCT_API>_URL: process.env.<PRODUCT_API>_URL || '<default-api-base-url>',
```

Import in the client: `import { ENV } from '@config/environments';`

---

### [ ] 3. Create the API client

**File:** `api/client/<productName>/<ProductName>Client.ts`

```typescript
import { BaseApi } from '@api/core/baseApi';
import { ENV } from '@config/environments';
import { <Resource>, <AnotherResource> } from 'api/dto/<productName>';

export class <ProductName>Client extends BaseApi {
  private readonly baseUrl = ENV.<PRODUCT_API>_URL;

  // ── GET ────────────────────────────────────────────────
  async get<Resource>(id: string): Promise<<Resource>> {
    return this.get<Resource>(`${this.baseUrl}/<endpoint>/${id}`);
  }

  // ── POST ───────────────────────────────────────────────
  async create<Resource>(payload: <Resource>): Promise<<Resource>> {
    return this.post<Resource>(`${this.baseUrl}/<endpoint>`, payload);
  }

  // ── PATCH ──────────────────────────────────────────────
  async update<Resource>(id: string, payload: Partial<<Resource>>): Promise<<Resource>> {
    return this.patch<Resource>(`${this.baseUrl}/<endpoint>/${id}`, payload);
  }

  // ── DELETE ─────────────────────────────────────────────
  async delete<Resource>(id: string): Promise<void> {
    return this.delete<void>(`${this.baseUrl}/<endpoint>/${id}`);
  }
}
```

**Rules:**
- Extend `BaseApi` — never call `request.get()` / `request.post()` directly in the client
- All base URL values come from `ENV` — never hardcoded strings
- Method names should be descriptive and business-level (`createBooking`, not `postData`)
- Return typed responses using the DTOs — never `any`
- If the API requires auth headers, pass them as the `headers` argument to the base methods

---

### [ ] 4. Handle authentication (if required)

**Option A — Static token from ENV:**
```typescript
private readonly headers = {
  Authorization: `Bearer ${ENV.<PRODUCT>_TOKEN}`,
  Accept: 'application/json',
};

async getResource(id: string): Promise<Resource> {
  return this.get<Resource>(`${this.baseUrl}/resource/${id}`, this.headers);
}
```

**Option B — Token obtained via login endpoint:**
Create a helper method `authenticate()` in the client that calls the auth endpoint and stores the token. Document this clearly for the user.

**Option C — Cookie/session based:**
Note that this requires the Playwright `request` context to carry cookies. Add a comment explaining this to the user.

---

### [ ] 5. Write API test specs (if requested)

**File:** `tests/<productName>/<resource>.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import { <ProductName>Client } from 'api/client/<productName>/<ProductName>Client';
import { <Resource> } from 'api/dto/<productName>';
import AllureLogger from '@utils/logger/AllureLogger';
import { allure } from 'allure-playwright';

test.describe('<Resource> API', () => {
  let client: <ProductName>Client;

  test.beforeEach(async ({ request }) => {
    await allure.epic('<Product Name>');
    await allure.feature('<Resource> API');
    client = new <ProductName>Client(request);
  });

  test('GET — should return valid <resource> by ID @api @smoke', async () => {
    await allure.story('Retrieve <Resource>');
    await allure.severity('critical');

    AllureLogger.info('Fetching <resource> by ID');

    const result = await client.get<Resource>('<test-id>');

    expect(result).toBeDefined();
    expect(result.<field>).toBeTruthy();

    AllureLogger.attachJSON('<Resource> Response', result);
    AllureLogger.info('<Resource> retrieved successfully');
  });

  test('POST — should create a new <resource> @api @regression', async () => {
    await allure.story('Create <Resource>');
    await allure.severity('critical');

    const payload: <Resource> = {
      // TODO: populate with valid test payload
    };

    AllureLogger.info('Creating new <resource>');
    AllureLogger.attachJSON('Request Payload', payload);

    const result = await client.create<Resource>(payload);

    expect(result).toBeDefined();
    // TODO: add specific field assertions

    AllureLogger.attachJSON('Create Response', result);
    AllureLogger.info('<Resource> created successfully');
  });
});
```

**Ensure every API test has:**
- `allure.epic`, `allure.feature`, `allure.story`, `allure.severity`
- `AllureLogger.info()` before and after the API call
- `AllureLogger.attachJSON()` for both request payload and response
- Typed assertions — never just `expect(result).toBeDefined()` alone; assert specific fields

---

### [ ] 6. Final checks before handing off

- [ ] All DTOs are `interface` types, not classes
- [ ] All base URL values come from `ENV` in `config/environments.ts`
- [ ] `environments.ts` updated with new URL entry
- [ ] API client extends `BaseApi` — no direct `request.*` calls in client methods
- [ ] No `any` return types — all responses are typed with DTOs
- [ ] Auth headers handled correctly and not hardcoded
- [ ] No `console.log` — only `AllureLogger`
- [ ] All imports use aliases (`@utils/`, `@config/`) where available
- [ ] If tests were written: every test has Allure annotations, tags, and JSON attachments
- [ ] `TODO` comments placed anywhere real values are still needed

---

## Output Summary to User

After completing all steps, tell the user:

1. Which DTO files were created and their structure
2. Which client methods were implemented and what each does
3. Which test files were created (if applicable)
4. Which `TODO` items still need their attention
5. Whether `environments.ts` was updated and which env var to set in `.env`
6. The command to run API tests: `npx playwright test tests/<productName>/ --grep @api`