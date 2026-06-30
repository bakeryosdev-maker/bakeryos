'use client';

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';

type SupabaseContextValue = {
  supabase: SupabaseClient;
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
};

const SupabaseContext = createContext<SupabaseContextValue | undefined>(undefined);

export function SupabaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    } catch {
      setUser(null);
    }
  }, [supabase]);

  useEffect(() => {
    async function initialize() {
      await refreshUser();
      setLoading(false);
    }
    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);

      if (event === 'SIGNED_IN') {
        router.refresh();
      }

      if (event === 'SIGNED_OUT') {
        router.push('/login');
        router.refresh();
      }

      if (event === 'TOKEN_REFRESHED') {
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, router, refreshUser]);

  return (
    <SupabaseContext.Provider value={{ supabase, user, loading, refreshUser }}>
      {children}
    </SupabaseContext.Provider>
  );
}

export function useSupabase() {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
}
