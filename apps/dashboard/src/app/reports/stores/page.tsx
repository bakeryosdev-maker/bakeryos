'use client';

import { useState, useEffect } from 'react';
import {
  Store,
  IndianRupee,
  Heart,
  Trophy,
  Download,
  FileText,
} from 'lucide-react';
import { formatCurrency, BarChart, FilterBar, exportToCSV, exportToPDF } from '@/lib/reports';
import { useToast } from '@/components/ui/toast';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '@/components/ui/skeleton';

const storesList = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'mall', label: 'Mall Kiosk' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'foodtruck', label: 'Food Truck' },
];

const revenueData = [
  { label: 'Downtown\nBakery', value: 285000 },
  { label: 'Mall\nKiosk', value: 180000 },
  { label: 'Warehouse', value: 120000 },
  { label: 'Food\nTruck', value: 100000 },
];

const storeKPIs = [
  { store: 'Downtown Bakery', revenue: 285000, orders: 1240, avgOrder: 229.8, stockVar: 0, cashVar: 0, health: 92, rank: 1 },
  { store: 'Mall Kiosk', revenue: 180000, orders: 890, avgOrder: 202.2, stockVar: -1, cashVar: 0, health: 85, rank: 2 },
  { store: 'Warehouse', revenue: 120000, orders: 420, avgOrder: 285.7, stockVar: -2, cashVar: -1, health: 78, rank: 3 },
  { store: 'Food Truck', revenue: 100000, orders: 560, avgOrder: 178.6, stockVar: 0, cashVar: 0, health: 75, rank: 4 },
];

const healthScores = [
  { store: 'Downtown Bakery', score: 92, color: 'bg-green-500' },
  { store: 'Mall Kiosk', score: 85, color: 'bg-blue-500' },
  { store: 'Warehouse', score: 78, color: 'bg-yellow-500' },
  { store: 'Food Truck', score: 75, color: 'bg-orange-500' },
];

function StoresReportContent() {
  const [loaded, setLoaded] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!loaded) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <SkeletonChart />
        <SkeletonTable rows={4} />
        <SkeletonChart />
    </div>
  );
}

  const statCards = [
    { label: 'Total Stores', value: '4', icon: Store, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
    { label: 'Combined Revenue', value: formatCurrency(685000), icon: IndianRupee, color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400' },
    { label: 'Avg Health Score', value: '82.5', icon: Heart, color: 'text-rose-600 bg-rose-100 dark:bg-rose-900/30 dark:text-rose-400' },
    { label: 'Top Store', value: 'Downtown Bakery', icon: Trophy, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Store Comparison Report</h2>
        <div className="flex gap-2">
          <button
            onClick={() => {
              exportToCSV('stores-report', ['Section', 'Detail'], [['Combined Revenue', formatCurrency(685000)]]);
              showToast('success', 'CSV exported successfully');
            }}
            className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={() => {
              exportToPDF('stores-report');
              showToast('success', 'PDF exported successfully');
            }}
            className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <FileText className="h-4 w-4" />
            Export PDF
          </button>
        </div>
      </div>

      <FilterBar
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h3 className="text-lg font-semibold">Store Revenue Comparison</h3>
        </div>
        <div className="p-6">
          <BarChart data={revenueData} height={220} color="bg-primary" />
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h3 className="text-lg font-semibold">Store KPI Table</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="p-4 font-medium">Store</th>
                <th className="p-4 font-medium">Revenue</th>
                <th className="p-4 font-medium">Orders</th>
                <th className="p-4 font-medium">Avg Order</th>
                <th className="p-4 font-medium">Stock Var</th>
                <th className="p-4 font-medium">Cash Var</th>
                <th className="p-4 font-medium">Health Score</th>
                <th className="p-4 font-medium">Rank</th>
              </tr>
            </thead>
            <tbody>
              {storeKPIs.map((kpi) => (
                <tr key={kpi.store} className="border-b last:border-0">
                  <td className="p-4 font-medium">{kpi.store}</td>
                  <td className="p-4">{formatCurrency(kpi.revenue)}</td>
                  <td className="p-4">{kpi.orders.toLocaleString('en-IN')}</td>
                  <td className="p-4">{formatCurrency(Math.round(kpi.avgOrder))}</td>
                  <td className="p-4">
                    <span className={kpi.stockVar === 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                      {kpi.stockVar === 0 ? '0' : `${kpi.stockVar > 0 ? '+' : ''}${kpi.stockVar}`}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={kpi.cashVar === 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                      {kpi.cashVar === 0 ? '0' : `${kpi.cashVar > 0 ? '+' : ''}${kpi.cashVar}`}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-16 overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full transition-all ${kpi.health >= 90 ? 'bg-green-500' : kpi.health >= 80 ? 'bg-blue-500' : kpi.health >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${kpi.health}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium">{kpi.health}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {kpi.rank}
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
          <h3 className="text-lg font-semibold">Health Score Trend by Store</h3>
        </div>
        <div className="space-y-4 p-6">
          {healthScores.map((store) => (
            <div key={store.store} className="flex items-center gap-4">
              <span className="w-36 text-sm font-medium text-foreground">{store.store}</span>
              <div className="flex-1">
                <div className="h-6 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all ${store.color}`}
                    style={{ width: `${store.score}%` }}
                  />
                </div>
              </div>
              <div className="flex w-16 items-center justify-end gap-1">
                <span className="text-sm font-bold text-foreground">{store.score}</span>
                <span className="text-xs text-muted-foreground">/100</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function StoresReportPage() {
  return <StoresReportContent />;
}
