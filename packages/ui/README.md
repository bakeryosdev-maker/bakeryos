# `@bakeryos/ui`

Shared UI component library for BakeryOS. Built with React, TypeScript, and Tailwind CSS.

## Usage

```tsx
import { Button, Card, Input } from '@bakeryos/ui';

export default function Page() {
  return (
    <Card>
      <Input placeholder="Email" />
      <Button variant="primary">Submit</Button>
    </Card>
  );
}
```

## Components

| Component   | Status | Description                |
| ----------- | ------ | -------------------------- |
| `Button`    | ❌     | Variants: primary, secondary, ghost, danger |
| `Card`      | ❌     | Container with header, body, footer slots |
| `Input`     | ❌     | Form input with label, error, helper text |
| `Badge`     | ❌     | Status and notification badges |
| `Modal`     | ❌     | Dialog with backdrop, keyboard dismiss |
| `Select`    | ❌     | Dropdown select with search |
| `Table`     | ❌     | Data table with sort, filter, pagination |
| `Toast`     | ❌     | Toast notification system |

## Design Principles

- Accessible (WCAG 2.1 AA)
- Server-component compatible where possible
- Tree-shakeable exports
- Consistent spacing, typography, color tokens

## Development

```bash
# Build the library
npm run build

# Run tests
npm run test

# Lint
npm run lint
```
