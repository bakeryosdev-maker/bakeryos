import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('root_cause_analyses')
      .select('*')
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
    if (!body.category) return NextResponse.json({ error: 'category is required' }, { status: 400 });
    if (!body.issue_description) return NextResponse.json({ error: 'issue_description is required' }, { status: 400 });

    const { data, error } = await supabase
      .from('root_cause_analyses')
      .insert({
        reconciliation_id: params.id,
        category: body.category,
        issue_description: body.issue_description,
        root_cause: body.root_cause ?? null,
        impact_amount: body.impact_amount ?? 0,
        action_taken: body.action_taken ?? null,
        action_owner: body.action_owner ?? null,
        status: body.status ?? 'open',
        created_by: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
