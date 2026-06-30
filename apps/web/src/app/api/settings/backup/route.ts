import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { parseBody } from '@/lib/validation';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: config, error: configError } = await supabase
      .from('backup_configs')
      .select('*')
      .is('deleted_at', null)
      .single();

    if (configError && configError.code !== 'PGRST116') throw configError;

    const { data: history, error: historyError } = await supabase
      .from('backup_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (historyError) throw historyError;

    return NextResponse.json({ config, history: history ?? [] });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const bodySchema = z.object({
      organization_id: z.string().optional(),
      frequency: z.string().optional(),
      retention_days: z.number().optional(),
      backup_type: z.string().optional(),
      include_media: z.boolean().optional(),
      time_of_day: z.string().optional(),
      is_active: z.boolean().optional(),
    }).passthrough();
    const { data: body, error: validationError } = await parseBody(request, bodySchema);
    if (validationError) return NextResponse.json(validationError, { status: 400 });

    const existing = await supabase
      .from('backup_configs')
      .select('id')
      .is('deleted_at', null)
      .maybeSingle();

    if (existing.data) {
      const { data, error } = await supabase
        .from('backup_configs')
        .update({
          frequency: body.frequency,
          retention_days: body.retention_days,
          backup_type: body.backup_type,
          include_media: body.include_media,
          time_of_day: body.time_of_day,
          is_active: body.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.data.id)
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json(data);
    } else {
      const { data, error } = await supabase
        .from('backup_configs')
        .insert({
          organization_id: body.organization_id,
          frequency: body.frequency || 'daily',
          retention_days: body.retention_days || 30,
          backup_type: body.backup_type || 'full',
          include_media: body.include_media ?? true,
          time_of_day: body.time_of_day || '02:00',
          is_active: body.is_active ?? true,
        })
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json(data);
    }
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
