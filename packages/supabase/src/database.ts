import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@bakeryos/types';

export type QueryOptions = {
  count?: 'exact' | 'planned' | 'estimated';
  head?: boolean;
};

export type PaginationParams = {
  page: number;
  pageSize: number;
};

export type PaginatedResult<T> = {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export function createDatabaseApi(supabase: SupabaseClient<Database>) {
  return {
    async healthCheck() {
      const { data, error } = await supabase.from('_health').select('*').limit(1).maybeSingle();
      if (error && error.code !== '42P01') throw error;
      return { connected: true };
    },

    async paginate<T>(
      query: ReturnType<SupabaseClient<Database>['from']>,
      { page, pageSize }: PaginationParams,
    ): Promise<PaginatedResult<T>> {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error, count } = await query
        .select('*', { count: 'exact' })
        .range(from, to);

      if (error) throw error;

      return {
        data: (data ?? []) as T[],
        count: count ?? 0,
        page,
        pageSize,
        totalPages: Math.ceil((count ?? 0) / pageSize),
      };
    },

    withTransaction<T>(callback: (supabase: SupabaseClient<Database>) => Promise<T>): Promise<T> {
      return callback(supabase);
    },
  };
}
