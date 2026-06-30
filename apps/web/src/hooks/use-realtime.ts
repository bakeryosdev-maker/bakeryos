'use client';

import { useEffect, useRef, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

type PostgresChangesConfig = {
  table: string;
  schema?: string;
  filter?: string;
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
};

export function useRealtimeSubscription<T extends Record<string, unknown>>(
  config: PostgresChangesConfig,
  callback: (payload: RealtimePostgresChangesPayload<T>) => void,
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel(`realtime-${config.table}`);

    channel.on(
      'postgres_changes',
      {
        event: config.event ?? '*',
        schema: config.schema ?? 'public',
        table: config.table,
        filter: config.filter,
      },
      (payload) => {
        callbackRef.current(payload as RealtimePostgresChangesPayload<T>);
      },
    );

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [config.table, config.schema, config.filter, config.event]);
}

export function usePresence(channel: string, state: Record<string, unknown>) {
  const supabase = createClient();

  useEffect(() => {
    const presenceChannel = supabase.channel(channel);
    presenceChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presenceChannel.track(state);
      }
    });

    return () => {
      supabase.removeChannel(presenceChannel);
    };
  }, [channel, supabase, state]);
}

export function useBroadcast(
  channel: string,
  event: string,
  callback: (payload: Record<string, unknown>) => void,
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const supabase = createClient();
    const broadcastChannel = supabase.channel(channel);

    broadcastChannel.on('broadcast', { event }, (payload) => {
      callbackRef.current(payload);
    });

    broadcastChannel.subscribe();

    return () => {
      supabase.removeChannel(broadcastChannel);
    };
  }, [channel, event]);
}
