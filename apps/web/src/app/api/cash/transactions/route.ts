import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json({ error: 'session_id query parameter is required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('cash_transactions')
      .select(`
        *,
        session:cash_sessions!session_id(session_number, status)
      `)
      .eq('session_id', sessionId)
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

    const body = await request.json();
    if (!body.session_id || !body.transaction_type || body.amount === undefined || !body.direction) {
      return NextResponse.json({
        error: 'session_id, transaction_type, amount, and direction are required'
      }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('cash_transactions')
      .insert({
        session_id: body.session_id,
        transaction_type: body.transaction_type,
        amount: body.amount,
        direction: body.direction,
        balance_before: body.balance_before ?? 0,
        balance_after: body.balance_after ?? 0,
        description: body.description,
        reference_id: body.reference_id,
        reference_type: body.reference_type,
        created_by: user.id
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
