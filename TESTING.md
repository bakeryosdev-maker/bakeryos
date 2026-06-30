# Testing Guide

## Overview

The BakeryOS monorepo uses **Vitest** for unit/integration tests and **Playwright** for E2E tests.

| Layer | Tool | Location |
|---|---|---|
| Unit tests | Vitest | `apps/dashboard/src/**/*.test.ts(x)` |
| Unit tests | Vitest | `apps/web/src/**/*.test.ts` |
| Unit tests | Vitest | `packages/api/src/**/*.test.ts` |
| Unit tests | Vitest | `packages/utils/src/**/*.test.ts` |
| E2E tests | Playwright | `apps/dashboard/e2e/**/*.spec.ts` |

---

## Running Tests

```bash
# Run all tests across the monorepo
npm test

# Run dashboard unit tests only
npm run test --workspace=apps/dashboard

# Run dashboard tests in watch mode
npm run test:watch --workspace=apps/dashboard

# Run web validation tests only
npm run test --workspace=apps/web

# Run E2E tests (requires dev server running)
npm run test:e2e --workspace=apps/dashboard
```

### Test Lifecycle

Tests are configured in `turbo.json` to depend on `build`. This means `turbo test` will build all packages before running tests.

---

## Test Structure

### Unit Tests (`*.test.ts` / `*.test.tsx`)

Co-located with the source file they test:

```
src/
  lib/ai/
    agent.ts
    agent.test.ts        # AI agent unit tests
    provider.ts
    provider.test.ts     # API provider tests
  components/ui/
    skeleton.tsx
    skeleton.test.tsx    # Skeleton component tests
  test/
    setup.ts             # Vitest global setup
    mock-data.ts         # Shared mock fixtures
```

### E2E Tests (`e2e/*.spec.ts`)

Located in `apps/dashboard/e2e/`:

```
e2e/
  dashboard.spec.ts      # Page load and navigation tests
  ai-agent.spec.ts       # AI API integration tests
```

---

## Mock Data

Shared mock data is in `apps/dashboard/src/test/mock-data.ts`:

```typescript
import { mockInventoryItems, mockMovements, mockDifferences, mockStores } from '@/test/mock-data';
```

| Fixture | Description |
|---|---|
| `mockInventoryItems` | 5 inventory items across stores/categories |
| `mockMovements` | 5 stock movements (received, sold, wasted, expired, adjusted) |
| `mockDifferences` | 2 stock variances with financial impact |
| `mockStores` | 3 store entries for select dropdowns |
| `mockToast` | Mock toast notification functions |

---

## Writing Tests

### Unit Test Example

```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from './my-module';

describe('myFunction', () => {
  it('returns expected output', () => {
    expect(myFunction('input')).toBe('expected');
  });
});
```

### Component Test Example

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('renders heading', () => {
    render(<MyComponent />);
    expect(screen.getByRole('heading')).toHaveTextContent('Hello');
  });
});
```

### E2E Test Example

```typescript
import { test, expect } from '@playwright/test';

test('page loads successfully', async ({ page }) => {
  await page.goto('/my-page');
  await expect(page.locator('h1')).toBeVisible();
});
```

---

## Test Configuration

### Vitest (`vitest.config.ts`)

- **Environment**: `jsdom` for DOM-dependent tests
- **Setup file**: `src/test/setup.ts` (loads jest-dom matchers)
- **Globals**: `true` (use `describe`/`it`/`expect` without imports)

### Playwright (`playwright.config.ts`)

- **Test directory**: `e2e/`
- **Base URL**: `http://localhost:3000`
- **Browser**: Chromium (default)
- **Web server**: Auto-starts `npm run dev`

---

## Seed Data

Database seed scripts are in `apps/web/seed.sql`. These populate:

- Stores (Downtown Bakery, Mall Kiosk, Westside Warehouse)
- Employees (Manager, Baker, Cashier)
- Products (breads, pastries, cakes)
- Inventory (initial stock across stores)
- Inventory movements (received, sold)
- Cash sessions (completed shift)

Run:

```bash
psql -U postgres -d bakeryos -f apps/web/seed.sql
```

> **Note**: Seed data is optional for development. The dashboard currently uses mock data.

---

## CI Integration

The CI workflow (`.github/workflows/ci.yml`) runs:

```yaml
- run: npm run build
- run: npm test --if-present
```

Tests run after a successful build. E2E tests are gated behind `CI=true` for parallel safety.
