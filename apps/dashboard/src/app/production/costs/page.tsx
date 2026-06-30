'use client';

import { useState, useEffect } from 'react';
import { Search, DollarSign, TrendingUp, Package, Wrench } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface CostEntry {
  id: string;
  batch_number: string;
  recipe_name: string;
  ingredient_cost: number;
  labor_cost: number;
  overhead_cost: number;
  total_cost: number;
  cost_per_unit: number;
}

function formatCurrency(amount: number): string {
  return '\u20B9' + amount.toLocaleString('en-IN');
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl border bg-card shadow-sm" />
        ))}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="animate-pulse space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CostsList() {
  const [loading, setLoading] = useState(true);
  const [costData, setCostData] = useState<CostEntry[]>([]);
  const [search, setSearch] = useState('');
  const [totals, setTotals] = useState({ totalCost: 0, avgCost: 0, ingredientCost: 0, laborOverhead: 0 });

  useEffect(() => {
    const supabase = createClient();
    async function fetchCosts() {
      const { data, error } = await supabase
        .from('production_costs')
        .select('id, ingredient_cost, labor_cost, overhead_cost, total_cost, cost_per_unit, batch:production_batches(id, batch_number, recipe:recipes(name))')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (!error && data) {
        const entries = data.map((c: Record<string, unknown>) => {
          const batch = c.batch as Record<string, unknown> | null;
          const recipe = batch?.recipe as Record<string, unknown> | null;
          return {
            id: c.id as string,
            batch_number: (batch?.batch_number as string) ?? '—',
            recipe_name: (recipe?.name as string) ?? '—',
            ingredient_cost: (c.ingredient_cost as number) ?? 0,
            labor_cost: (c.labor_cost as number) ?? 0,
            overhead_cost: (c.overhead_cost as number) ?? 0,
            total_cost: (c.total_cost as number) ?? 0,
            cost_per_unit: (c.cost_per_unit as number) ?? 0,
          };
        });
        setCostData(entries);

        const totalCost = entries.reduce((s, e) => s + e.total_cost, 0);
        const ingredientCost = entries.reduce((s, e) => s + e.ingredient_cost, 0);
        const laborOverhead = entries.reduce((s, e) => s + e.labor_cost + e.overhead_cost, 0);
        setTotals({
          totalCost,
          avgCost: entries.length > 0 ? Math.round(totalCost / entries.length) : 0,
          ingredientCost,
          laborOverhead,
        });
      }
      setLoading(false);
    }
    fetchCosts();
  }, []);

  const filtered = costData.filter((entry) => {
    const q = search.toLowerCase();
    return !search || entry.batch_number.toLowerCase().includes(q);
  });

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Total Cost This Month
              </p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(totals.totalCost)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Avg Cost Per Batch
              </p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(totals.avgCost)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Ingredient Cost
              </p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(totals.ingredientCost)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Labor + Overhead
              </p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(totals.laborOverhead)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by batch number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch #</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Recipe</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Ingredient Cost</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Labor Cost</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Overhead</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Cost</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Cost / Unit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((entry) => (
              <tr key={entry.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 text-sm font-mono text-foreground">{entry.batch_number}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{entry.recipe_name}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.ingredient_cost)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.labor_cost)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.overhead_cost)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium tabular-nums text-foreground">{formatCurrency(entry.total_cost)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.cost_per_unit)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-muted-foreground">
                  No cost entries found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CostsPage() {
  return <CostsList />;
}
