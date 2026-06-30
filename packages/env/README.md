# `@bakeryos/env`

Centralized environment variable configuration and validation for BakeryOS.

## Usage

```tsx
import { env, validateEnv, ensureEnv } from '@bakeryos/env';

// Read typed env vars
console.log(env.NEXT_PUBLIC_SUPABASE_URL);

// Validate on startup
ensureEnv();
```

## Variables

| Variable                          | Required | Scope  | Description              |
| --------------------------------- | -------- | ------ | ------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`        | Yes      | Public | Supabase project URL     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Yes      | Public | Anon/publishable key     |
| `SUPABASE_SERVICE_ROLE_KEY`       | No       | Server | Admin service role key   |
| `NEXT_PUBLIC_APP_URL`             | Yes      | Public | Canonical app URL        |
| `NEXT_PUBLIC_APP_NAME`            | Yes      | Public | Application display name |
