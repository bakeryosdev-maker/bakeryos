'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSupabase } from '@/providers/supabase-provider';

type AuthState = {
  loading: boolean;
  error: string | null;
};

const authErrorMessages: Record<string, string> = {
  'Invalid login credentials': 'Invalid email or password. Please try again.',
  'Email not confirmed': 'Please confirm your email address before signing in.',
  'User already registered': 'An account with this email already exists.',
  'Password should be at least 6 characters': 'Password must be at least 6 characters.',
  'Invalid email': 'Please enter a valid email address.',
  'Rate limit exceeded': 'Too many attempts. Please try again later.',
  'User not found': 'No account found with this email.',
};

function getAuthErrorMessage(error: unknown): string {
  if (!error) return '';
  if (typeof error === 'string') return authErrorMessages[error] ?? error;
  if (error instanceof Error) return authErrorMessages[error.message] ?? error.message;
  return 'An unexpected error occurred. Please try again.';
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({ loading: false, error: null });
  const { supabase } = useSupabase();
  const router = useRouter();

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setState({ loading: true, error: null });
    console.log('[AUTH] signIn starting...', { email });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      console.log('[AUTH] signInWithPassword result:', {
        hasError: !!error,
        errorMessage: error?.message,
        hasSession: !!data?.session,
        hasUser: !!data?.user,
        cookies: document.cookie,
      });
      if (error) {
        console.error('[AUTH] signIn error:', error);
        setState({ loading: false, error: getAuthErrorMessage(error) });
        return;
      }
      console.log('[AUTH] navigating to / ...');
      router.replace('/');
      console.log('[AUTH] router.replace called');
    } catch (err) {
      console.error('[AUTH] signIn exception:', err);
      setState({ loading: false, error: getAuthErrorMessage(err) });
    }
  }, [supabase, router]);

  const signOut = useCallback(async () => {
    setState({ loading: true, error: null });
    const { error } = await supabase.auth.signOut();
    if (error) {
      setState({ loading: false, error: getAuthErrorMessage(error) });
      return;
    }
    router.push('/login');
    router.refresh();
  }, [supabase, router]);

  return {
    ...state,
    clearError,
    signIn,
    signOut,
  };
}
