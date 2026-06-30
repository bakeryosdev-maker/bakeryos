'use client';

import { createBrowserClient } from '@supabase/ssr';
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

function createSupabaseClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

export function SupabaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [supabase] = useState(() => createSupabaseClient());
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
      console.log('[PROVIDER] initialize start');
      const { data: { user }, error } = await supabase.auth.getUser();
      console.log('[PROVIDER] initialize result:', { hasUser: !!user, error: error?.message });
      setUser(user);
      setLoading(false);
      console.log('[PROVIDER] loading set to false');
    }
    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('[PROVIDER] onAuthStateChange:', { event, hasSession: !!session, hasUser: !!session?.user });
      setUser(session?.user ?? null);

      if (event === 'SIGNED_OUT') {
        router.push('/login');
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, router]);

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
