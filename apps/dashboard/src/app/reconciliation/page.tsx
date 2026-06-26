'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ClipboardCheck,
  Store,
  Heart,
  TrendingUp,
  Banknote,
  ArrowRight,
  FileText,
  BarChart3,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';

const stores = [
  { name: 'Downtown Bakery', date: '2026-06-21', status: 'completed' as const, stockVar: 350, cashVar: 120, healthScore: 92 },
  { name: 'Mall Kiosk', date: '2026-06-21', status: 'draft' as const, stockVar: -180, cashVar: -60, healthScore: 65 },
  { name: 'Warehouse', date: '2026-06-20', status: 'verified' as const, stockVar: -20, cashVar: 340, healthScore: 88 },
  { name: 'Food Truck', date: '2026-06-21', status: 'draft' as const, stockVar: 1250, cashVar: -80, healthScore: 45 },
];

const statusLabels: Record<string, string> = {
  draft: 'Draft',
  completed: 'Completed',
  verified: 'Verified',
};

const statusBadgeColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  completed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  verified: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
};

const healthTrend = [
  { day: 'Jun 15', score: 78 },
  { day: 'Jun 16', score: 82 },
  { day: 'Jun 17', score: 75 },
  { day: 'Jun 18', score: 88 },
  { day: 'Jun 19', score: 84 },
  { day: 'Jun 20', score: 91 },
  { day: 'Jun 21', score: 87 },
];

const recentReconciliations = [
  { id: '1', store: 'Downtown Bakery', date: '2026-06-20', status: 'verified' as const, stockVar: -45, cashVar: 30, healthScore: 94 },
  { id: '2', store: 'Mall Kiosk', date: '2026-06-20', status: 'verified' as const, stockVar: 110, cashVar: -25, healthScore: 72 },
  { id: '3', store: 'Warehouse', date: '2026-06-19', status: 'verified' as const, stockVar: 0, cashVar: 0, healthScore: 100 },
  { id: '4', store: 'Food Truck', date: '2026-06-19', status: 'completed' as const, stockVar: 420, cashVar: -150, healthScore: 58 },
  { id: '5', store: 'Downtown Bakery', date: '2026-06-18', status: 'verified' as const, stockVar: -80, cashVar: 15, healthScore: 90 },
];

function formatCurrency(amount: number): string {
  return `₹${Math.abs(amount).toLocaleString('en-IN')}`;
}

function varianceDisplay(amount: number): { text: string; color: string } {
  const prefix = amount > 0 ? '+' : '';
  const text = `${prefix}${formatCurrency(amount)}`;
  const color = amount > 0 ? 'text-red-600' : 'text-green-600';
  return { text, color };
}

function healthScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400';
  if (score >= 60) return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950 dark:text-yellow-400';
  return 'text-red-600 bg-red-50 dark:bg-red-950 dark:text-red-400';
}

function StatCard({
  icon: Icon,
  label,
  value,
  valueColor,
}: {
  icon: typeof Store;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className={cn('mt-2 text-2xl font-bold', valueColor ?? 'text-foreground')}>
        {value}
      </p>
    </div>
  );
}

function StatProgressCard({
  label,
  reconciled,
  total,
}: {
  label: string;
  reconciled: number;
  total: number;
}) {
  const pct = Math.round((reconciled / total) * 100);
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Store className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="mt-2 text-2xl font-bold text-foreground">
        {reconciled}/{total}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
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
      <div className="h-32 rounded-xl bg-muted" />
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 flex-1 rounded bg-muted" />
              <div className="h-8 w-32 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 flex-1 rounded bg-muted" />
              <div className="h-8 w-32 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReconciliationDashboard() {
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <Skeleton />;

  const totalStockVar = stores.reduce((s, st) => s + st.stockVar, 0);
  const totalCashVar = stores.reduce((s, st) => s + st.cashVar, 0);
  const avgHealth = stores.reduce((s, st) => s + st.healthScore, 0) / stores.length;
  const reconciledCount = stores.filter((s) => s.status !== 'draft').length;

  return (
    <div className="space-y-6">
      {/* Today's Overview */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Today&apos;s Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatProgressCard label="Stores Reconciled" reconciled={reconciledCount} total={stores.length} />
          <StatCard
            icon={Heart}
            label="Avg Health Score"
            value={avgHealth.toFixed(1)}
            valueColor={avgHealth >= 80 ? 'text-green-600' : avgHealth >= 60 ? 'text-yellow-600' : 'text-red-600'}
          />
          <StatCard
            icon={TrendingUp}
            label="Total Stock Variance"
            value={varianceDisplay(totalStockVar).text}
            valueColor={totalStockVar > 0 ? 'text-red-600' : 'text-green-600'}
          />
          <StatCard
            icon={Banknote}
            label="Total Cash Variance"
            value={varianceDisplay(totalCashVar).text}
            valueColor={totalCashVar > 0 ? 'text-red-600' : 'text-green-600'}
          />
        </div>
      </div>

      {/* Health Score Trend */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Health Score Trend (Last 7 Days)</h2>
        <div className="flex items-end gap-3 sm:gap-4">
          {healthTrend.map((day) => (
            <div key={day.day} className="flex flex-1 flex-col items-center gap-1">
              <span className={cn('text-xs font-medium', healthScoreColor(day.score))}>
                {day.score}
              </span>
              <div className="flex w-full items-end justify-center">
                <div
                  className={cn('w-full max-w-[32px] rounded-t', day.score >= 80 ? 'bg-green-500' : day.score >= 60 ? 'bg-yellow-500' : 'bg-red-500')}
                  style={{ height: `${day.score}px`, minHeight: '16px' }}
                />
              </div>
              <span className="text-xs text-muted-foreground">{day.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stores Status Table */}
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Store Reconciliation Status</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Stock Var</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Cash Var</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Health</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {stores.map((store) => {
                const sv = varianceDisplay(store.stockVar);
                const cv = varianceDisplay(store.cashVar);
                return (
                  <tr key={store.name} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-foreground">{store.name}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{store.date}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', statusBadgeColors[store.status])}>
                        {statusLabels[store.status]}
                      </span>
                    </td>
                    <td className={cn('whitespace-nowrap px-6 py-4', sv.color)}>{sv.text}</td>
                    <td className={cn('whitespace-nowrap px-6 py-4', cv.color)}>{cv.text}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', healthScoreColor(store.healthScore))}>
                        {store.healthScore}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <Link
                        href={`/reconciliation/today`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                      >
                        View
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/reconciliation/today"
          className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Start Today&apos;s Reconciliation</p>
              <p className="text-sm text-muted-foreground">Begin daily count and variance check</p>
            </div>
          </div>
        </Link>
        <Link
          href="/reconciliation/reports"
          className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">View Reports</p>
              <p className="text-sm text-muted-foreground">Detailed reconciliation reports</p>
            </div>
          </div>
        </Link>
        <Link
          href="/reconciliation/analysis"
          className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Analysis</p>
              <p className="text-sm text-muted-foreground">Trends and variance analytics</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Reconciliations */}
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Reconciliations</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Stock Var</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Cash Var</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Health</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentReconciliations.map((r) => {
                const sv = varianceDisplay(r.stockVar);
                const cv = varianceDisplay(r.cashVar);
                return (
                  <tr key={r.id} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-foreground">{r.store}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{r.date}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', statusBadgeColors[r.status])}>
                        {statusLabels[r.status]}
                      </span>
                    </td>
                    <td className={cn('whitespace-nowrap px-6 py-4', sv.color)}>{sv.text}</td>
                    <td className={cn('whitespace-nowrap px-6 py-4', cv.color)}>{cv.text}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', healthScoreColor(r.healthScore))}>
                        {r.healthScore}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <Link
                        href={`/reconciliation/today`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                      >
                        View
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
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

export default function ReconciliationPage() {
  return <ReconciliationDashboard />;
}
