import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { parseBody } from '@/lib/validation';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: session, error } = await supabase
      .from('cash_sessions')
      .select(`
        *,
        register:cash_registers!register_id(name),
        store:stores!store_id(name),
        transactions:cash_transactions(*)
      `)
      .eq('id', params.id)
      .is('deleted_at', null)
      .single();

    if (error) throw error;
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    return NextResponse.json(session);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const bodySchema = z.object({}).passthrough();
    const { data: body, error: validationError } = await parseBody(request, bodySchema);
    if (validationError) return NextResponse.json(validationError, { status: 400 });

    const updates: Record<string, unknown> = { updated_by: user.id };

    if (body.closing_balance !== undefined) updates.closing_balance = body.closing_balance;
    if (body.expected_balance !== undefined) updates.expected_balance = body.expected_balance;
    if (body.status !== undefined) updates.status = body.status;
    if (body.notes !== undefined) updates.notes = body.notes;
    if (body.closed_at !== undefined) updates.closed_at = body.closed_at;

    const { data, error } = await supabase
      .from('cash_sessions')
      .update(updates)
      .eq('id', params.id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) throw error;
    if (!data) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
