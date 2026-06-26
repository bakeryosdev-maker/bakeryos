'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, DollarSign, ClipboardList, TrendingUp } from 'lucide-react';
import { cn } from '@bakeryos/ui';
interface DifferenceRecord {
  id: string;
  sessionNumber: string;
  registerName: string;
  expectedAmount: number;
  actualAmount: number;
  difference: number;
  reason: string;
  date: string;
}

const differenceRecords: DifferenceRecord[] = [
  { id: '1', sessionNumber: 'CSH-26-00001', registerName: 'Main Counter', expectedAmount: 45280, actualAmount: 45130, difference: -150, reason: 'Cash miscount or misplaced', date: '2026-06-21' },
  { id: '2', sessionNumber: 'CSH-26-00002', registerName: 'Register 2', expectedAmount: 28300, actualAmount: 28400, difference: 100, reason: 'Rounding difference', date: '2026-06-21' },
  { id: '3', sessionNumber: 'CSH-26-00003', registerName: 'Drive Thru', expectedAmount: 15750, actualAmount: 15700, difference: -50, reason: 'Minor discrepancy', date: '2026-06-20' },
  { id: '4', sessionNumber: 'CSH-26-00004', registerName: 'Kiosk 1', expectedAmount: 12000, actualAmount: 11750, difference: -250, reason: 'Possible data entry error', date: '2026-06-20' },
  { id: '5', sessionNumber: 'CSH-26-00005', registerName: 'Cafe Counter', expectedAmount: 22450, actualAmount: 22480, difference: 30, reason: 'Customer change variance', date: '2026-06-19' },
  { id: '6', sessionNumber: 'CSH-26-00006', registerName: 'Main Counter (Night)', expectedAmount: 18900, actualAmount: 18620, difference: -280, reason: 'Unverified withdrawal', date: '2026-06-19' },
];

function StatCard({ icon: Icon, label, value }: { icon: typeof DollarSign; label: string; value: string }) {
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
    <div className="animate-pulse space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CashDifferences() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const totalDifferences = differenceRecords.reduce((sum, r) => sum + Math.abs(r.difference), 0);
  const sessionsWithDiff = differenceRecords.filter((r) => r.difference !== 0).length;
  const avgDiff = Math.round(totalDifferences / sessionsWithDiff);

  const formatCurrency = (value: number) =>
    Math.abs(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Cash Differences</h2>
          <p className="text-sm text-muted-foreground">Track and resolve cash register discrepancies</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={DollarSign} label="Total Differences" value={'₹' + totalDifferences.toLocaleString('en-IN')} />
        <StatCard icon={ClipboardList} label="Sessions with Diff" value={String(sessionsWithDiff)} />
        <StatCard icon={TrendingUp} label="Avg Diff per Session" value={'₹' + avgDiff.toLocaleString('en-IN')} />
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Session #</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Register</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Expected (₹)</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actual (₹)</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Diff (₹)</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">%</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {differenceRecords.map((record) => {
                const pct = ((record.difference / record.expectedAmount) * 100).toFixed(2);
                const isLarge = Math.abs(record.difference) > 100;

                return (
                  <tr
                    key={record.id}
                    className={cn(
                      'transition-colors hover:bg-muted/30',
                      isLarge && 'bg-destructive/5',
                    )}
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-foreground">{record.sessionNumber}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-foreground">{record.registerName}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-foreground">{formatCurrency(record.expectedAmount)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-foreground">{formatCurrency(record.actualAmount)}</td>
                    <td
                      className={cn(
                        'whitespace-nowrap px-4 py-3 text-right font-medium',
                        record.difference < 0 ? 'text-red-600' : 'text-green-600',
                      )}
                    >
                      {record.difference > 0 ? '+' : ''}{formatCurrency(record.difference)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-muted-foreground">
                      {record.difference > 0 ? '+' : ''}{pct}%
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-foreground">{record.reason}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{record.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function CashDifferencesPage() {
  return <CashDifferences />;
}
