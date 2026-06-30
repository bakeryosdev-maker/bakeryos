# `@bakeryos/api`

API client library for BakeryOS. Provides typed HTTP client wrappers for internal and external API communication.

## Usage

```tsx
import { api } from '@bakeryos/api';

const products = await api.products.list({ category: 'bread' });
const order = await api.orders.create({ items: [...], total: 29.99 });
```

## Architecture

```
src/
├── client/          # HTTP client (fetch/axios wrapper)
│   ├── http.ts      # Base HTTP client with interceptors
│   └── errors.ts    # Typed error classes
├── endpoints/       # API endpoint modules
│   ├── products.ts
│   ├── orders.ts
│   ├── customers.ts
│   └── ...
└── index.ts         # Public API exports
```

## Features

- Automatic token refresh via Supabase session
- Request/response type safety
- Error normalization and handling
- Request cancellation support
- Configurable base URL and timeouts

## Development

```bash
npm run build
npm run test
npm run lint
```
