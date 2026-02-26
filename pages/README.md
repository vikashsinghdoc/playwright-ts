# Pages Directory

This directory contains Page Object Models (POM).

## Structure

- `base/` - Base page classes with reusable methods
- `modules/` - Specific page objects for your application

## Example

```typescript
import BasePage from '../base/BasePage';

export default class MyPage extends BasePage {
  // Your page object implementation
}
```
