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
    const store_id = searchParams.get('store_id') || null;

    const days = daysBetween(from, to);
    const daily_revenue = Math.round(Math.random() * 5000 + 3000);
    const gross_revenue = daily_revenue * days;
    const cogs = Math.round(gross_revenue * (0.35 + Math.random() * 0.1));
    const total_expenses = Math.round(gross_revenue * (0.4 + Math.random() * 0.1));
    const net_profit = gross_revenue - cogs - total_expenses;

    const pl_summary = {
      gross_revenue,
      cogs,
      gross_profit: gross_revenue - cogs,
      gross_margin_pct: Math.round(((gross_revenue - cogs) / gross_revenue) * 10000) / 100,
      operating_expenses: Math.round(total_expenses * 0.7),
      payroll: Math.round(total_expenses * 0.5),
      rent: Math.round(total_expenses * 0.15),
      utilities: Math.round(total_expenses * 0.1),
      marketing: Math.round(total_expenses * 0.08),
      other_expenses: Math.round(total_expenses * 0.17),
      total_expenses,
      net_profit,
      net_margin_pct: Math.round((net_profit / gross_revenue) * 10000) / 100,
    };

    const revenue_vs_expense = Array.from({ length: days }, (_, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      const dayRev = Math.round(daily_revenue * (0.8 + Math.random() * 0.4));
      const dayExp = Math.round(total_expenses / days * (0.85 + Math.random() * 0.3));
      return {
        date: d.toISOString().slice(0, 10),
        revenue: dayRev,
        expenses: dayExp,
        profit: dayRev - dayExp,
      };
    });

    const profit_margin_trend = Array.from({ length: days }, (_, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      const dayRev = Math.round(daily_revenue * (0.8 + Math.random() * 0.4));
      const dayCost = Math.round(dayRev * (0.75 + Math.random() * 0.15));
      return {
        date: d.toISOString().slice(0, 10),
        revenue: dayRev,
        cost: dayCost,
        profit: dayRev - dayCost,
        margin_pct: Math.round(((dayRev - dayCost) / dayRev) * 10000) / 100,
      };
    });

    const stores = ['Downtown', 'Uptown', 'Mall Branch', 'Airport'];
    const store_wise_profit = stores.map(name => {
      const sRev = Math.round(gross_revenue * (0.15 + Math.random() * 0.2));
      const sCogs = Math.round(sRev * (0.35 + Math.random() * 0.1));
      const sExp = Math.round(sRev * (0.35 + Math.random() * 0.1));
      return {
        store_name: name,
        store_id: name.toLowerCase().replace(/\s+/, '_'),
        revenue: sRev,
        cogs: sCogs,
        expenses: sExp,
        profit: sRev - sCogs - sExp,
        margin_pct: Math.round(((sRev - sCogs - sExp) / sRev) * 10000) / 100,
      };
    });

    return NextResponse.json({
      from,
      to,
      store_id,
      gross_revenue,
      cogs,
      total_expenses,
      net_profit,
      pl_summary,
      revenue_vs_expense,
      profit_margin_trend,
      store_wise_profit,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
