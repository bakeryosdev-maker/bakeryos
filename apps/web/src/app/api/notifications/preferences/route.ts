import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', user.id)
      .is('deleted_at', null);

    if (error) throw error;

    const mapped = data?.map((p: Record<string, unknown>) => ({
      id: p.id,
      userId: p.user_id,
      storeId: p.store_id,
      type: p.type,
      channel: p.channel,
      enabled: p.enabled,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    })) ?? [];

    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { preferences } = body;

    if (!preferences || !Array.isArray(preferences)) {
      return NextResponse.json({ error: 'preferences array is required' }, { status: 400 });
    }

    const results = [];
    for (const pref of preferences) {
      const { data: existing } = await supabase
        .from('notification_preferences')
        .select('id')
        .eq('user_id', user.id)
        .eq('type', pref.type)
        .eq('channel', pref.channel)
        .is('store_id', pref.store_id || null)
        .maybeSingle();

      if (existing) {
        const { data } = await supabase
          .from('notification_preferences')
          .update({ enabled: pref.enabled, updated_at: new Date().toISOString() })
          .eq('id', existing.id)
          .select()
          .single();
        if (data) results.push(data);
      } else {
        const { data } = await supabase
          .from('notification_preferences')
          .insert({
            user_id: user.id,
            store_id: pref.store_id || null,
            type: pref.type,
            channel: pref.channel,
            enabled: pref.enabled,
          })
          .select()
          .single();
        if (data) results.push(data);
      }
    }

    return NextResponse.json(results);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
