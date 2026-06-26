'use client';

import { useState, useEffect, useMemo } from 'react';
import { BookOpen, Filter, Download } from 'lucide-react';
import { cn } from '@bakeryos/ui';
interface LedgerEntry {
  id: string;
  dateTime: string;
  sessionNumber: string;
  type: 'opening' | 'expense' | 'withdrawal' | 'bank_deposit' | 'closing' | 'adjustment';
  description: string;
  amount: number;
}

const allEntries: LedgerEntry[] = [
  { id: '1', dateTime: '2026-06-21 08:00 AM', sessionNumber: 'CSH-26-00001', type: 'opening', description: 'Session Opening Balance - Main Counter', amount: 10000 },
  { id: '2', dateTime: '2026-06-21 08:15 AM', sessionNumber: 'CSH-26-00002', type: 'opening', description: 'Session Opening Balance - Register 2', amount: 8000 },
  { id: '3', dateTime: '2026-06-21 09:30 AM', sessionNumber: 'CSH-26-00001', type: 'expense', description: 'Flour purchase - Vijay Wholesale', amount: -1800 },
  { id: '4', dateTime: '2026-06-21 10:00 AM', sessionNumber: 'CSH-26-00002', type: 'adjustment', description: 'Rounding adjustment', amount: 50 },
  { id: '5', dateTime: '2026-06-21 10:45 AM', sessionNumber: 'CSH-26-00001', type: 'withdrawal', description: 'Owner Pickup - Swaminathan', amount: -5000 },
  { id: '6', dateTime: '2026-06-21 11:30 AM', sessionNumber: 'CSH-26-00002', type: 'expense', description: 'Packing material - EcoPack Solutions', amount: -1200 },
  { id: '7', dateTime: '2026-06-21 01:00 PM', sessionNumber: 'CSH-26-00001', type: 'bank_deposit', description: 'HDFC Bank Deposit - A/C 8912', amount: -10000 },
  { id: '8', dateTime: '2026-06-20 06:30 PM', sessionNumber: 'CSH-26-00001', type: 'closing', description: 'Session Closing - Main Counter', amount: 3200 },
  { id: '9', dateTime: '2026-06-20 06:45 PM', sessionNumber: 'CSH-26-00002', type: 'closing', description: 'Session Closing - Register 2', amount: 2500 },
  { id: '10', dateTime: '2026-06-20 04:00 PM', sessionNumber: 'CSH-26-00001', type: 'withdrawal', description: 'Manager Withdrawal - Priya', amount: -2000 },
  { id: '11', dateTime: '2026-06-20 02:15 PM', sessionNumber: 'CSH-26-00002', type: 'expense', description: 'Milk supply - Daily Dairy', amount: -850 },
  { id: '12', dateTime: '2026-06-20 08:00 AM', sessionNumber: 'CSH-26-00001', type: 'opening', description: 'Session Opening Balance - Main Counter', amount: 10000 },
];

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
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const entries = useMemo(() => {
    let filtered = [...allEntries];

    if (fromDate) {
      filtered = filtered.filter((e) => e.dateTime >= fromDate);
    }
    if (toDate) {
      filtered = filtered.filter((e) => e.dateTime <= toDate + ' 11:59 PM');
    }
    if (typeFilter !== 'All') {
      const typeMap: Record<string, string> = {
        'Opening': 'opening',
        'Expense': 'expense',
        'Withdrawal': 'withdrawal',
        'Bank Deposit': 'bank_deposit',
        'Adjustment': 'adjustment',
      };
      filtered = filtered.filter((e) => e.type === typeMap[typeFilter]);
    }

    return filtered.sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  }, [fromDate, toDate, typeFilter]);

  const entriesWithBalance = useMemo(() => {
    let running = 0;
    return entries.map((entry) => {
      running += entry.amount;
      return { ...entry, balance: running };
    });
  }, [entries]);

  const { totalIn, totalOut } = useMemo(() => {
    let inSum = 0, outSum = 0;
    entries.forEach((e) => {
      if (e.amount > 0) inSum += e.amount;
      else outSum += Math.abs(e.amount);
    });
    return { totalIn: inSum, totalOut: outSum };
  }, [entries]);

  const formatCurrency = (value: number) =>
    Math.abs(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

  if (loading) return <Skeleton />;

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
              {entriesWithBalance.map((entry) => (
                <tr key={entry.id} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-3 text-foreground">{entry.dateTime}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-foreground">{entry.sessionNumber}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', typeBadges[entry.type])}>
                      {typeLabels[entry.type]}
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
                    {formatCurrency(entry.balance)}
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

        {entriesWithBalance.length === 0 && (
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
