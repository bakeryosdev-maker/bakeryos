// Supabase project configuration
// This file centralizes all Supabase-related settings.

export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',

  // Storage buckets
  buckets: {
    avatars: 'avatars',
    products: 'product-images',
    documents: 'documents',
    backups: 'backups',
  } as const,

  // Realtime channels
  channels: {
    orders: 'orders',
    inventory: 'inventory',
    presence: 'online-users',
  } as const,

  // Auth
  auth: {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/api/auth/callback`,
    passwordMinLength: 6,
    sessionMaxAge: 60 * 60 * 24 * 7, // 7 days
  },

  // Database
  db: {
    schema: 'public',
    maxRetries: 3,
    retryDelay: 1000,
  },
} as const;

export type BucketName = keyof typeof supabaseConfig.buckets;
export type ChannelName = keyof typeof supabaseConfig.channels;
