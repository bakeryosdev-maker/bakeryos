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
    const daily_batches = Math.round(Math.random() * 8 + 4);
    const total_batches = daily_batches * days;
    const daily_units = Math.round(Math.random() * 500 + 300);
    const units_produced = daily_units * days;
    const avg_yield = Math.round((Math.random() * 10 + 88) * 100) / 100;
    const avg_cost_per_batch = Math.round(Math.random() * 200 + 150);

    const daily_production = Array.from({ length: days }, (_, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      return {
        date: d.toISOString().slice(0, 10),
        batches: Math.round(daily_batches * (0.8 + Math.random() * 0.4)),
        units_produced: Math.round(daily_units * (0.8 + Math.random() * 0.4)),
        yield_pct: Math.round((Math.random() * 10 + 88) * 100) / 100,
        cost: Math.round(Math.random() * 1500 + 800),
      };
    });

    const batch_summary = [
      { product: 'Sourdough Loaf', batches: Math.round(total_batches * 0.3), units: Math.round(units_produced * 0.35), yield_pct: 94, cost_per_batch: 180 },
      { product: 'Croissant', batches: Math.round(total_batches * 0.25), units: Math.round(units_produced * 0.25), yield_pct: 91, cost_per_batch: 160 },
      { product: 'Baguette', batches: Math.round(total_batches * 0.2), units: Math.round(units_produced * 0.2), yield_pct: 96, cost_per_batch: 140 },
      { product: 'Muffins', batches: Math.round(total_batches * 0.15), units: Math.round(units_produced * 0.12), yield_pct: 89, cost_per_batch: 120 },
      { product: 'Cake', batches: Math.round(total_batches * 0.1), units: Math.round(units_produced * 0.08), yield_pct: 87, cost_per_batch: 220 },
    ];

    const ingredient_usage = [
      { ingredient: 'Flour', amount_kg: Math.round(Math.random() * 2000 + 500), cost: Math.round(Math.random() * 1500 + 500) },
      { ingredient: 'Sugar', amount_kg: Math.round(Math.random() * 500 + 200), cost: Math.round(Math.random() * 400 + 150) },
      { ingredient: 'Butter', amount_kg: Math.round(Math.random() * 400 + 150), cost: Math.round(Math.random() * 1200 + 400) },
      { ingredient: 'Eggs', amount_kg: Math.round(Math.random() * 300 + 100), cost: Math.round(Math.random() * 600 + 200) },
      { ingredient: 'Milk', amount_l: Math.round(Math.random() * 600 + 200), cost: Math.round(Math.random() * 300 + 100) },
    ];

    const total_cost = batch_summary.reduce((s, b) => s + b.cost_per_batch * b.batches, 0);
    const cost_breakdown = [
      { category: 'Raw Materials', amount: Math.round(total_cost * 0.55) },
      { category: 'Labor', amount: Math.round(total_cost * 0.25) },
      { category: 'Overhead', amount: Math.round(total_cost * 0.12) },
      { category: 'Utilities', amount: Math.round(total_cost * 0.08) },
    ];

    return NextResponse.json({
      from,
      to,
      store_id,
      total_batches,
      units_produced,
      avg_yield,
      avg_cost_per_batch,
      daily_production,
      batch_summary,
      ingredient_usage,
      cost_breakdown,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
