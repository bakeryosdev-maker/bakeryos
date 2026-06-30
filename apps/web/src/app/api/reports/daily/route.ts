import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().slice(0, 10);
    const store_id = searchParams.get('store_id') || null;

    const revenue = Math.round(Math.random() * 5000 + 1500);
    const orders = Math.round(Math.random() * 120 + 30);
    const avg_order_value = Math.round((revenue / orders) * 100) / 100;
    const items_sold = Math.round(Math.random() * 400 + 80);

    const revenue_by_hour = Array.from({ length: 12 }, (_, i) => ({
      hour: i + 7,
      revenue: Math.round(Math.random() * 500 + 50),
      orders: Math.round(Math.random() * 30 + 3),
    }));

    const sales_by_category = [
      { category: 'Bread', revenue: Math.round(Math.random() * 1200 + 300), items_sold: Math.round(Math.random() * 100 + 20) },
      { category: 'Pastries', revenue: Math.round(Math.random() * 900 + 200), items_sold: Math.round(Math.random() * 80 + 15) },
      { category: 'Cakes', revenue: Math.round(Math.random() * 1500 + 400), items_sold: Math.round(Math.random() * 40 + 5) },
      { category: 'Cookies', revenue: Math.round(Math.random() * 600 + 100), items_sold: Math.round(Math.random() * 120 + 30) },
      { category: 'Beverages', revenue: Math.round(Math.random() * 500 + 100), items_sold: Math.round(Math.random() * 60 + 10) },
    ];

    const expenses_by_category = [
      { category: 'Ingredients', amount: Math.round(Math.random() * 800 + 200) },
      { category: 'Labor', amount: Math.round(Math.random() * 600 + 300) },
      { category: 'Packaging', amount: Math.round(Math.random() * 150 + 50) },
      { category: 'Utilities', amount: Math.round(Math.random() * 100 + 30) },
      { category: 'Other', amount: Math.round(Math.random() * 100 + 20) },
    ];

    const transactions = Array.from({ length: 20 }, (_, i) => ({
      id: `txn_${date.replace(/-/g, '')}_${i + 1}`,
      time: `${String(Math.floor(Math.random() * 12) + 7).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
      amount: Math.round(Math.random() * 8000 + 500) / 100,
      payment_method: ['cash', 'card', 'upi'][Math.floor(Math.random() * 3)],
      items: Math.round(Math.random() * 8 + 1),
    })).sort((a, b) => a.time.localeCompare(b.time));

    return NextResponse.json({
      date,
      store_id,
      revenue,
      orders,
      avg_order_value,
      items_sold,
      revenue_by_hour,
      sales_by_category,
      expenses_by_category,
      transactions,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
