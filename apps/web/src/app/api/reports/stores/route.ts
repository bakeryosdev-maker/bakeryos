import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function daysBetween(from: string, to: string): number {
  const a = new Date(from);
  const b = new Date(to);
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86400000) + 1);
}

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const to = searchParams.get('to') || new Date().toISOString().slice(0, 10);
    const from = searchParams.get('from') || new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);

    const days = daysBetween(from, to);
    const total_stores = 4;

    const stores = [
      { store_id: 'store_1', name: 'Downtown', revenue_base: 4500, health: 92 },
      { store_id: 'store_2', name: 'Uptown', revenue_base: 3200, health: 85 },
      { store_id: 'store_3', name: 'Mall Branch', revenue_base: 5100, health: 78 },
      { store_id: 'store_4', name: 'Airport', revenue_base: 2800, health: 88 },
    ];

    const store_kpis = stores.map(s => ({
      ...s,
      revenue: s.revenue_base * days,
      orders: Math.round(Math.random() * 60 + 30) * days,
      avg_order_value: Math.round((s.revenue_base / (Math.random() * 60 + 30)) * 100) / 100,
      growth_pct: Math.round((Math.random() * 20 - 5) * 100) / 100,
      health_score: Math.round(s.health + (Math.random() * 10 - 5)),
    }));

    const combined_revenue = store_kpis.reduce((sum, s) => sum + s.revenue, 0);
    const avg_health_score = Math.round(store_kpis.reduce((sum, s) => sum + s.health_score, 0) / store_kpis.length);
    const top_store = store_kpis.reduce((best, s) => s.revenue > best.revenue ? s : best, store_kpis[0]);

    const health_trends = Array.from({ length: days }, (_, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      return {
        date: d.toISOString().slice(0, 10),
        stores: stores.map(s => ({
          store_id: s.store_id,
          name: s.name,
          health_score: Math.round(s.health + (Math.random() * 10 - 5)),
        })),
      };
    });

    return NextResponse.json({
      from,
      to,
      total_stores,
      combined_revenue,
      avg_health_score,
      top_store: { store_id: top_store.store_id, name: top_store.name, revenue: top_store.revenue },
      store_kpis,
      health_trends,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
