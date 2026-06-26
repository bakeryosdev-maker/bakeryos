'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, ArrowUpDown, Package, Wrench, Leaf } from 'lucide-react';
import { cn } from '@bakeryos/ui';
interface VarianceEntry {
  id: string;
  batchNumber: string;
  recipe: string;
  type: 'Ingredient' | 'Labor' | 'Overhead' | 'Yield';
  expected: number;
  actual: number;
  variance: number;
  variancePercent: number;
  reason: string;
}

const varianceData: VarianceEntry[] = [
  { id: '1', batchNumber: 'B-2026-001', recipe: 'Classic Sourdough', type: 'Ingredient', expected: 4200, actual: 4480, variance: 280, variancePercent: 6.67, reason: 'Flour price increase' },
  { id: '2', batchNumber: 'B-2026-002', recipe: 'Butter Croissant', type: 'Labor', expected: 2000, actual: 2200, variance: 200, variancePercent: 10.00, reason: 'Overtime due to staff shortage' },
  { id: '3', batchNumber: 'B-2026-003', recipe: 'Chocolate Chip Cookies', type: 'Overhead', expected: 950, actual: 980, variance: 30, variancePercent: 3.16, reason: '' },
  { id: '4', batchNumber: 'B-2026-004', recipe: 'Blueberry Muffins', type: 'Ingredient', expected: 5100, actual: 5230, variance: 130, variancePercent: 2.55, reason: '' },
  { id: '5', batchNumber: 'B-2026-005', recipe: 'Cinnamon Roll Dough', type: 'Yield', expected: 6800, actual: 6520, variance: -280, variancePercent: -4.12, reason: 'Higher dough hydration reduced yield' },
  { id: '6', batchNumber: 'B-2026-006', recipe: 'Banana Bread', type: 'Labor', expected: 1600, actual: 1680, variance: 80, variancePercent: 5.00, reason: '' },
  { id: '7', batchNumber: 'B-2026-007', recipe: 'Fudgy Brownies', type: 'Overhead', expected: 1150, actual: 1320, variance: 170, variancePercent: 14.78, reason: 'Unexpected equipment maintenance' },
  { id: '8', batchNumber: 'B-2026-008', recipe: 'Apple Pie Filling', type: 'Yield', expected: 9850, actual: 9850, variance: 0, variancePercent: 0.00, reason: '' },
];

const varianceTypes = ['All', 'Ingredient', 'Labor', 'Overhead', 'Yield'] as const;

const totalVariance = 1850;
const batchesWithVariance = 3;
const avgVariancePercent = 4.2;

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Ingredient: Package,
  Labor: Wrench,
  Overhead: ArrowUpDown,
  Yield: Leaf,
};

const typeColors: Record<string, string> = {
  Ingredient: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Labor: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Overhead: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Yield: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
};

function formatCurrency(amount: number): string {
  return '\u20B9' + amount.toLocaleString('en-IN');
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl border bg-card shadow-sm" />
        ))}
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-9 w-24 animate-pulse rounded-lg bg-muted" />
        ))}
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
              <div className="h-10 w-28 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function VariancesList() {
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = varianceData.filter((entry) => {
    return typeFilter === 'All' || entry.type === typeFilter;
  });

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Total Variance
              </p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(totalVariance)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <ArrowUpDown className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Batches with Variance
              </p>
              <p className="text-xl font-bold text-foreground">{batchesWithVariance}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Avg Variance %
              </p>
              <p className="text-xl font-bold text-foreground">{avgVariancePercent}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {varianceTypes.map((type) => (
          <button
            key={type}
            onClick={() => setTypeFilter(type)}
            className={cn(
              'rounded-lg px-4 py-1.5 text-sm font-medium transition-colors',
              typeFilter === type
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted text-muted-foreground hover:bg-muted/80',
            )}
          >
            {type === 'All' ? 'All' : type}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch #</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Recipe</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Expected (₹)</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actual (₹)</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Variance (₹)</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Variance %</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((entry) => {
              const isHighVariance = Math.abs(entry.variancePercent) > 5;
              const TypeIcon = typeIcons[entry.type];
              return (
                <tr
                  key={entry.id}
                  className={cn(
                    'transition-colors hover:bg-muted/30',
                    isHighVariance && 'bg-destructive/5 dark:bg-yellow-950/20',
                  )}
                >
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-mono text-foreground">{entry.batchNumber}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{entry.recipe}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                      typeColors[entry.type],
                    )}>
                      {TypeIcon && <TypeIcon className="h-3 w-3" />}
                      {entry.type}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.expected)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.actual)}</td>
                  <td className={cn(
                    'whitespace-nowrap px-4 py-3 text-right text-sm font-medium tabular-nums',
                    entry.variance > 0 ? 'text-destructive' : entry.variance < 0 ? 'text-green-600 dark:text-green-400' : 'text-foreground',
                  )}>
                    {entry.variance > 0 ? '+' : ''}{formatCurrency(entry.variance)}
                  </td>
                  <td className={cn(
                    'whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums',
                    isHighVariance ? 'text-destructive font-medium' : 'text-foreground',
                  )}>
                    {entry.variancePercent > 0 ? '+' : ''}{entry.variancePercent.toFixed(2)}%
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground max-w-[200px] truncate">
                    {entry.reason || '—'}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-muted-foreground">
                  No variance entries found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function VariancesPage() {
  return <VariancesList />;
}
