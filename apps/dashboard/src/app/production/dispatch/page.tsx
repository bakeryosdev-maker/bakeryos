'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search, Truck, ChevronRight } from 'lucide-react';
import { cn } from '@bakeryos/ui';
interface DispatchEntry {
  id: string;
  dispatchNumber: string;
  storeName: string;
  destinationStoreName: string;
  status: 'pending' | 'dispatched' | 'in_transit' | 'delivered' | 'cancelled';
  dispatchedAt: string;
  itemCount: number;
}

const dispatches: DispatchEntry[] = [
  { id: '1', dispatchNumber: 'DSP-001', storeName: 'Downtown Bakery', destinationStoreName: 'Westside Warehouse', status: 'pending', dispatchedAt: '2026-06-21', itemCount: 3 },
  { id: '2', dispatchNumber: 'DSP-002', storeName: 'Westside Warehouse', destinationStoreName: 'Central Cafe', status: 'dispatched', dispatchedAt: '2026-06-20', itemCount: 5 },
  { id: '3', dispatchNumber: 'DSP-003', storeName: 'Downtown Bakery', destinationStoreName: 'Mall Outlet', status: 'in_transit', dispatchedAt: '2026-06-19', itemCount: 2 },
  { id: '4', dispatchNumber: 'DSP-004', storeName: 'Central Cafe', destinationStoreName: 'East Side Bakery', status: 'delivered', dispatchedAt: '2026-06-18', itemCount: 4 },
  { id: '5', dispatchNumber: 'DSP-005', storeName: 'East Side Bakery', destinationStoreName: 'Airport Kiosk', status: 'cancelled', dispatchedAt: '2026-06-17', itemCount: 1 },
  { id: '6', dispatchNumber: 'DSP-006', storeName: 'Mall Outlet', destinationStoreName: 'Downtown Bakery', status: 'pending', dispatchedAt: '2026-06-16', itemCount: 6 },
  { id: '7', dispatchNumber: 'DSP-007', storeName: 'Central Cafe', destinationStoreName: 'Westside Warehouse', status: 'dispatched', dispatchedAt: '2026-06-15', itemCount: 3 },
  { id: '8', dispatchNumber: 'DSP-008', storeName: 'Airport Kiosk', destinationStoreName: 'Mall Outlet', status: 'delivered', dispatchedAt: '2026-06-14', itemCount: 2 },
];

const statuses = ['All', 'pending', 'dispatched', 'in_transit', 'delivered', 'cancelled'];

const statusBadge: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  dispatched: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  in_transit: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400',
};

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-muted" />
        <div className="flex gap-2">
          <div className="h-10 w-36 animate-pulse rounded-lg bg-muted" />
          <div className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="animate-pulse space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-12 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DispatchList() {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = dispatches.filter((d) => {
    const matchSearch = !search || d.dispatchNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-foreground">All Dispatches</h2>
        <div className="flex gap-2">
          <Link
            href="/production/dispatch/receive"
            className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Truck className="h-4 w-4" />
            Receive Dispatch
          </Link>
          <Link
            href="/production/dispatch/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            New Dispatch
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by dispatch number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Dispatch #</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">From</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">To</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Items</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((d) => (
              <tr key={d.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3">
                  <Link href={`/production/dispatch/${d.id}`} className="text-sm font-medium text-primary transition-colors hover:text-primary/80">
                    {d.dispatchNumber}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{d.storeName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{d.destinationStoreName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-foreground">{d.itemCount}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', statusBadge[d.status])}>
                    {d.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{d.dispatchedAt}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-muted-foreground">No dispatches found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DispatchPage() {
  return <DispatchList />;
}
