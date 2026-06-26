'use client';

import { useState } from 'react';
import {
  TrendingUp, IndianRupee, Package, Factory, Trophy,
  AlertTriangle, Heart, Activity, ArrowUpRight,
  ArrowDownRight, Download, ShoppingBag,
  Wheat, Milk, Egg, ChefHat, Timer, CheckCircle, AlertCircle, Info,
} from 'lucide-react';
import {
  formatCurrency, BarChart, FilterBar, exportToCSV,
} from '@/lib/reports';
import { useToast } from '@/components/ui/toast';
import type {
  DashboardSummary, WeeklySalesData, TopProduct, StoreRanking, Alert,
} from '@/lib/data/types';

interface DashboardContentProps {
  summary: DashboardSummary;
  weeklySales: WeeklySalesData[];
  weeklyCashFlow: WeeklySalesData[];
  topProducts: TopProduct[];
  storeRankings: StoreRanking[];
  alerts: Alert[];
  productionStats: {
    activeBatches: number;
    completedToday: number;
    totalOutput: number;
    yieldRate: number;
    wastage: number;
    costs: number;
  };
  storeOptions: { value: string; label: string }[];
}

const alertIconMap: Record<string, React.ElementType> = {
  Wheat, Milk, Egg, ChefHat, Timer, IndianRupee,
};

const healthScores = [
  { label: 'Stock Variance', score: 36, max: 40, color: 'bg-green-500' },
  { label: 'Cash Variance', score: 28, max: 30, color: 'bg-green-500' },
  { label: 'Waste Control', score: 16, max: 20, color: 'bg-yellow-500' },
  { label: 'Timeliness', score: 8, max: 10, color: 'bg-blue-500' },
];

const recentActivities = [
  { action: 'Reconciliation completed', store: 'Downtown Bakery', time: '2 min ago', type: 'success' as const },
  { action: 'Batch BCH-0045 dispatched', store: 'Warehouse', time: '15 min ago', type: 'info' as const },
  { action: 'Cash deposit ₹35,000', store: 'Mall Kiosk', time: '32 min ago', type: 'success' as const },
  { action: 'Inventory adjustment +50 units', store: 'All-Purpose Flour', time: '1 hr ago', type: 'warning' as const },
  { action: 'New supplier order placed', store: 'Milk Dairy Inc.', time: '2 hr ago', type: 'info' as const },
  { action: 'Employee shift completed', store: 'Food Truck', time: '3 hr ago', type: 'info' as const },
  { action: 'Stock variance alert', store: 'Butter', time: '4 hr ago', type: 'error' as const },
  { action: 'Production cost report generated', store: 'System', time: '5 hr ago', type: 'info' as const },
];

const activityIcons: Record<string, React.ElementType> = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const activityColors: Record<string, string> = {
  success: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  error: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  warning: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
  info: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
};

export function DashboardContent({
  summary,
  weeklySales,
  weeklyCashFlow,
  topProducts,
  storeRankings,
  alerts,
  productionStats,
  storeOptions,
}: DashboardContentProps) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [store, setStore] = useState('');
  const { showToast } = useToast();

  const formatGrowth = (val: number) => `${val > 0 ? '+' : ''}${val}%`;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Owner Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Real-time overview of your bakery empire
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              exportToCSV('owner-dashboard', ['Section', 'Value'], [['Total Sales', formatCurrency(summary.totalSales)]]);
              showToast('success', 'Dashboard exported as CSV');
            }}
            className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      <FilterBar
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
        store={store}
        onStoreChange={setStore}
        stores={storeOptions}
      />

      {/* Stat Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total Sales</p>
            <div className="rounded-lg bg-green-100 p-2 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{formatCurrency(summary.totalSales)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {summary.totalOrders} orders today
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Cash in Hand</p>
            <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <IndianRupee className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{formatCurrency(summary.cashInHand)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Across all open registers
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Stock Alerts</p>
            <div className="rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{summary.stockAlerts}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Items need attention
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Active Batches</p>
            <div className="rounded-lg bg-amber-100 p-2 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <Factory className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{productionStats.activeBatches}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {productionStats.completedToday} completed today
          </p>
        </div>
      </div>

      {/* Today's Summary + Health Score */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm lg:col-span-2">
          <div className="border-b p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Timer className="h-5 w-5 text-primary" />
              Today&apos;s Summary
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{formatCurrency(summary.totalSales)}</p>
              <p className="text-xs text-muted-foreground">Total Sales</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{summary.totalOrders}</p>
              <p className="text-xs text-muted-foreground">Orders</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{summary.batchesCompleted}</p>
              <p className="text-xs text-muted-foreground">Batches Done</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{summary.pendingReconciliation}</p>
              <p className="text-xs text-muted-foreground">Pending Recon</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(summary.cashInHand)}</p>
              <p className="text-xs text-muted-foreground">Cash in Hand</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{formatCurrency(summary.cashExpenses)}</p>
              <p className="text-xs text-muted-foreground">Expenses</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{summary.stockAlerts}</p>
              <p className="text-xs text-muted-foreground">Stock Alerts</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{summary.batchesActive}</p>
              <p className="text-xs text-muted-foreground">Active Batches</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="border-b p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Heart className="h-5 w-5 text-rose-500" />
              Health Score
            </h2>
          </div>
          <div className="p-6">
            <div className="mb-6 text-center">
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-emerald-500 text-3xl font-bold text-white shadow-lg">
                88
              </div>
              <p className="mt-2 text-sm font-medium text-foreground">Overall Health</p>
              <p className="text-xs text-muted-foreground">Good — minor improvements needed</p>
            </div>
            <div className="space-y-4">
              {healthScores.map((h) => (
                <div key={h.label}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{h.label}</span>
                    <span className="font-medium text-foreground">{h.score}/{h.max}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all ${h.color}`}
                      style={{ width: `${(h.score / h.max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="border-b p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Sales Trend
            </h2>
          </div>
          <div className="p-6">
            <BarChart data={weeklySales} height={220} color="bg-green-400" />
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="border-b p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <IndianRupee className="h-5 w-5 text-emerald-500" />
              Cash Flow
            </h2>
          </div>
          <div className="p-6">
            <BarChart data={weeklyCashFlow} height={220} color="bg-emerald-400" />
          </div>
        </div>
      </div>

      {/* Top Products + Store Ranking */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="border-b p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <ShoppingBag className="h-5 w-5 text-primary" />
              Top Products
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-4 font-medium">Product</th>
                  <th className="p-4 font-medium text-right">Sold</th>
                  <th className="p-4 font-medium text-right">Revenue</th>
                  <th className="p-4 font-medium text-right">Growth</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p) => (
                  <tr key={p.name} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="p-4 font-medium">{p.name}</td>
                    <td className="p-4 text-right text-muted-foreground">{p.sold}</td>
                    <td className="p-4 text-right font-medium">{formatCurrency(p.revenue)}</td>
                    <td className="p-4 text-right">
                      <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${
                        p.growth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}>
                        {p.growth >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {formatGrowth(p.growth)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="border-b p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Store Ranking
            </h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {storeRankings.map((s) => (
                <div
                  key={s.name}
                  className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/30"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {s.rank}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{s.name}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{formatCurrency(s.revenue)}</span>
                      <span>{s.orders} orders</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${s.health >= 80 ? 'text-green-600 dark:text-green-400' : s.health >= 70 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                      {s.health}/100
                    </p>
                    <p className={`text-xs ${s.growth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatGrowth(s.growth)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Alerts + Recent Activities */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="flex items-center justify-between border-b p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Alerts
            </h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
              {alerts.length}
            </span>
          </div>
          <div className="p-2">
            <div className="space-y-1">
              {alerts.map((alert, i) => {
                const Icon = alertIconMap[alert.icon] ?? AlertTriangle;
                const borderColor = alert.type === 'critical' ? 'border-l-red-500' : alert.type === 'warning' ? 'border-l-amber-500' : 'border-l-blue-500';
                const bgColor = alert.type === 'critical' ? 'bg-red-50 dark:bg-red-950/20' : alert.type === 'warning' ? 'bg-amber-50 dark:bg-amber-950/20' : 'bg-blue-50 dark:bg-blue-950/20';
                return (
                  <div
                    key={i}
                    className={`flex items-start gap-3 rounded-lg border-l-4 ${borderColor} ${bgColor} p-4`}
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                    <p className="text-sm text-foreground">{alert.message}</p>
                  </div>
                );
              })}
              {alerts.length === 0 && (
                <p className="p-4 text-center text-sm text-muted-foreground">No alerts</p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="border-b p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Activity className="h-5 w-5 text-primary" />
              Recent Activities
            </h2>
          </div>
          <div className="p-2">
            <div className="space-y-1">
              {recentActivities.map((a, i) => {
                const Icon = activityIcons[a.type];
                return (
                  <div key={i} className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/30">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${activityColors[a.type]}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{a.action}</p>
                      <p className="truncate text-xs text-muted-foreground">{a.store} &middot; {a.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Production Overview */}
      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Factory className="h-5 w-5 text-amber-500" />
            Production Overview
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-3 lg:grid-cols-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{productionStats.activeBatches}</p>
            <p className="text-xs text-muted-foreground">Active Batches</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{productionStats.completedToday}</p>
            <p className="text-xs text-muted-foreground">Completed Today</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{productionStats.totalOutput}</p>
            <p className="text-xs text-muted-foreground">Units Produced</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{productionStats.yieldRate}%</p>
            <p className="text-xs text-muted-foreground">Yield Rate</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">{formatCurrency(productionStats.wastage)}</p>
            <p className="text-xs text-muted-foreground">Wastage Value</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{formatCurrency(productionStats.costs)}</p>
            <p className="text-xs text-muted-foreground">Total Costs</p>
          </div>
        </div>
      </div>
    </div>
  );
}
