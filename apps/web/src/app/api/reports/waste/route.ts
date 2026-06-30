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
    const daily_waste = Math.round(Math.random() * 400 + 100);
    const total_waste_value = daily_waste * days;
    const daily_revenue = Math.round(Math.random() * 4000 + 3000);
    const waste_pct = Math.round((daily_waste / (daily_revenue + daily_waste)) * 10000) / 100;
    const units_wasted = Math.round((Math.random() * 50 + 15)) * days;

    const waste_by_category = [
      { category: 'Bread', value: Math.round(total_waste_value * 0.35), units: Math.round(units_wasted * 0.35), pct: 35 },
      { category: 'Pastries', value: Math.round(total_waste_value * 0.25), units: Math.round(units_wasted * 0.25), pct: 25 },
      { category: 'Cakes', value: Math.round(total_waste_value * 0.2), units: Math.round(units_wasted * 0.15), pct: 20 },
      { category: 'Cookies', value: Math.round(total_waste_value * 0.12), units: Math.round(units_wasted * 0.18), pct: 12 },
      { category: 'Ingredients', value: Math.round(total_waste_value * 0.08), units: Math.round(units_wasted * 0.07), pct: 8 },
    ];

    const top_waste_item = waste_by_category.reduce((max, c) => c.value > max.value ? c : max, waste_by_category[0]);

    const waste_by_product = [
      { name: 'Sourdough Loaf', category: 'Bread', units_wasted: Math.round(units_wasted * 0.2), value: Math.round(total_waste_value * 0.2) },
      { name: 'Croissant', category: 'Pastries', units_wasted: Math.round(units_wasted * 0.15), value: Math.round(total_waste_value * 0.15) },
      { name: 'Chocolate Cake', category: 'Cakes', units_wasted: Math.round(units_wasted * 0.1), value: Math.round(total_waste_value * 0.14) },
      { name: 'Baguette', category: 'Bread', units_wasted: Math.round(units_wasted * 0.12), value: Math.round(total_waste_value * 0.1) },
      { name: 'Blueberry Muffin', category: 'Pastries', units_wasted: Math.round(units_wasted * 0.08), value: Math.round(total_waste_value * 0.07) },
      { name: 'Unsold Cookies', category: 'Cookies', units_wasted: Math.round(units_wasted * 0.18), value: Math.round(total_waste_value * 0.08) },
      { name: 'Expired Ingredients', category: 'Ingredients', units_wasted: Math.round(units_wasted * 0.07), value: Math.round(total_waste_value * 0.08) },
    ];

    const daily_waste_trend = Array.from({ length: days }, (_, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      return {
        date: d.toISOString().slice(0, 10),
        waste_value: Math.round(daily_waste * (0.7 + Math.random() * 0.6)),
        units_wasted: Math.round((Math.random() * 50 + 15) * (0.7 + Math.random() * 0.6)),
        waste_pct: Math.round((Math.random() * 5 + 2) * 100) / 100,
      };
    });

    return NextResponse.json({
      from,
      to,
      store_id,
      category,
      total_waste_value,
      waste_pct,
      top_waste_item: { category: top_waste_item.category, value: top_waste_item.value },
      units_wasted,
      waste_by_category,
      waste_by_product,
      daily_waste_trend,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
