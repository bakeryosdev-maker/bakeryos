import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    const result = {
      timestamp: new Date().toISOString(),
      hasUser: !!user,
      userId: user?.id,
      userEmail: user?.email,
      authError: authError?.message ?? null,
      cookies: 'check server logs',
    };

    console.log('[DEBUG /api/auth/debug]', result);

    return NextResponse.json(result);
  } catch (err) {
    console.error('[DEBUG /api/auth/debug] exception:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
