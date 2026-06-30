# `@bakeryos/supabase`

Supabase client configuration and utilities for BakeryOS. Provides browser, server, and middleware clients with consistent configuration.

## Usage

```tsx
// Browser client
import { createBrowserClient } from '@bakeryos/supabase/client';
const supabase = createBrowserClient();

// Server client
import { createServerClient } from '@bakeryos/supabase/server';
const supabase = createServerClient();

// Middleware
import { updateSession } from '@bakeryos/supabase/middleware';
export async function middleware(request: NextRequest) {
  return await updateSession(request);
}
```

## Structure

```
src/
├── client.ts       # Browser-side Supabase client
├── server.ts       # Server-side Supabase client (cookies)
├── middleware.ts   # Next.js edge middleware helper
├── admin.ts        # Service-role admin client
└── index.ts        # Public exports
```

## Environment Variables

| Variable                          | Required | Description            |
| --------------------------------- | -------- | ---------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`        | Yes      | Supabase project URL   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Yes      | Anon/publishable key   |
| `SUPABASE_SERVICE_ROLE_KEY`       | Server   | Admin service role key |

## Development

```bash
npm run build
npm run lint
```
