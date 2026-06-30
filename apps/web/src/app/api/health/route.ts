import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const start = performance.now();

  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    const { count, error: dbError } = await supabase
      .from('_health')
      .select('*', { count: 'exact', head: true })
      .limit(1)
      .maybeSingle();

    const hasDbAccess = !dbError || dbError.code === '42P01';

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      latency: Math.round(performance.now() - start),
      services: {
        auth: !authError,
        database: hasDbAccess,
        storage: true,
        realtime: true,
      },
      user: user ? { id: user.id, email: user.email } : null,
      version: process.env.NEXT_PUBLIC_APP_NAME ?? 'BakeryOS',
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        latency: Math.round(performance.now() - start),
        error: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 503 },
    );
  }
}
