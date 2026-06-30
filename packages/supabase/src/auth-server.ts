import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@bakeryos/types';

export function createServerAuthApi(supabase: SupabaseClient<Database>) {
  return {
    async getUser() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return null;
      return data.user;
    },

    async getSession() {
      const { data, error } = await supabase.auth.getSession();
      if (error) return null;
      return data.session;
    },

    async requireUser() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        throw new Error('Unauthorized');
      }
      return data.user;
    },

    async requireSession() {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session) {
        throw new Error('Unauthorized');
      }
      return data.session;
    },
  };
}
