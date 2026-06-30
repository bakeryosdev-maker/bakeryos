'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, ArrowUpDown, Package, Wrench, Leaf } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface VarianceEntry {
  id: string;
  batch_number: string;
  recipe_name: string;
  variance_type: string;
  expected_value: number;
  actual_value: number;
  variance_amount: number;
  variance_percentage: number;
  reason: string;
}

const varianceTypes = ['All', 'ingredient', 'labor', 'overhead', 'yield'] as const;

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  ingredient: Package,
  labor: Wrench,
  overhead: ArrowUpDown,
  yield: Leaf,
};

const typeColors: Record<string, string> = {
  ingredient: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  labor: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  overhead: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  yield: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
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
  const [varianceData, setVarianceData] = useState<VarianceEntry[]>([]);
  const [typeFilter, setTypeFilter] = useState('All');
  const [stats, setStats] = useState({ totalVariance: 0, batchesWithVariance: 0, avgVariancePercent: 0 });

  useEffect(() => {
    const supabase = createClient();
    async function fetchVariances() {
      const { data, error } = await supabase
        .from('production_variances')
        .select('id, variance_type, expected_value, actual_value, variance_amount, variance_percentage, reason, batch:production_batches(id, batch_number, recipe:recipes(name))')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (!error && data) {
        const entries = data.map((v: Record<string, unknown>) => {
          const batch = v.batch as Record<string, unknown> | null;
          const recipe = batch?.recipe as Record<string, unknown> | null;
          return {
            id: v.id as string,
            batch_number: (batch?.batch_number as string) ?? '—',
            recipe_name: (recipe?.name as string) ?? '—',
            variance_type: v.variance_type as string,
            expected_value: (v.expected_value as number) ?? 0,
            actual_value: (v.actual_value as number) ?? 0,
            variance_amount: (v.variance_amount as number) ?? 0,
            variance_percentage: (v.variance_percentage as number) ?? 0,
            reason: (v.reason as string) ?? '',
          };
        });
        setVarianceData(entries);

        const totalVariance = entries.reduce((s, e) => s + Math.abs(e.variance_amount), 0);
        const batchIds = new Set(entries.filter((e) => e.variance_amount !== 0).map((e) => e.batch_number));
        const avgPct = entries.length > 0
          ? entries.reduce((s, e) => s + Math.abs(e.variance_percentage), 0) / entries.length
          : 0;
        setStats({
          totalVariance,
          batchesWithVariance: batchIds.size,
          avgVariancePercent: Math.round(avgPct * 100) / 100,
        });
      }
      setLoading(false);
    }
    fetchVariances();
  }, []);

  const filtered = varianceData.filter((entry) => {
    return typeFilter === 'All' || entry.variance_type === typeFilter;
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
              <p className="text-xl font-bold text-foreground">{formatCurrency(stats.totalVariance)}</p>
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
              <p className="text-xl font-bold text-foreground">{stats.batchesWithVariance}</p>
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
              <p className="text-xl font-bold text-foreground">{stats.avgVariancePercent}%</p>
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
            {type === 'All' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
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
              const isHighVariance = Math.abs(entry.variance_percentage) > 5;
              const TypeIcon = typeIcons[entry.variance_type];
              return (
                <tr
                  key={entry.id}
                  className={cn(
                    'transition-colors hover:bg-muted/30',
                    isHighVariance && 'bg-destructive/5 dark:bg-yellow-950/20',
                  )}
                >
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-mono text-foreground">{entry.batch_number}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{entry.recipe_name}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                      typeColors[entry.variance_type] || 'bg-gray-100 text-gray-700',
                    )}>
                      {TypeIcon && <TypeIcon className="h-3 w-3" />}
                      {entry.variance_type.charAt(0).toUpperCase() + entry.variance_type.slice(1)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.expected_value)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{formatCurrency(entry.actual_value)}</td>
                  <td className={cn(
                    'whitespace-nowrap px-4 py-3 text-right text-sm font-medium tabular-nums',
                    entry.variance_amount > 0 ? 'text-destructive' : entry.variance_amount < 0 ? 'text-green-600 dark:text-green-400' : 'text-foreground',
                  )}>
                    {entry.variance_amount > 0 ? '+' : ''}{formatCurrency(entry.variance_amount)}
                  </td>
                  <td className={cn(
                    'whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums',
                    isHighVariance ? 'text-destructive font-medium' : 'text-foreground',
                  )}>
                    {entry.variance_percentage > 0 ? '+' : ''}{entry.variance_percentage.toFixed(2)}%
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
