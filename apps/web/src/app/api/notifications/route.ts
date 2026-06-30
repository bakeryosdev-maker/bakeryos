import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const severity = searchParams.get('severity');
    const read = searchParams.get('read');
    const storeId = searchParams.get('store_id');
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    let query = supabase
      .from('notifications')
      .select(`
        *,
        store:stores!store_id(name)
      `)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (type) query = query.eq('type', type);
    if (severity) query = query.eq('severity', severity);
    if (read === 'true') query = query.eq('read', true);
    if (read === 'false') query = query.eq('read', false);
    if (storeId) query = query.eq('store_id', storeId);

    const { data, error } = await query;
    if (error) throw error;

    const mapped = data?.map((n: Record<string, unknown>) => ({
      id: n.id,
      storeId: n.store_id,
      storeName: (n.store as Record<string, unknown>)?.name,
      organizationId: n.organization_id,
      type: n.type,
      severity: n.severity,
      channel: n.channel,
      title: n.title,
      message: n.message,
      link: n.link,
      metadata: n.metadata,
      read: n.read,
      readAt: n.read_at,
      dismissed: n.dismissed,
      dismissedAt: n.dismissed_at,
      createdAt: n.created_at,
      updatedAt: n.updated_at,
      createdBy: n.created_by,
      deletedAt: n.deleted_at,
    })) ?? [];

    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { ids, action } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'ids array is required' }, { status: 400 });
    }

    if (action === 'read') {
      const { data, error } = await supabase
        .from('notifications')
        .update({ read: true, read_at: new Date().toISOString(), updated_by: user.id, updated_at: new Date().toISOString() })
        .in('id', ids)
        .select();

      if (error) throw error;
      return NextResponse.json(data);
    }

    if (action === 'dismiss') {
      const { data, error } = await supabase
        .from('notifications')
        .update({ dismissed: true, dismissed_at: new Date().toISOString(), updated_by: user.id, updated_at: new Date().toISOString() })
        .in('id', ids)
        .select();

      if (error) throw error;
      return NextResponse.json(data);
    }

    return NextResponse.json({ error: 'Invalid action. Use "read" or "dismiss".' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    if (!body.type || !body.title) {
      return NextResponse.json({ error: 'type and title are required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('notifications')
      .insert({
        store_id: body.store_id || null,
        organization_id: body.organization_id || null,
        type: body.type,
        severity: body.severity || 'info',
        channel: body.channel || 'dashboard',
        title: body.title,
        message: body.message || null,
        link: body.link || null,
        metadata: body.metadata || {},
        created_by: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
