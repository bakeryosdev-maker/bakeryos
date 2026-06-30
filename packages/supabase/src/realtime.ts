import type { SupabaseClient, RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import type { Database } from '@bakeryos/types';

export type ChannelConfig = {
  channel: string;
  selfBroadcast?: boolean;
};

export type PostgresChangesConfig = {
  channel: string;
  table: string;
  schema?: string;
  filter?: string;
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
};

export type PresenceConfig = {
  channel: string;
  key: string;
};

export type BroadcastConfig = {
  channel: string;
  event: string;
};

export function createRealtimeApi(supabase: SupabaseClient<Database>) {
  const channels = new Map<string, RealtimeChannel>();

  function getChannel(name: string): RealtimeChannel {
    let channel = channels.get(name);
    if (!channel) {
      channel = supabase.channel(name);
      channels.set(name, channel);
    }
    return channel;
  }

  return {
    subscribeToChanges<T extends Record<string, unknown>>(
      config: PostgresChangesConfig,
      callback: (payload: RealtimePostgresChangesPayload<T>) => void,
    ) {
      const channel = getChannel(config.channel);
      channel.on(
        'postgres_changes',
        {
          event: config.event ?? '*',
          schema: config.schema ?? 'public',
          table: config.table,
          filter: config.filter,
        },
        callback,
      );
      channel.subscribe();
      return () => {
        channel.unsubscribe();
        channels.delete(config.channel);
      };
    },

    trackPresence(config: PresenceConfig, state: Record<string, unknown>) {
      const channel = getChannel(config.channel);
      channel.track(state);
      channel.subscribe();
      return () => {
        channel.unsubscribe();
        channels.delete(config.channel);
      };
    },

    onPresenceSync(
      config: PresenceConfig,
      callback: (payload: Record<string, unknown>) => void,
    ) {
      const channel = getChannel(config.channel);
      channel.on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        callback(state);
      });
      channel.subscribe();
      return () => {
        channel.unsubscribe();
        channels.delete(config.channel);
      };
    },

    broadcast(config: BroadcastConfig, payload: Record<string, unknown>) {
      const channel = getChannel(config.channel);
      channel.send({
        type: 'broadcast',
        event: config.event,
        payload,
      });
      channel.subscribe();
      return () => {
        channel.unsubscribe();
        channels.delete(config.channel);
      };
    },

    onBroadcast(
      config: BroadcastConfig,
      callback: (payload: Record<string, unknown>) => void,
    ) {
      const channel = getChannel(config.channel);
      channel.on('broadcast', { event: config.event }, (payload) => {
        callback(payload);
      });
      channel.subscribe();
      return () => {
        channel.unsubscribe();
        channels.delete(config.channel);
      };
    },

    removeChannel(name: string) {
      const channel = channels.get(name);
      if (channel) {
        channel.unsubscribe();
        channels.delete(name);
      }
    },

    removeAllChannels() {
      channels.forEach((channel) => channel.unsubscribe());
      channels.clear();
    },
  };
}
