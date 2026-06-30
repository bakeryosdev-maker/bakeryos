import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@bakeryos/types';

export type ConnectionTestResult = {
  success: boolean;
  latency: number;
  auth: boolean;
  error?: string;
  details?: Record<string, unknown>;
};

export type StorageTestResult = {
  bucketAccess: Record<string, boolean>;
};

export async function testConnection(
  supabase: SupabaseClient<Database>,
): Promise<ConnectionTestResult> {
  const start = performance.now();

  try {
    const { error: healthError } = await supabase
      .from('_health_test')
      .select('*')
      .limit(1)
      .maybeSingle();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    const latency = Math.round(performance.now() - start);

    const result: ConnectionTestResult = {
      success: true,
      latency,
      auth: !!user && !authError,
      details: {
        user: user ? { id: user.id, email: user.email } : null,
      },
    };

    if (healthError && healthError.code !== '42P01') {
      result.success = false;
      result.error = healthError.message;
    }

    return result;
  } catch (err) {
    const latency = Math.round(performance.now() - start);
    return {
      success: false,
      latency,
      auth: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}

export async function testStorageBuckets(
  supabase: SupabaseClient<Database>,
  buckets: string[],
): Promise<StorageTestResult> {
  const bucketAccess: Record<string, boolean> = {};

  for (const bucket of buckets) {
    try {
      const { data, error } = await supabase.storage.getBucket(bucket);
      bucketAccess[bucket] = !!data && !error;
    } catch {
      bucketAccess[bucket] = false;
    }
  }

  return { bucketAccess };
}

export async function runAllTests(
  supabase: SupabaseClient<Database>,
  buckets: string[] = [],
) {
  const connection = await testConnection(supabase);
  const storage = buckets.length > 0 ? await testStorageBuckets(supabase, buckets) : null;

  return {
    timestamp: new Date().toISOString(),
    connection,
    storage,
    healthy: connection.success,
  };
}
