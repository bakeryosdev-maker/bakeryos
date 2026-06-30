'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Package,
  FlaskConical,
  Truck,
  DollarSign,
  ArrowUpDown,
  Layers,
  ChefHat,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface RecentBatch {
  id: string;
  batch_number: string;
  recipe_name: string;
  store_name: string;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  production_date: string;
}

const statusColors: Record<string, string> = {
  planned: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  in_progress: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
};

const statusLabels: Record<string, string> = {
  planned: 'Planned',
  in_progress: 'In Progress',
  completed: 'Completed',
};

function StatCard({ icon: Icon, label, value }: { icon: typeof Layers; label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-20 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 flex-1 rounded bg-muted" />
              <div className="h-8 w-32 rounded bg-muted" />
              <div className="h-8 w-32 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-28 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductionDashboard() {
  const [loading, setLoading] = useState(true);
  const [recentBatches, setRecentBatches] = useState<RecentBatch[]>([]);
  const [stats, setStats] = useState({ activeBatches: 0, totalRecipes: 0, yieldThisMonth: 0, variances: 0 });

  useEffect(() => {
    const supabase = createClient();

    async function fetchData() {
      const [batchesRes, recipesRes, costsRes, variancesRes] = await Promise.all([
        supabase
          .from('production_batches')
          .select('id, batch_number, status, production_date, recipe:recipes(name), store:stores(name)')
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('recipes')
          .select('id', { count: 'exact', head: true })
          .is('deleted_at', null),
        supabase
          .from('production_batches')
          .select('yield_quantity, quantity')
          .is('deleted_at', null)
          .gte('production_date', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]),
        supabase
          .from('production_variances')
          .select('id', { count: 'exact', head: true })
          .is('deleted_at', null),
      ]);

      const batches = (batchesRes.data ?? []).map((b: Record<string, unknown>) => ({
        id: b.id as string,
        batch_number: b.batch_number as string,
        recipe_name: (b.recipe as Record<string, unknown> | null)?.name as string ?? '—',
        store_name: (b.store as Record<string, unknown> | null)?.name as string ?? '—',
        status: b.status as RecentBatch['status'],
        production_date: b.production_date as string,
      }));

      const activeBatches = batches.filter((b) => b.status === 'in_progress' || b.status === 'planned').length;
      const yieldThisMonth = (costsRes.data ?? []).reduce((sum: number, b: Record<string, unknown>) => sum + ((b.yield_quantity as number) ?? (b.quantity as number) ?? 0), 0);

      setRecentBatches(batches);
      setStats({
        activeBatches,
        totalRecipes: recipesRes.count ?? 0,
        yieldThisMonth,
        variances: variancesRes.count ?? 0,
      });
      setLoading(false);
    }

    fetchData();
  }, []);

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Layers} label="Active Batches" value={String(stats.activeBatches)} />
        <StatCard icon={ChefHat} label="Total Recipes" value={String(stats.totalRecipes)} />
        <StatCard icon={Calendar} label="Batch Yield This Month" value={`${stats.yieldThisMonth.toLocaleString()} units`} />
        <StatCard icon={AlertTriangle} label="Variances" value={String(stats.variances)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/production/recipes" className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Recipes</p>
              <p className="text-sm text-muted-foreground">Create and manage production recipes</p>
            </div>
          </div>
        </Link>
        <Link href="/production/ingredients" className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Ingredients</p>
              <p className="text-sm text-muted-foreground">Track and manage ingredient inventory</p>
            </div>
          </div>
        </Link>
        <Link href="/production/batches" className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Batches</p>
              <p className="text-sm text-muted-foreground">View and manage production batches</p>
            </div>
          </div>
        </Link>
        <Link href="/production/dispatch" className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Dispatch</p>
              <p className="text-sm text-muted-foreground">Schedule and track dispatches</p>
            </div>
          </div>
        </Link>
        <Link href="/production/costs" className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Costs</p>
              <p className="text-sm text-muted-foreground">Analyze production costs and margins</p>
            </div>
          </div>
        </Link>
        <Link href="/production/variances" className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ArrowUpDown className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Variances</p>
              <p className="text-sm text-muted-foreground">Track batch yield and cost variances</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Batches</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch #</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Recipe</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentBatches.map((batch) => (
                <tr key={batch.id} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-foreground">{batch.batch_number}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-foreground">{batch.recipe_name}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{batch.store_name}</td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', statusColors[batch.status])}>
                      {statusLabels[batch.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{batch.production_date}</td>
                </tr>
              ))}
              {recentBatches.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted-foreground">No batches found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function ProductionPage() {
  return <ProductionDashboard />;
}
