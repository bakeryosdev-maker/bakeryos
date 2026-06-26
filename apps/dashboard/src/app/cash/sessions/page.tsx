'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { cn } from '@bakeryos/ui';
interface SessionData {
  id: string;
  sessionNumber: string;
  registerName: string;
  storeName: string;
  openingBalance: number;
  closingBalance: number | null;
  expectedBalance: number;
  status: 'open' | 'closed';
  openedAt: string;
  closedAt: string | null;
}

const sessions: SessionData[] = [
  { id: '1', sessionNumber: 'CSH-26-00001', registerName: 'Main Counter', storeName: 'Downtown Bakery', openingBalance: 5000, closingBalance: null, expectedBalance: 12450, status: 'open', openedAt: '2026-06-21 08:00', closedAt: null },
  { id: '2', sessionNumber: 'CSH-26-00002', registerName: 'Register 2', storeName: 'Downtown Bakery', openingBalance: 3000, closingBalance: 8750, expectedBalance: 8720, status: 'closed', openedAt: '2026-06-20 08:00', closedAt: '2026-06-20 18:30' },
  { id: '3', sessionNumber: 'CSH-26-00003', registerName: 'Drive-Thru', storeName: 'Mall Kiosk', openingBalance: 2000, closingBalance: 5430, expectedBalance: 5400, status: 'closed', openedAt: '2026-06-20 09:00', closedAt: '2026-06-20 17:00' },
  { id: '4', sessionNumber: 'CSH-26-00004', registerName: 'Kiosk', storeName: 'Mall Kiosk', openingBalance: 1500, closingBalance: null, expectedBalance: 3200, status: 'open', openedAt: '2026-06-21 10:00', closedAt: null },
  { id: '5', sessionNumber: 'CSH-26-00005', registerName: 'Main Counter', storeName: 'Warehouse', openingBalance: 4000, closingBalance: 11200, expectedBalance: 11150, status: 'closed', openedAt: '2026-06-19 08:00', closedAt: '2026-06-19 17:45' },
  { id: '6', sessionNumber: 'CSH-26-00006', registerName: 'Register 2', storeName: 'Mall Kiosk', openingBalance: 2500, closingBalance: 6800, expectedBalance: 6780, status: 'closed', openedAt: '2026-06-18 09:00', closedAt: '2026-06-18 18:00' },
  { id: '7', sessionNumber: 'CSH-26-00007', registerName: 'Drive-Thru', storeName: 'Downtown Bakery', openingBalance: 1800, closingBalance: null, expectedBalance: 4100, status: 'open', openedAt: '2026-06-21 08:30', closedAt: null },
  { id: '8', sessionNumber: 'CSH-26-00008', registerName: 'Kiosk', storeName: 'Warehouse', openingBalance: 3500, closingBalance: 9200, expectedBalance: 9250, status: 'closed', openedAt: '2026-06-17 08:00', closedAt: '2026-06-17 17:30' },
];

const statuses = ['All', 'Open', 'Closed'];

const statusBadge: Record<string, string> = {
  open: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  closed: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
};

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 w-36 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="animate-pulse space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SessionsList() {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = sessions.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      s.sessionNumber.toLowerCase().includes(q) ||
      s.registerName.toLowerCase().includes(q);
    const matchStatus =
      statusFilter === 'All' || s.status === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-foreground">Cash Sessions</h2>
        <Link
          href="/cash/sessions/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Open New Session
        </Link>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by session number or register name..."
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

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Session #</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Register</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Opening</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Expected</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Closing</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Opened</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((session) => (
              <tr
                key={session.id}
                className="cursor-pointer transition-colors hover:bg-muted/30"
                onClick={() => window.location.href = `/cash/sessions/${session.id}`}
              >
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">
                  {session.sessionNumber}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {session.registerName}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {session.storeName}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  ₹{session.openingBalance.toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  ₹{session.expectedBalance.toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  {session.closingBalance !== null
                    ? `₹${session.closingBalance.toLocaleString('en-IN')}`
                    : '—'}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    statusBadge[session.status],
                  )}>
                    {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {session.openedAt}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-muted-foreground">
                  No sessions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SessionsPage() {
  return <SessionsList />;
}
