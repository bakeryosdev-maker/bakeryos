import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('tax_rates')
      .select('*')
      .is('deleted_at', null)
      .order('name');

    if (error) throw error;
    return NextResponse.json(data ?? []);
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
    if (!body.name || !body.code || !body.rate) {
      return NextResponse.json({ error: 'name, code, and rate are required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('tax_rates')
      .insert({
        organization_id: body.organization_id,
        name: body.name,
        code: body.code,
        rate: body.rate,
        type: body.type || 'gst',
        is_default: body.is_default || false,
        is_compound: body.is_compound || false,
        applies_to: body.applies_to || 'all',
        description: body.description,
        is_active: body.is_active ?? true,
        effective_from: body.effective_from || new Date().toISOString().split('T')[0],
        effective_to: body.effective_to || null,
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
