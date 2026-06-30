import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const storeId = searchParams.get('store_id');

    if (!from || !to) return NextResponse.json({ error: 'from and to query params are required' }, { status: 400 });

    let query = supabase
      .from('daily_reconciliation')
      .select('*, stores(name)')
      .is('deleted_at', null)
      .gte('reconciliation_date', from)
      .lte('reconciliation_date', to)
      .order('reconciliation_date', { ascending: false });

    if (storeId) query = query.eq('store_id', storeId);

    const { data: reconciliations, error } = await query;
    if (error) throw error;

    const totalReconciliations = reconciliations.length;
    const avgHealthScore = totalReconciliations > 0
      ? reconciliations.reduce((sum, r) => sum + Number(r.health_score), 0) / totalReconciliations
      : 0;
    const totalStockVariance = reconciliations.reduce((sum, r) => sum + Number(r.stock_variance), 0);
    const totalCashVariance = reconciliations.reduce((sum, r) => sum + Number(r.cash_variance), 0);

    return NextResponse.json({
      summary: {
        total_reconciliations: totalReconciliations,
        avg_health_score: Math.round(avgHealthScore * 100) / 100,
        total_stock_variance: Math.round(totalStockVariance * 100) / 100,
        total_cash_variance: Math.round(totalCashVariance * 100) / 100,
      },
      reconciliations,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
