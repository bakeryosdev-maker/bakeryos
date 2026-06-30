import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('cash_differences')
      .select(`
        *,
        session:cash_sessions!session_id(session_number, status, register_id)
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
    if (!body.session_id || body.expected === undefined || body.actual === undefined) {
      return NextResponse.json({
        error: 'session_id, expected, and actual are required'
      }, { status: 400 });
    }

    const difference = body.actual - body.expected;

    const { data, error } = await supabase
      .from('cash_differences')
      .insert({
        session_id: body.session_id,
        expected_amount: body.expected,
        actual_amount: body.actual,
        difference,
        reason: body.reason,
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
