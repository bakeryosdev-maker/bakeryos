import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get('store_id');
    const date = searchParams.get('date');
    const status = searchParams.get('status');

    let query = supabase
      .from('daily_reconciliation')
      .select('*, stores(name)')
      .is('deleted_at', null)
      .order('reconciliation_date', { ascending: false });

    if (storeId) query = query.eq('store_id', storeId);
    if (date) query = query.eq('reconciliation_date', date);
    if (status) query = query.eq('status', status);

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json(data);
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
    const { store_id, reconciliation_date } = body;

    if (!store_id) return NextResponse.json({ error: 'store_id is required' }, { status: 400 });
    if (!reconciliation_date) return NextResponse.json({ error: 'reconciliation_date is required' }, { status: 400 });

    const { data: existing } = await supabase
      .from('daily_reconciliation')
      .select('id')
      .eq('store_id', store_id)
      .eq('reconciliation_date', reconciliation_date)
      .is('deleted_at', null)
      .maybeSingle();

    if (existing) return NextResponse.json({ error: 'Reconciliation already exists for this store and date' }, { status: 409 });

    const { data, error } = await supabase
      .from('daily_reconciliation')
      .insert({ ...body, created_by: user.id })
      .select('*, stores(name)')
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
