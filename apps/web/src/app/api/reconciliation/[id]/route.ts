import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { parseBody } from '@/lib/validation';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('daily_reconciliation')
      .select(`
        *,
        stores(name),
        reconciliation_stock_items(*),
        reconciliation_waste(*),
        reconciliation_consumption(*),
        reconciliation_freebies(*),
        reconciliation_cash(*),
        root_cause_analyses(*)
      `)
      .eq('id', params.id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return NextResponse.json({ error: 'Not found' }, { status: 404 });
      throw error;
    }
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const bodySchema = z.object({
      status: z.string().optional(),
      notes: z.string().nullable().optional(),
      actual_closing_value: z.number().optional(),
      cash_actual: z.number().optional(),
      opening_stock_value: z.number().optional(),
      received_value: z.number().optional(),
      sales_value: z.number().optional(),
      transfer_out_value: z.number().optional(),
      transfer_in_value: z.number().optional(),
      waste_value: z.number().optional(),
      staff_consumption_value: z.number().optional(),
      free_items_value: z.number().optional(),
    }).passthrough();
    const { data: body, error: validationError } = await parseBody(request, bodySchema);
    if (validationError) return NextResponse.json(validationError, { status: 400 });

    const allowedFields = [
      'status', 'notes', 'actual_closing_value',
      'cash_actual', 'opening_stock_value', 'received_value',
      'sales_value', 'transfer_out_value', 'transfer_in_value',
      'waste_value', 'staff_consumption_value', 'free_items_value'
    ];
    const updates: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) updates[field] = body[field];
    }
    updates.updated_by = user.id;

    const { data, error } = await supabase
      .from('daily_reconciliation')
      .update(updates)
      .eq('id', params.id)
      .is('deleted_at', null)
      .select('*, stores(name)')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return NextResponse.json({ error: 'Not found' }, { status: 404 });
      throw error;
    }
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('daily_reconciliation')
      .update({ deleted_at: new Date().toISOString(), updated_by: user.id })
      .eq('id', params.id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') return NextResponse.json({ error: 'Not found' }, { status: 404 });
      throw error;
    }
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
