import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { parseBody } from '@/lib/validation';

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const entity = searchParams.get('entity');

    if (entity === 'roles') {
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .is('deleted_at', null)
        .order('priority', { ascending: false });
      if (error) throw error;
      return NextResponse.json(data);
    }

    if (entity === 'permissions') {
      const { data, error } = await supabase
        .from('permissions')
        .select('*')
        .is('deleted_at', null)
        .order('module');
      if (error) throw error;
      return NextResponse.json(data);
    }

    if (entity === 'tax-rates') {
      const { data, error } = await supabase
        .from('tax_rates')
        .select('*')
        .is('deleted_at', null)
        .order('name');
      if (error) throw error;
      return NextResponse.json(data);
    }

    if (entity === 'audit') {
      const limit = parseInt(searchParams.get('limit') || '50', 10);
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return NextResponse.json(data);
    }

    if (entity === 'backup-config') {
      const { data, error } = await supabase
        .from('backup_configs')
        .select('*')
        .is('deleted_at', null)
        .single();
      if (error && error.code !== 'PGRST116') throw error;
      return NextResponse.json(data);
    }

    if (entity === 'backup-history') {
      const limit = parseInt(searchParams.get('limit') || '20', 10);
      const { data, error } = await supabase
        .from('backup_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return NextResponse.json(data);
    }

    return NextResponse.json({ error: 'Unknown entity' }, { status: 400 });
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
      entity: z.string().optional(),
      id: z.union([z.string(), z.number()]).optional(),
      data: z.record(z.unknown()).optional(),
    }).passthrough();
    const { data: body, error: validationError } = await parseBody(request, bodySchema);
    if (validationError) return NextResponse.json(validationError, { status: 400 });

    const { entity, id, data: updateData } = body;

    if (entity === 'roles') {
      const { data, error } = await supabase
        .from('roles')
        .update({ ...updateData, updated_by: user.id, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json(data);
    }

    if (entity === 'tax-rates') {
      const { data, error } = await supabase
        .from('tax_rates')
        .update({ ...updateData, updated_by: user.id, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json(data);
    }

    if (entity === 'backup-config') {
      const { data, error } = await supabase
        .from('backup_configs')
        .update({ ...updateData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json(data);
    }

    return NextResponse.json({ error: 'Unknown entity' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
