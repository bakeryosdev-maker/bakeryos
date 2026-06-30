'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface BatchData {
  id: string;
  batch_number: string;
  recipe_name: string;
  store_name: string;
  quantity: number;
  yield_quantity: number | null;
  yield_unit: string;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  production_date: string;
}

const statuses = ['All', 'Planned', 'In Progress', 'Completed', 'Cancelled'];

const statusColors: Record<string, string> = {
  planned: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  in_progress: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
};

const statusLabels: Record<string, string> = {
  planned: 'Planned',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-muted" />
        <div className="flex gap-2">
          <div className="h-10 w-36 animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="animate-pulse space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BatchesPage() {
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState<BatchData[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const supabase = createClient();
    async function fetchBatches() {
      const { data, error } = await supabase
        .from('production_batches')
        .select('id, batch_number, quantity, yield_quantity, yield_unit, status, production_date, recipe:recipes(name), store:stores(name)')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setBatches(data.map((b: Record<string, unknown>) => ({
          id: b.id as string,
          batch_number: b.batch_number as string,
          recipe_name: (b.recipe as Record<string, unknown> | null)?.name as string ?? '—',
          store_name: (b.store as Record<string, unknown> | null)?.name as string ?? '—',
          quantity: b.quantity as number,
          yield_quantity: b.yield_quantity as number | null,
          yield_unit: b.yield_unit as string,
          status: b.status as BatchData['status'],
          production_date: b.production_date as string,
        })));
      }
      setLoading(false);
    }
    fetchBatches();
  }, []);

  const filtered = batches.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      b.batch_number.toLowerCase().includes(q) ||
      b.recipe_name.toLowerCase().includes(q);
    const matchStatus =
      statusFilter === 'All' ||
      b.status === statusFilter.toLowerCase().replace(' ', '_');
    return matchSearch && matchStatus;
  });

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by batch number or recipe..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <Link
          href="/production/batches/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Batch
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch #</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Recipe</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Qty</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Yield</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((batch) => (
              <tr key={batch.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="font-mono text-sm font-medium text-foreground">{batch.batch_number}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{batch.recipe_name}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{batch.store_name}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{batch.quantity}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  {batch.status === 'cancelled' ? '—' : `${batch.yield_quantity ?? 0} ${batch.yield_unit}`}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{batch.production_date}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', statusColors[batch.status])}>
                    {statusLabels[batch.status]}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link
                    href={`/production/batches/${batch.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-muted-foreground">
                  No batches found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Page() {
  return <BatchesPage />;
}
