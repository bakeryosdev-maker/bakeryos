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
    const from = searchParams.get('from') || new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
    const store_id = searchParams.get('store_id') || null;

    const days = daysBetween(from, to);

    const daily_base_revenue = Math.round(Math.random() * 3000 + 2000);
    const total_revenue = daily_base_revenue * days;
    const total_orders = Math.round((Math.random() * 80 + 40)) * days;
    const avg_daily_revenue = Math.round(total_revenue / days);

    const daily_revenue = Array.from({ length: days }, (_, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      const dayRevenue = Math.round(daily_base_revenue * (0.8 + Math.random() * 0.4));
      return {
        date: d.toISOString().slice(0, 10),
        revenue: dayRevenue,
        orders: Math.round(Math.random() * 80 + 40),
        target: daily_base_revenue,
      };
    });

    const best_day = daily_revenue.reduce((best, d) => d.revenue > best.revenue ? d : best, daily_revenue[0]);

    const top_products = Array.from({ length: 5 }, (_, i) => ({
      id: `prod_${i + 1}`,
      name: ['Sourdough Loaf', 'Croissant', 'Chocolate Cake', 'Blueberry Muffin', 'Baguette'][i],
      units_sold: Math.round(Math.random() * 200 + 50) * days,
      revenue: Math.round(Math.random() * 1500 + 300) * days,
    })).sort((a, b) => b.revenue - a.revenue);

    const day_over_day = daily_revenue.slice(1).map((d, i) => ({
      date: d.date,
      revenue: d.revenue,
      prev_revenue: daily_revenue[i].revenue,
      change_pct: Math.round(((d.revenue - daily_revenue[i].revenue) / daily_revenue[i].revenue) * 10000) / 100,
    }));

    return NextResponse.json({
      from,
      to,
      store_id,
      days,
      total_revenue,
      avg_daily_revenue,
      total_orders,
      best_day: { date: best_day.date, revenue: best_day.revenue, orders: best_day.orders },
      daily_revenue,
      top_products,
      day_over_day,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
