import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('reconciliation_stock_items')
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
    const items: Array<Record<string, unknown>> = body.items ?? (Array.isArray(body) ? body : [body]);

    if (!items.length) return NextResponse.json({ error: 'No stock items provided' }, { status: 400 });

    const results: Array<Record<string, unknown>> = [];
    const errors: Array<{ product_id: string; error: string }> = [];

    for (const item of items) {
      if (!item.product_id) {
        errors.push({ product_id: String(item.product_id ?? ''), error: 'product_id is required' });
        continue;
      }

      const payload = {
        reconciliation_id: params.id,
        product_id: item.product_id,
        product_name: item.product_name ?? null,
        sku: item.sku ?? null,
        unit: item.unit ?? 'unit',
        opening_stock: item.opening_stock ?? 0,
        received: item.received ?? 0,
        sold: item.sold ?? 0,
        transferred: item.transferred ?? 0,
        wasted: item.wasted ?? 0,
        staff_consumed: item.staff_consumed ?? 0,
        free_items: item.free_items ?? 0,
        expected_closing: item.expected_closing ?? 0,
        actual_closing: item.actual_closing ?? 0,
        variance: item.variance ?? 0,
        unit_cost: item.unit_cost ?? 0,
        notes: item.notes ?? null,
      };

      const { data: existing } = await supabase
        .from('reconciliation_stock_items')
        .select('id')
        .eq('reconciliation_id', params.id)
        .eq('product_id', item.product_id)
        .maybeSingle();

      let result;
      if (existing) {
        const { data, error: updateError } = await supabase
          .from('reconciliation_stock_items')
          .update(payload)
          .eq('id', existing.id)
          .select()
          .single();
        if (updateError) { errors.push({ product_id: String(item.product_id), error: updateError.message }); continue; }
        result = data;
      } else {
        const { data, error: insertError } = await supabase
          .from('reconciliation_stock_items')
          .insert(payload)
          .select()
          .single();
        if (insertError) { errors.push({ product_id: String(item.product_id), error: insertError.message }); continue; }
        result = data;
      }
      results.push(result);
    }

    return NextResponse.json({ data: results, errors: errors.length ? errors : undefined });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
