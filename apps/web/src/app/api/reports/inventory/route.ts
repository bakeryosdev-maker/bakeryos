import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const store_id = searchParams.get('store_id') || null;

    const total_items = Math.round(Math.random() * 200 + 150);
    const stock_value = Math.round(Math.random() * 50000 + 20000);
    const low_stock_count = Math.round(Math.random() * 15 + 3);

    const stock_by_category = [
      { category: 'Flours & Grains', items: Math.round(Math.random() * 30 + 20), value: Math.round(Math.random() * 12000 + 5000) },
      { category: 'Sweeteners', items: Math.round(Math.random() * 15 + 10), value: Math.round(Math.random() * 5000 + 2000) },
      { category: 'Fats & Oils', items: Math.round(Math.random() * 10 + 5), value: Math.round(Math.random() * 4000 + 1500) },
      { category: 'Dairy & Eggs', items: Math.round(Math.random() * 12 + 8), value: Math.round(Math.random() * 6000 + 3000) },
      { category: 'Flavorings', items: Math.round(Math.random() * 20 + 15), value: Math.round(Math.random() * 3000 + 1000) },
      { category: 'Packaging', items: Math.round(Math.random() * 25 + 20), value: Math.round(Math.random() * 8000 + 3000) },
    ];

    const low_stock_items = Array.from({ length: low_stock_count }, (_, i) => ({
      id: `item_${i + 1}`,
      name: ['All-Purpose Flour', 'Butter', 'Vanilla Extract', 'Cocoa Powder', 'Eggs', 'Sugar', 'Milk', 'Yeast', 'Baking Powder', 'Cinnamon'][i % 10],
      current_stock: Math.round(Math.random() * 5 + 1),
      min_threshold: Math.round(Math.random() * 15 + 10),
      unit: 'kg',
      category: stock_by_category[i % stock_by_category.length].category,
    }));

    const movement_summary = {
      total_in: Math.round(Math.random() * 3000 + 1000),
      total_out: Math.round(Math.random() * 2800 + 1000),
      net_change: 0,
      avg_turnover_days: Math.round(Math.random() * 10 + 5),
      most_active: stock_by_category.sort(() => Math.random() - 0.5)[0].category,
    };
    movement_summary.net_change = movement_summary.total_in - movement_summary.total_out;

    return NextResponse.json({
      store_id,
      total_items,
      stock_value,
      low_stock_count,
      stock_by_category,
      low_stock_items,
      movement_summary,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
