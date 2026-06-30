import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { parseBody } from '@/lib/validation';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('dispatches')
      .select('*, store:stores!store_id(name, slug), destination_store:stores!destination_store_id(name, slug)')
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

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

    const bodySchema = z.object({
      items: z.array(z.object({
        product_id: z.string(),
        batch_id: z.string().optional(),
        quantity: z.number(),
      })).optional(),
    }).passthrough();
    const { data: body, error: validationError } = await parseBody(request, bodySchema);
    if (validationError) return NextResponse.json(validationError, { status: 400 });
    const { items, ...dispatchData } = body;

    const { data: dispatch, error: dispatchError } = await supabase
      .from('dispatches')
      .insert({ ...dispatchData, created_by: user.id })
      .select()
      .single();

    if (dispatchError) throw dispatchError;

    if (items && items.length > 0) {
      const dispatchItems = items.map((item) => ({
        dispatch_id: dispatch.id,
        product_id: item.product_id,
        batch_id: item.batch_id || null,
        quantity: item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('dispatch_items')
        .insert(dispatchItems);

      if (itemsError) throw itemsError;
    }

    return NextResponse.json(dispatch);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
