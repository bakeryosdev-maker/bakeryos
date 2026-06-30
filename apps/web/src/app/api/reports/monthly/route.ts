import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function daysInMonth(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month') || new Date().toISOString().slice(0, 7);
    const store_id = searchParams.get('store_id') || null;

    const days = daysInMonth(month);
    const daily_revenue = Math.round(Math.random() * 4000 + 3000);
    const revenue = daily_revenue * days;
    const prev_month_revenue = Math.round(revenue * (0.85 + Math.random() * 0.25));
    const expenses = Math.round(revenue * (0.55 + Math.random() * 0.15));
    const net_profit = revenue - expenses;

    const weeks = Math.ceil(days / 7);
    const revenue_by_week = Array.from({ length: weeks }, (_, i) => {
      const weekRevenue = Math.round(daily_revenue * 7 * (0.85 + Math.random() * 0.3));
      return {
        week: i + 1,
        revenue: weekRevenue,
        expenses: Math.round(weekRevenue * (0.5 + Math.random() * 0.2)),
        profit: Math.round(weekRevenue * (0.2 + Math.random() * 0.2)),
      };
    });

    const category_breakdown = [
      { category: 'Bread', revenue: Math.round(revenue * 0.3), margin_pct: 62 },
      { category: 'Pastries', revenue: Math.round(revenue * 0.22), margin_pct: 58 },
      { category: 'Cakes', revenue: Math.round(revenue * 0.25), margin_pct: 55 },
      { category: 'Cookies', revenue: Math.round(revenue * 0.13), margin_pct: 65 },
      { category: 'Beverages', revenue: Math.round(revenue * 0.1), margin_pct: 70 },
    ];

    const store_comparison = Array.from({ length: 4 }, (_, i) => ({
      store_id: `store_${i + 1}`,
      name: ['Downtown', 'Uptown', 'Mall Branch', 'Airport'][i],
      revenue: Math.round(revenue * (0.6 + Math.random() * 0.8)),
      expenses: Math.round(expenses * (0.6 + Math.random() * 0.8)),
      profit: 0,
    }));
    store_comparison.forEach(s => s.profit = s.revenue - s.expenses);

    const monthly_summary = {
      revenue,
      expenses,
      net_profit,
      margin_pct: Math.round((net_profit / revenue) * 10000) / 100,
      avg_daily_revenue: daily_revenue,
      total_expenses: expenses,
      operating_expenses: Math.round(expenses * 0.6),
      cogs: Math.round(expenses * 0.4),
    };

    return NextResponse.json({
      month,
      store_id,
      revenue,
      prev_month_revenue,
      expenses,
      net_profit,
      revenue_by_week,
      category_breakdown,
      store_comparison,
      monthly_summary,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
