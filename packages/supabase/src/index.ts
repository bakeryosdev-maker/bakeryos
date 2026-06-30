// Client factories
export { createClient as createBrowserClient } from './client';
export { createClient as createServerClient } from './server';
export { updateSession } from './middleware';
export { createAdminClient } from './admin';

// Feature APIs
export { createAuthApi } from './auth';
export { createServerAuthApi } from './auth-server';
export { createStorageApi } from './storage';
export { createRealtimeApi } from './realtime';
export { createDatabaseApi } from './database';

// Testing
export { testConnection, testStorageBuckets, runAllTests } from './test';

// Types
export type {
  SignInWithPasswordParams,
  SignInWithOAuthParams,
  SignUpParams,
  ResetPasswordParams,
  UpdatePasswordParams,
} from './auth';

export type {
  UploadOptions,
  DownloadOptions,
  ListOptions,
  DeleteOptions,
  CreateBucketOptions,
} from './storage';

export type {
  ChannelConfig,
  PostgresChangesConfig,
  PresenceConfig,
  BroadcastConfig,
} from './realtime';

export type {
  QueryOptions,
  PaginationParams,
  PaginatedResult,
} from './database';

export type {
  ConnectionTestResult,
  StorageTestResult,
} from './test';
