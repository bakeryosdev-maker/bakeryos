import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
      .from('roles')
      .select(`
        *,
        role_permissions!inner(permission_id)
      `)
      .is('deleted_at', null)
      .order('priority', { ascending: false });

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { id, name, description, permissionIds } = body;

    if (!id) {
      return NextResponse.json({ error: 'Role ID is required' }, { status: 400 });
    }

    const { data: role, error: roleError } = await supabase
      .from('roles')
      .update({
        name,
        description,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (roleError) throw roleError;

    if (permissionIds) {
      await supabase.from('role_permissions').delete().eq('role_id', id);

      if (permissionIds.length > 0) {
        const { error: permError } = await supabase.from('role_permissions').insert(
          permissionIds.map((pid: string) => ({
            role_id: id,
            permission_id: pid,
            created_by: user.id,
          }))
        );
        if (permError) throw permError;
      }
    }

    return NextResponse.json(role);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
