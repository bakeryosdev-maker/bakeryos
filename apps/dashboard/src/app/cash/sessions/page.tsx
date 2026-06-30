'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface SessionData {
  id: string;
  session_number: string;
  register_name: string;
  store_name: string;
  opening_balance: number;
  closing_balance: number | null;
  expected_balance: number;
  status: 'open' | 'closed';
  opened_at: string;
  closed_at: string | null;
}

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
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const supabase = createClient();
    async function fetchSessions() {
      const { data, error } = await supabase
        .from('cash_sessions')
        .select('id, session_number, opening_balance, closing_balance, expected_balance, status, opened_at, closed_at, cash_registers(name), stores(name)')
        .order('opened_at', { ascending: false });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      const mapped: SessionData[] = (data ?? []).map((s: any) => ({
        id: s.id,
        session_number: s.session_number,
        register_name: s.cash_registers?.name ?? '—',
        store_name: s.stores?.name ?? '—',
        opening_balance: s.opening_balance,
        closing_balance: s.closing_balance,
        expected_balance: s.expected_balance,
        status: s.status,
        opened_at: s.opened_at,
        closed_at: s.closed_at,
      }));
      setSessions(mapped);
      setLoading(false);
    }
    fetchSessions();
  }, []);

  const filtered = sessions.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      s.session_number.toLowerCase().includes(q) ||
      s.register_name.toLowerCase().includes(q);
    const matchStatus =
      statusFilter === 'All' || s.status === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  if (loading) return <Skeleton />;

  if (error) {
    return <div className="py-12 text-center text-destructive">{error}</div>;
  }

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
                  {session.session_number}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {session.register_name}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {session.store_name}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  ₹{session.opening_balance.toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  ₹{session.expected_balance.toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  {session.closing_balance !== null
                    ? `₹${session.closing_balance.toLocaleString('en-IN')}`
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
                  {new Date(session.opened_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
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
