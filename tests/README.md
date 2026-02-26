# Tests Directory

This directory contains all test files.

## Naming Convention

- Use `.spec.ts` extension for test files
- Group tests by feature/module

## Example

```typescript
import { test } from '@playwright/test';

test.describe('My Feature', () => {
  test('should do something', async ({ page }) => {
    // test code
  });
});
```
