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
    const category = searchParams.get('category') || null;

    const days = daysBetween(from, to);
    const total_products = Math.round(Math.random() * 40 + 25);

    const top_products = [
      { id: 'prod_1', name: 'Sourdough Loaf', category: 'Bread', units_sold: Math.round(Math.random() * 80 + 40) * days, revenue: 0, margin_pct: 62 },
      { id: 'prod_2', name: 'Butter Croissant', category: 'Pastries', units_sold: Math.round(Math.random() * 60 + 30) * days, revenue: 0, margin_pct: 58 },
      { id: 'prod_3', name: 'Chocolate Cake', category: 'Cakes', units_sold: Math.round(Math.random() * 10 + 3) * days, revenue: 0, margin_pct: 55 },
      { id: 'prod_4', name: 'Blueberry Muffin', category: 'Pastries', units_sold: Math.round(Math.random() * 50 + 20) * days, revenue: 0, margin_pct: 60 },
      { id: 'prod_5', name: 'Baguette', category: 'Bread', units_sold: Math.round(Math.random() * 40 + 20) * days, revenue: 0, margin_pct: 65 },
    ];
    top_products.forEach(p => p.revenue = Math.round(p.units_sold * (Math.random() * 4 + 3)));

    const units_sold = top_products.reduce((s, p) => s + p.units_sold, 0);
    const top_seller = top_products.reduce((best, p) => p.units_sold > best.units_sold ? p : best, top_products[0]);
    const avg_margin = Math.round(top_products.reduce((s, p) => s + p.margin_pct, 0) / top_products.length);

    const categories = ['Bread', 'Pastries', 'Cakes', 'Cookies', 'Beverages'];
    const product_performance = Array.from({ length: total_products }, (_, i) => ({
      id: `prod_${i + 1}`,
      name: `Product ${i + 1}`,
      category: categories[i % categories.length],
      units_sold: Math.round(Math.random() * 60 + 5) * days,
      revenue: Math.round(Math.random() * 400 + 50) * days,
      margin_pct: Math.round(Math.random() * 25 + 50),
      stock_remaining: Math.round(Math.random() * 30 + 5),
    }));

    const category_summary = categories.map(cat => {
      const cat_products = product_performance.filter(p => p.category === cat);
      return {
        category: cat,
        products: cat_products.length,
        units_sold: cat_products.reduce((s, p) => s + p.units_sold, 0),
        revenue: cat_products.reduce((s, p) => s + p.revenue, 0),
        avg_margin: cat_products.length ? Math.round(cat_products.reduce((s, p) => s + p.margin_pct, 0) / cat_products.length) : 0,
      };
    });

    return NextResponse.json({
      from,
      to,
      store_id,
      category,
      total_products,
      units_sold,
      top_seller: { id: top_seller.id, name: top_seller.name, units_sold: top_seller.units_sold },
      avg_margin,
      top_products,
      product_performance,
      category_summary,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
