'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { getAuthErrorMessage } from '@/lib/supabase/auth-errors';
import { handleRememberMe } from '@/lib/supabase/session';
import { useSupabase } from '@/providers/supabase-provider';

type AuthState = {
  loading: boolean;
  error: string | null;
  success: string | null;
};

type OAuthProvider = 'google' | 'github';

export function useAuth() {
  const [state, setState] = useState<AuthState>({ loading: false, error: null, success: null });
  const { supabase } = useSupabase();
  const router = useRouter();

  const clearMessages = useCallback(() => {
    setState((prev) => ({ ...prev, error: null, success: null }));
  }, []);

  const setError = useCallback((error: unknown) => {
    setState({ loading: false, error: getAuthErrorMessage(error), success: null });
  }, []);

  const setSuccess = useCallback((message: string) => {
    setState({ loading: false, error: null, success: message });
  }, []);

  const signIn = useCallback(async (email: string, password: string, rememberMe = false) => {
    setState({ loading: true, error: null, success: null });
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      handleRememberMe(email, rememberMe);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Session could not be established');
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [supabase, router, setError]);

  const signUp = useCallback(async (email: string, password: string, name?: string) => {
    setState({ loading: true, error: null, success: null });
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });
      if (error) throw error;
      setSuccess('Check your email to confirm your account.');
    } catch (err) {
      setError(err);
      throw err;
    }
  }, [supabase, setError, setSuccess]);

  const signOut = useCallback(async () => {
    setState({ loading: true, error: null, success: null });
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      handleRememberMe('', false);
      router.push('/login');
      router.refresh();
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [supabase, router, setError]);

  const signInWithOAuth = useCallback(async (provider: OAuthProvider) => {
    setState({ loading: true, error: null, success: null });
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err) {
      setError(err);
      throw err;
    }
  }, [supabase, setError]);

  const resetPassword = useCallback(async (email: string) => {
    setState({ loading: true, error: null, success: null });
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/api/auth/callback?redirect_to=/update-password`,
      });
      if (error) throw error;
      setSuccess('Check your email for the reset link.');
    } catch (err) {
      setError(err);
      throw err;
    }
  }, [supabase, setError, setSuccess]);

  const updatePassword = useCallback(async (password: string) => {
    setState({ loading: true, error: null, success: null });
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setSuccess('Password updated successfully.');
      setTimeout(() => router.push('/login'), 2000);
    } catch (err) {
      setError(err);
      throw err;
    }
  }, [supabase, setError, setSuccess, router]);

  return {
    ...state,
    clearMessages,
    signIn,
    signUp,
    signOut,
    signInWithOAuth,
    resetPassword,
    updatePassword,
  };
}
