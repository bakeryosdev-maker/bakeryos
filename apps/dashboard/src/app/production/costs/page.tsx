'use client';

import { useState, useEffect } from 'react';
import { Search, DollarSign, TrendingUp, Package, Wrench } from 'lucide-react';
import { cn } from '@bakeryos/ui';
interface CostEntry {
  id: string;
  batchNumber: string;
  recipe: string;
  ingredientCost: number;
  laborCost: number;
  overhead: number;
  totalCost: number;
  costPerUnit: number;
}

const costData: CostEntry[] = [
  { id: '1', batchNumber: 'B-2026-001', recipe: 'Classic Sourdough', ingredientCost: 4200, laborCost: 1800, overhead: 1200, totalCost: 7200, costPerUnit: 48.00 },
  { id: '2', batchNumber: 'B-2026-002', recipe: 'Butter Croissant', ingredientCost: 3850, laborCost: 2200, overhead: 1400, totalCost: 7450, costPerUnit: 62.08 },
  { id: '3', batchNumber: 'B-2026-003', recipe: 'Chocolate Chip Cookies', ingredientCost: 2900, laborCost: 1500, overhead: 950, totalCost: 5350, costPerUnit: 44.58 },
  { id: '4', batchNumber: 'B-2026-004', recipe: 'Blueberry Muffins', ingredientCost: 5100, laborCost: 2400, overhead: 1600, totalCost: 9100, costPerUnit: 75.83 },
  { id: '5', batchNumber: 'B-2026-005', recipe: 'Cinnamon Roll Dough', ingredientCost: 3600, laborCost: 1900, overhead: 1300, totalCost: 6800, costPerUnit: 56.67 },
  { id: '6', batchNumber: 'B-2026-006', recipe: 'Banana Bread', ingredientCost: 4800, laborCost: 1600, overhead: 1100, totalCost: 7500, costPerUnit: 62.50 },
  { id: '7', batchNumber: 'B-2026-007', recipe: 'Fudgy Brownies', ingredientCost: 4100, laborCost: 1700, overhead: 1150, totalCost: 6950, costPerUnit: 57.92 },
  { id: '8', batchNumber: 'B-2026-008', recipe: 'Apple Pie Filling', ingredientCost: 5600, laborCost: 2500, overhead: 1750, totalCost: 9850, costPerUnit: 82.08 },
];

const totalCostThisMonth = 45280;
const avgCostPerBatch = 3770;
const ingredientCostTotal = 32150;
const laborOverheadTotal = 13130;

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
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = costData.filter((entry) => {
    const q = search.toLowerCase();
    return !search || entry.batchNumber.toLowerCase().includes(q);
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
              <p className="text-xl font-bold text-foreground">{formatCurrency(totalCostThisMonth)}</p>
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
              <p className="text-xl font-bold text-foreground">{formatCurrency(avgCostPerBatch)}</p>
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
              <p className="text-xl font-bold text-foreground">{formatCurrency(ingredientCostTotal)}</p>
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
              <p className="text-xl font-bold text-foreground">{formatCurrency(laborOverheadTotal)}</p>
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
                <td className="whitespace-nowrap px-4 py-3 text-sm font-mono text-foreground">{entry.batchNumber}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{entry.recipe}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.ingredientCost)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.laborCost)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.overhead)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium tabular-nums text-foreground">{formatCurrency(entry.totalCost)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.costPerUnit)}</td>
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
