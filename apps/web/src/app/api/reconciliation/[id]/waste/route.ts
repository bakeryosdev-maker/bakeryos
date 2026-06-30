import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('reconciliation_waste')
      .select('*, products(name, sku)')
      .eq('reconciliation_id', params.id)
      .order('created_at');

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    if (!body.product_id) return NextResponse.json({ error: 'product_id is required' }, { status: 400 });
    if (body.quantity === undefined || body.quantity === null) return NextResponse.json({ error: 'quantity is required' }, { status: 400 });
    if (!body.reason) return NextResponse.json({ error: 'reason is required' }, { status: 400 });

    const { data, error } = await supabase
      .from('reconciliation_waste')
      .insert({
        reconciliation_id: params.id,
        product_id: body.product_id,
        quantity: body.quantity,
        unit: body.unit ?? 'unit',
        reason: body.reason,
        notes: body.notes ?? null,
        created_by: user.id,
      })
      .select('*, products(name, sku)')
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
