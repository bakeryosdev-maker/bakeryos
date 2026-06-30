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

    const daily_collections = Math.round(Math.random() * 4000 + 2000);
    const total_collections = daily_collections * days;
    const total_expenses = Math.round(Math.random() * 2500 + 1000) * days;
    const total_deposits = Math.round(total_collections * (0.85 + Math.random() * 0.1));
    const net_flow = total_collections - total_expenses;

    const daily_trend = Array.from({ length: days }, (_, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      return {
        date: d.toISOString().slice(0, 10),
        collections: Math.round(daily_collections * (0.8 + Math.random() * 0.4)),
        expenses: Math.round(Math.random() * 2500 + 1000),
        deposits: Math.round(daily_collections * (0.8 + Math.random() * 0.3)),
        net: 0,
      };
    });
    daily_trend.forEach(d => d.net = d.collections - d.expenses);

    const session_summary = Array.from({ length: Math.min(days, 7) }, (_, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i * Math.max(1, Math.floor(days / 7)));
      return {
        date: d.toISOString().slice(0, 10),
        sessions: Math.round(Math.random() * 3 + 1),
        cash_sales: Math.round(Math.random() * 2000 + 800),
        card_sales: Math.round(Math.random() * 1500 + 500),
        declared: Math.round(Math.random() * 3500 + 1500),
        actual: Math.round(Math.random() * 3500 + 1500),
        variance: Math.round((Math.random() * 100 - 50) * 100) / 100,
      };
    });

    const expense_breakdown = [
      { category: 'Inventory', amount: Math.round(total_expenses * 0.45) },
      { category: 'Payroll', amount: Math.round(total_expenses * 0.28) },
      { category: 'Utilities', amount: Math.round(total_expenses * 0.08) },
      { category: 'Rent', amount: Math.round(total_expenses * 0.12) },
      { category: 'Maintenance', amount: Math.round(total_expenses * 0.04) },
      { category: 'Miscellaneous', amount: Math.round(total_expenses * 0.03) },
    ];

    return NextResponse.json({
      from,
      to,
      store_id,
      total_collections,
      total_expenses,
      total_deposits,
      net_flow,
      daily_trend,
      session_summary,
      expense_breakdown,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
