import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: recon, error: fetchError } = await supabase
      .from('daily_reconciliation')
      .select('id, status, actual_closing_value, store_id, reconciliation_date')
      .eq('id', params.id)
      .is('deleted_at', null)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') return NextResponse.json({ error: 'Not found' }, { status: 404 });
      throw fetchError;
    }

    if (recon.status === 'completed') return NextResponse.json({ error: 'Reconciliation is already completed' }, { status: 409 });
    if (!recon.actual_closing_value || Number(recon.actual_closing_value) === 0) {
      return NextResponse.json({ error: 'actual_closing_value must be set before completing' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('daily_reconciliation')
      .update({
        status: 'completed',
        reconciled_at: new Date().toISOString(),
        updated_by: user.id,
      })
      .eq('id', params.id)
      .select('*, stores(name)')
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
