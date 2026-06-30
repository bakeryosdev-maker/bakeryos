export const env = {
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',

  // Server-side only
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',

  // App
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME ?? 'BakeryOS',
} as const;

type EnvKey = keyof typeof env;

const publicKeys: EnvKey[] = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_APP_URL',
  'NEXT_PUBLIC_APP_NAME',
];

const serverKeys: EnvKey[] = [
  'SUPABASE_SERVICE_ROLE_KEY',
];

export function validateEnv(): { ok: true } | { ok: false; missing: string[] } {
  const missing: string[] = [];

  for (const key of publicKeys) {
    if (!env[key]) missing.push(key);
  }

  if (missing.length > 0) {
    return { ok: false, missing };
  }

  return { ok: true };
}

export function isServer(): boolean {
  return typeof window === 'undefined';
}

export function ensureEnv(): void {
  const result = validateEnv();
  if (!result.ok) {
    throw new Error(
      `Missing required environment variables:\n${result.missing
        .map((k) => `  - ${k}`)
        .join('\n')}\n\nCheck your .env file.`,
    );
  }
}
