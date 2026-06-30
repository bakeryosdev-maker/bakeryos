# `@bakeryos/utils`

Shared utility functions and helpers for BakeryOS. Pure functions with no side effects or framework dependencies.

## Usage

```tsx
import { cn, formatCurrency, slugify, debounce } from '@bakeryos/utils';

cn('px-4 py-2', isActive && 'bg-blue-500');
formatCurrency(5.99); // "$5.99"
slugify('Sourdough Bread'); // "sourdough-bread"
const search = debounce((q) => api.search(q), 300);
```

## Modules

| Module             | Description                              |
| ------------------ | ---------------------------------------- |
| `cn`               | Class name merger (clsx + tailwind-merge) |
| `format`           | Currency, date, percentage formatters     |
| `string`           | Slugify, truncate, capitalize, pluralize  |
| `number`           | Clamp, round, random, range helpers       |
| `date`             | Date arithmetic, formatting, parsing      |
| `array`            | Group, sort, unique, chunk, shuffle       |
| `object`           | Pick, omit, deepClone, deepMerge          |
| `async`            | Debounce, throttle, retry, delay          |
| `validation`       | Email, phone, URL, postal code validators |
| `constants`        | App-wide constants (limits, defaults)    |

## Principles

- Zero external dependencies (except `clsx`/`tailwind-merge` for `cn`)
- Fully tree-shakeable
- Immutable by default
- Fully tested (100% coverage target)

## Development

```bash
npm run build
npm run test
npm run lint
```
