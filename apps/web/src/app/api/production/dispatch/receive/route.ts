import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { dispatch_id, status, notes } = await request.json();

    if (!dispatch_id) {
      return NextResponse.json({ error: 'dispatch_id is required' }, { status: 400 });
    }

    const { data: receipt, error: receiptError } = await supabase
      .from('dispatch_receipts')
      .insert({
        dispatch_id,
        received_by: user.id,
        status: status || 'received',
        notes,
      })
      .select()
      .single();

    if (receiptError) throw receiptError;

    const { error: updateError } = await supabase
      .from('dispatches')
      .update({ status: 'delivered', updated_by: user.id })
      .eq('id', dispatch_id);

    if (updateError) throw updateError;

    return NextResponse.json(receipt);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
