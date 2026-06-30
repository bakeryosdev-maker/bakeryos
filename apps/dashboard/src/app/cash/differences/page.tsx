'use client';

import { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, DollarSign, ClipboardList, TrendingUp } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface DifferenceRecord {
  id: string;
  session_number: string;
  register_name: string;
  expected_amount: number;
  actual_amount: number;
  difference: number;
  reason: string;
  created_at: string;
}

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
  const [records, setRecords] = useState<DifferenceRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    async function fetchDifferences() {
      const { data, error } = await supabase
        .from('cash_differences')
        .select('id, expected_amount, actual_amount, difference, reason, created_at, session_number:cash_sessions!inner(session_number, cash_registers(name))')
        .order('created_at', { ascending: false });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      const mapped: DifferenceRecord[] = (data ?? []).map((d: any) => ({
        id: d.id,
        session_number: d.cash_sessions?.session_number ?? '—',
        register_name: d.cash_sessions?.cash_registers?.name ?? '—',
        expected_amount: d.expected_amount,
        actual_amount: d.actual_amount,
        difference: d.difference,
        reason: d.reason ?? '',
        created_at: d.created_at,
      }));
      setRecords(mapped);
      setLoading(false);
    }
    fetchDifferences();
  }, []);

  const { totalDifferences, sessionsWithDiff, avgDiff } = useMemo(() => {
    const total = records.reduce((sum, r) => sum + Math.abs(r.difference), 0);
    const withDiff = records.filter((r) => r.difference !== 0).length;
    const avg = withDiff > 0 ? Math.round(total / withDiff) : 0;
    return { totalDifferences: total, sessionsWithDiff: withDiff, avgDiff: avg };
  }, [records]);

  const formatCurrency = (value: number) =>
    Math.abs(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

  if (loading) return <Skeleton />;

  if (error) {
    return <div className="py-12 text-center text-destructive">{error}</div>;
  }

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
              {records.map((record) => {
                const pct = record.expected_amount !== 0
                  ? ((record.difference / record.expected_amount) * 100).toFixed(2)
                  : '0.00';
                const isLarge = Math.abs(record.difference) > 100;

                return (
                  <tr
                    key={record.id}
                    className={cn(
                      'transition-colors hover:bg-muted/30',
                      isLarge && 'bg-destructive/5',
                    )}
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-foreground">{record.session_number}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-foreground">{record.register_name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-foreground">{formatCurrency(record.expected_amount)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-foreground">{formatCurrency(record.actual_amount)}</td>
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
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {new Date(record.created_at).toLocaleString('en-IN', { dateStyle: 'medium' })}
                    </td>
                  </tr>
                );
              })}
              {records.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-muted-foreground">
                    No cash differences recorded.
                  </td>
                </tr>
              )}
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
