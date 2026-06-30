import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@bakeryos/types';

export type SignInWithPasswordParams = {
  email: string;
  password: string;
};

export type SignInWithOAuthParams = {
  provider: 'google' | 'github' | 'apple' | 'facebook';
  redirectTo?: string;
};

export type SignUpParams = {
  email: string;
  password: string;
  metadata?: Record<string, unknown>;
};

export type ResetPasswordParams = {
  email: string;
  redirectTo?: string;
};

export type UpdatePasswordParams = {
  password: string;
};

export function createAuthApi(supabase: SupabaseClient<Database>) {
  return {
    async signInWithPassword({ email, password }: SignInWithPasswordParams) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return data;
    },

    async signInWithOAuth({ provider, redirectTo }: SignInWithOAuthParams) {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });
      if (error) throw error;
      return data;
    },

    async signUp({ email, password, metadata }: SignUpParams) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: metadata },
      });
      if (error) throw error;
      return data;
    },

    async signOut() {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },

    async resetPassword({ email, redirectTo }: ResetPasswordParams) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      if (error) throw error;
    },

    async updatePassword({ password }: UpdatePasswordParams) {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    },

    async getUser() {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    },

    async getSession() {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      return data.session;
    },
  };
}
