'use client';

import { useState, useEffect, useMemo } from 'react';
import { BookOpen, Filter, Download } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface LedgerEntry {
  id: string;
  created_at: string;
  session_number: string;
  transaction_type: 'opening' | 'expense' | 'withdrawal' | 'bank_deposit' | 'closing' | 'adjustment';
  description: string;
  amount: number;
  balance_after: number | null;
}

const typeLabels: Record<string, string> = {
  opening: 'Opening',
  expense: 'Expense',
  withdrawal: 'Withdrawal',
  bank_deposit: 'Bank Deposit',
  closing: 'Closing',
  adjustment: 'Adjustment',
};

const typeBadges: Record<string, string> = {
  opening: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  expense: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  withdrawal: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  bank_deposit: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  closing: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
  adjustment: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
};

const typeFilterOptions = ['All', 'Opening', 'Expense', 'Withdrawal', 'Bank Deposit', 'Adjustment'];

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex flex-wrap gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 w-48 rounded-lg bg-muted" />
        ))}
      </div>
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 w-32 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 flex-1 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CashLedger() {
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const supabase = createClient();
    async function fetchEntries() {
      const { data, error } = await supabase
        .from('cash_transactions')
        .select('id, created_at, transaction_type, description, amount, balance_after, session_number:cash_sessions(session_number)')
        .order('created_at', { ascending: false });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      const mapped: LedgerEntry[] = (data ?? []).map((e: any) => ({
        id: e.id,
        created_at: e.created_at,
        session_number: e.cash_sessions?.session_number ?? '—',
        transaction_type: e.transaction_type,
        description: e.description,
        amount: e.amount,
        balance_after: e.balance_after,
      }));
      setEntries(mapped);
      setLoading(false);
    }
    fetchEntries();
  }, []);

  const filtered = useMemo(() => {
    let filtered = [...entries];

    if (fromDate) {
      filtered = filtered.filter((e) => e.created_at >= fromDate);
    }
    if (toDate) {
      filtered = filtered.filter((e) => e.created_at <= toDate + 'T23:59:59');
    }
    if (typeFilter !== 'All') {
      const typeMap: Record<string, string> = {
        'Opening': 'opening',
        'Expense': 'expense',
        'Withdrawal': 'withdrawal',
        'Bank Deposit': 'bank_deposit',
        'Adjustment': 'adjustment',
      };
      filtered = filtered.filter((e) => e.transaction_type === typeMap[typeFilter]);
    }

    return filtered.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [entries, fromDate, toDate, typeFilter]);

  const { totalIn, totalOut } = useMemo(() => {
    let inSum = 0, outSum = 0;
    filtered.forEach((e) => {
      if (e.amount > 0) inSum += e.amount;
      else outSum += Math.abs(e.amount);
    });
    return { totalIn: inSum, totalOut: outSum };
  }, [filtered]);

  const formatCurrency = (value: number) =>
    Math.abs(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

  if (loading) return <Skeleton />;

  if (error) {
    return <div className="py-12 text-center text-destructive">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Cash Ledger</h2>
            <p className="text-sm text-muted-foreground">Chronological view of all cash transactions</p>
          </div>
        </div>
        <button onClick={() => alert('Exporting...')} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm text-foreground transition-colors hover:bg-muted">
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filters:</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">From</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">To</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">Type</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {typeFilterOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date/Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Session #</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Description</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">In (₹)</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Out (₹)</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Balance (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((entry) => (
                <tr key={entry.id} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-3 text-foreground">
                    {new Date(entry.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-foreground">{entry.session_number}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', typeBadges[entry.transaction_type] ?? '')}>
                      {typeLabels[entry.transaction_type] ?? entry.transaction_type}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-foreground">{entry.description}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-green-600">
                    {entry.amount > 0 ? formatCurrency(entry.amount) : '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-red-600">
                    {entry.amount < 0 ? formatCurrency(entry.amount) : '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-foreground">
                    {entry.balance_after !== null ? formatCurrency(entry.balance_after) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-border bg-muted/30">
              <tr>
                <td colSpan={4} className="px-4 py-3 text-right text-sm font-semibold text-foreground">Totals</td>
                <td className="px-4 py-3 text-right text-sm font-semibold text-green-600">{formatCurrency(totalIn)}</td>
                <td className="px-4 py-3 text-right text-sm font-semibold text-red-600">{formatCurrency(totalOut)}</td>
                <td className="px-4 py-3 text-right text-sm font-semibold text-foreground">{formatCurrency(totalIn - totalOut)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BookOpen className="mb-3 h-12 w-12 text-muted-foreground/40" />
            <p className="text-sm font-medium text-foreground">No transactions found</p>
            <p className="text-xs text-muted-foreground">Try adjusting your date range or type filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CashLedgerPage() {
  return <CashLedger />;
}
