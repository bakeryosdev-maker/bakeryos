# `@bakeryos/database`

Database layer for BakeryOS. Manages Supabase schema definitions, migrations, seed data, and type-safe query helpers.

## Usage

```tsx
import { db, schema } from '@bakeryos/database';

// Type-safe queries
const result = await db.query.products.findMany({
  where: (products, { eq }) => eq(products.category, 'bread'),
});
```

## Structure

```
src/
├── migrations/        # SQL migration files (timestamped)
├── seeds/             # Seed data scripts
├── schemas/           # Drizzle/Zod schema definitions
│   ├── products.ts
│   ├── orders.ts
│   ├── customers.ts
│   ├── users.ts
│   └── ...
└── index.ts           # Public exports
```

## Commands

```bash
# Generate types from Supabase
npm run db:types

# Run migrations
npm run db:migrate

# Seed data
npm run db:seed

# Reset database
npm run db:reset
```
