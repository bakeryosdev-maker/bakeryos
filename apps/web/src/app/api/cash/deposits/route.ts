import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('bank_deposits')
      .select(`
        *,
        transaction:cash_transactions!transaction_id(
          *,
          session:cash_sessions!session_id(session_number, status)
        )
      `)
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
    if (!body.session_id || !body.bank_name || body.amount === undefined) {
      return NextResponse.json({
        error: 'session_id, bank_name, and amount are required'
      }, { status: 400 });
    }

    const { data: transaction, error: txError } = await supabase
      .from('cash_transactions')
      .insert({
        session_id: body.session_id,
        transaction_type: 'bank_deposit',
        amount: body.amount,
        direction: 'out',
        balance_before: body.balance_before ?? 0,
        balance_after: body.balance_after ?? 0,
        description: body.description,
        created_by: user.id
      })
      .select()
      .single();

    if (txError) throw txError;

    const { data: deposit, error: depError } = await supabase
      .from('bank_deposits')
      .insert({
        transaction_id: transaction.id,
        bank_name: body.bank_name,
        account_number: body.account_number,
        deposit_slip_number: body.deposit_slip_number,
        deposited_by: body.deposited_by,
        notes: body.notes,
        created_by: user.id
      })
      .select()
      .single();

    if (depError) throw depError;

    return NextResponse.json({ transaction, deposit });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
