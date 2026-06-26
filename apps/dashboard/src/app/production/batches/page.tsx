'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
interface BatchData {
  id: string;
  batchNumber: string;
  recipeName: string;
  storeName: string;
  quantity: number;
  yieldQuantity: number;
  yieldUnit: string;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  productionDate: string;
}

const batches: BatchData[] = [
  { id: '1', batchNumber: 'BCH-26-00001', recipeName: 'Sourdough Bread', storeName: 'Downtown Bakery', quantity: 50, yieldQuantity: 48, yieldUnit: 'loaves', status: 'completed', productionDate: '2026-06-20' },
  { id: '2', batchNumber: 'BCH-26-00002', recipeName: 'Butter Croissants', storeName: 'Mall Kiosk', quantity: 100, yieldQuantity: 95, yieldUnit: 'pcs', status: 'completed', productionDate: '2026-06-19' },
  { id: '3', batchNumber: 'BCH-26-00003', recipeName: 'Chocolate Cake', storeName: 'Warehouse', quantity: 20, yieldQuantity: 20, yieldUnit: 'unit', status: 'in_progress', productionDate: '2026-06-21' },
  { id: '4', batchNumber: 'BCH-26-00004', recipeName: 'Sourdough Bread', storeName: 'Mall Kiosk', quantity: 30, yieldQuantity: 30, yieldUnit: 'loaves', status: 'planned', productionDate: '2026-06-22' },
  { id: '5', batchNumber: 'BCH-26-00005', recipeName: 'Butter Croissants', storeName: 'Downtown Bakery', quantity: 60, yieldQuantity: 58, yieldUnit: 'pcs', status: 'in_progress', productionDate: '2026-06-21' },
  { id: '6', batchNumber: 'BCH-26-00006', recipeName: 'Chocolate Cake', storeName: 'Downtown Bakery', quantity: 15, yieldQuantity: 15, yieldUnit: 'unit', status: 'planned', productionDate: '2026-06-23' },
  { id: '7', batchNumber: 'BCH-26-00007', recipeName: 'Sourdough Bread', storeName: 'Warehouse', quantity: 80, yieldQuantity: 75, yieldUnit: 'loaves', status: 'completed', productionDate: '2026-06-18' },
  { id: '8', batchNumber: 'BCH-26-00008', recipeName: 'Butter Croissants', storeName: 'Warehouse', quantity: 120, yieldQuantity: 0, yieldUnit: 'pcs', status: 'cancelled', productionDate: '2026-06-17' },
];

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
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = batches.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      b.batchNumber.toLowerCase().includes(q) ||
      b.recipeName.toLowerCase().includes(q);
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
                  <span className="font-mono text-sm font-medium text-foreground">{batch.batchNumber}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{batch.recipeName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{batch.storeName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{batch.quantity}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  {batch.status === 'cancelled' ? '—' : `${batch.yieldQuantity} ${batch.yieldUnit}`}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{batch.productionDate}</td>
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
