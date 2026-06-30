# `@bakeryos/types`

Shared TypeScript type definitions for BakeryOS. Used across all apps and packages to ensure type consistency.

## Usage

```tsx
import type { Product, Order, Customer, UserRole } from '@bakeryos/types';

const product: Product = {
  id: 'abc-123',
  name: 'Sourdough Bread',
  price: 5.99,
  category: 'bread',
  role: 'admin',
};
```

## Domains

| Domain       | Key Types                                    |
| ------------ | -------------------------------------------- |
| Products     | `Product`, `ProductCategory`, `InventoryItem` |
| Orders       | `Order`, `OrderItem`, `OrderStatus`           |
| Customers    | `Customer`, `CustomerAddress`, `CustomerGroup` |
| Employees    | `Employee`, `EmployeeRole`, `Shift`           |
| Stores       | `Store`, `StoreHours`, `StoreSettings`        |
| Suppliers    | `Supplier`, `SupplierOrder`, `SupplierContract` |
| Recipes      | `Recipe`, `RecipeIngredient`, `RecipeStep`    |
| Auth         | `User`, `UserRole`, `Session`, `Permissions`  |
| Analytics    | `Metric`, `Report`, `Dashboard`               |

## Conventions

- Types use `interface` for objects, `type` for unions/primitives
- All IDs are branded `string` types
- Date fields use `string` (ISO 8601) for serialization, `Date` in runtime
- Enums are `const` objects with corresponding union types

## Scripts

```bash
# Generate Supabase database types
npm run gen:supabase

# Type-check all packages
npm run typecheck
```
