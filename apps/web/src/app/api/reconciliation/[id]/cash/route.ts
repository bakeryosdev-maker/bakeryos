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
      .from('reconciliation_cash')
      .select('*')
      .eq('reconciliation_id', params.id)
      .maybeSingle();

    if (error) throw error;
    return NextResponse.json(data ?? {});
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const bodySchema = z.object({
      denominations: z.record(z.number()).optional(),
      cash_total: z.number().optional(),
      card_total: z.number().optional(),
      upi_total: z.number().optional(),
      total_collections: z.number().optional(),
      notes: z.string().nullable().optional(),
    }).passthrough();
    const { data: body, error: validationError } = await parseBody(request, bodySchema);
    if (validationError) return NextResponse.json(validationError, { status: 400 });

    const payload = {
      reconciliation_id: params.id,
      denominations: body.denominations ?? {},
      cash_total: body.cash_total ?? 0,
      card_total: body.card_total ?? 0,
      upi_total: body.upi_total ?? 0,
      total_collections: body.total_collections ?? 0,
      notes: body.notes ?? null,
      created_by: user.id,
    };

    const { data: existing } = await supabase
      .from('reconciliation_cash')
      .select('id')
      .eq('reconciliation_id', params.id)
      .maybeSingle();

    let data;
    if (existing) {
      const { data: updated, error: updateError } = await supabase
        .from('reconciliation_cash')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single();
      if (updateError) throw updateError;
      data = updated;
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from('reconciliation_cash')
        .insert(payload)
        .select()
        .single();
      if (insertError) throw insertError;
      data = inserted;
    }

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
