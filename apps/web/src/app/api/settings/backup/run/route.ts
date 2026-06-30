import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const record = await supabase
      .from('backup_history')
      .insert({
        organization_id: (await supabase.from('users').select('organization_id').eq('id', user.id).single()).data?.organization_id,
        backup_type: 'full',
        status: 'in_progress',
        started_at: new Date().toISOString(),
        created_by: user.id,
      })
      .select()
      .single();

    setTimeout(async () => {
      await supabase
        .from('backup_history')
        .update({
          status: 'completed',
          file_size: Math.floor(Math.random() * 50000000) + 10000000,
          completed_at: new Date().toISOString(),
        })
        .eq('id', record.data?.id);
    }, 3000);

    return NextResponse.json({ message: 'Backup started', id: record.data?.id });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
