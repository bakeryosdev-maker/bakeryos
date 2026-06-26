'use client';

import { useState, useEffect } from 'react';
import {
  IndianRupee,
  FileDown,
  HandCoins,
  Landmark,
  TrendingUp,
  Download,
  FileText,
} from 'lucide-react';
import { formatCurrency, BarChart, FilterBar, exportToCSV, exportToPDF } from '@/lib/reports';
import { useToast } from '@/components/ui/toast';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '@/components/ui/skeleton';

const stores = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'mall', label: 'Mall Kiosk' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'foodtruck', label: 'Food Truck' },
];

const dailyCashTrend = [
  { label: 'Mon', cash_in: 52000, cash_out: 5800, net: 46200 },
  { label: 'Tue', cash_in: 48500, cash_out: 6200, net: 42300 },
  { label: 'Wed', cash_in: 55800, cash_out: 5400, net: 50400 },
  { label: 'Thu', cash_in: 51200, cash_out: 7100, net: 44100 },
  { label: 'Fri', cash_in: 62300, cash_out: 6800, net: 55500 },
  { label: 'Sat', cash_in: 71500, cash_out: 8200, net: 63300 },
  { label: 'Sun', cash_in: 43700, cash_out: 4800, net: 38900 },
];

const sessions = [
  { id: 'SES-001', store: 'Downtown Bakery', opening: 10000, collections: 42300, expenses: 5200, deposits: 35000, closing: 12100, variance: 0 },
  { id: 'SES-002', store: 'Mall Kiosk', opening: 5000, collections: 28500, expenses: 3800, deposits: 25000, closing: 4700, variance: 0 },
  { id: 'SES-003', store: 'Warehouse', opening: 8000, collections: 18200, expenses: 4100, deposits: 15000, closing: 7100, variance: 0 },
  { id: 'SES-004', store: 'Food Truck', opening: 3000, collections: 15800, expenses: 2600, deposits: 12000, closing: 4200, variance: 0 },
  { id: 'SES-005', store: 'Downtown Bakery', opening: 12100, collections: 39800, expenses: 4900, deposits: 33000, closing: 14000, variance: 0 },
  { id: 'SES-006', store: 'Mall Kiosk', opening: 4700, collections: 30200, expenses: 3600, deposits: 26000, closing: 5300, variance: 0 },
  { id: 'SES-007', store: 'Warehouse', opening: 7100, collections: 19500, expenses: 3900, deposits: 16000, closing: 6700, variance: 0 },
  { id: 'SES-008', store: 'Food Truck', opening: 4200, collections: 17200, expenses: 2800, deposits: 14000, closing: 4600, variance: 0 },
];

const expenseBreakdown = [
  { label: 'Supplies', value: 12500 },
  { label: 'Maintenance', value: 8400 },
  { label: 'Utilities', value: 6200 },
  { label: 'Transport', value: 5100 },
  { label: 'Cleaning', value: 3800 },
  { label: 'Miscellaneous', value: 6300 },
];

function CashReportContent() {
  const [loaded, setLoaded] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [store, setStore] = useState('');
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
        <SkeletonTable rows={5} />
        <SkeletonChart />
    </div>
  );
}

  const statCards = [
    { label: 'Total Collections', value: formatCurrency(385000), icon: IndianRupee, color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400' },
    { label: 'Cash Expenses', value: formatCurrency(42300), icon: HandCoins, color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400' },
    { label: 'Bank Deposits', value: formatCurrency(285000), icon: Landmark, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
    { label: 'Net Cash Flow', value: formatCurrency(57700), icon: TrendingUp, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400' },
  ];

  const expenseChartData = [
    { label: 'Supplies', value: 12500 },
    { label: 'Maintenance', value: 8400 },
    { label: 'Utilities', value: 6200 },
    { label: 'Transport', value: 5100 },
    { label: 'Cleaning', value: 3800 },
    { label: 'Misc', value: 6300 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Cash Report</h2>
        <div className="flex gap-2">
          <button
            onClick={() => {
              exportToCSV('cash-report', ['Section', 'Detail'], [['Total Collections', formatCurrency(385000)]]);
              showToast('success', 'CSV exported successfully');
            }}
            className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={() => {
              exportToPDF('cash-report');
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
        store={store}
        onStoreChange={setStore}
        stores={stores}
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
          <h3 className="text-lg font-semibold">Daily Cash Trend</h3>
          <p className="mt-1 text-sm text-muted-foreground">7-day cash flow breakdown</p>
        </div>
        <div className="p-6">
          <div className="mb-4 flex gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-primary" />
              <span className="text-muted-foreground">Cash In</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-destructive" />
              <span className="text-muted-foreground">Cash Out</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-green-500" />
              <span className="text-muted-foreground">Net</span>
            </div>
          </div>
          <div className="flex items-end gap-3" style={{ height: 200 }}>
            {dailyCashTrend.map((day) => {
              const max = Math.max(...dailyCashTrend.flatMap((d) => [d.cash_in, d.cash_out, Math.abs(d.net)]), 1);
              return (
                <div key={day.label} className="flex flex-1 flex-col items-center gap-1">
                  <div className="flex w-full max-w-[40px] flex-col items-center gap-0.5">
                    <div
                      className="w-full rounded-t bg-primary transition-all"
                      style={{ height: `${Math.max((day.cash_in / max) * 140, 4)}px` }}
                    />
                    <div
                      className="w-full rounded-t bg-destructive transition-all"
                      style={{ height: `${Math.max((day.cash_out / max) * 140, 4)}px` }}
                    />
                    <div
                      className="w-full rounded-t bg-green-500 transition-all"
                      style={{ height: `${Math.max((Math.abs(day.net) / max) * 140, 4)}px` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h3 className="text-lg font-semibold">Cash Session Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="p-4 font-medium">Session</th>
                <th className="p-4 font-medium">Store</th>
                <th className="p-4 font-medium">Opening</th>
                <th className="p-4 font-medium">Collections</th>
                <th className="p-4 font-medium">Expenses</th>
                <th className="p-4 font-medium">Deposits</th>
                <th className="p-4 font-medium">Closing</th>
                <th className="p-4 font-medium">Variance</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.id} className="border-b last:border-0">
                  <td className="p-4 font-medium">{session.id}</td>
                  <td className="p-4 text-muted-foreground">{session.store}</td>
                  <td className="p-4">{formatCurrency(session.opening)}</td>
                  <td className="p-4 text-green-600 dark:text-green-400">{formatCurrency(session.collections)}</td>
                  <td className="p-4 text-red-600 dark:text-red-400">{formatCurrency(session.expenses)}</td>
                  <td className="p-4">{formatCurrency(session.deposits)}</td>
                  <td className="p-4 font-medium">{formatCurrency(session.closing)}</td>
                  <td className="p-4">
                    <span className={session.variance === 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                      {session.variance === 0 ? '0' : `${session.variance > 0 ? '+' : ''}${session.variance}`}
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
          <h3 className="text-lg font-semibold">Expense Breakdown by Category</h3>
        </div>
        <div className="p-6">
          <div className="mb-6 space-y-3">
            {expenseBreakdown.map((item) => {
              const max = Math.max(...expenseBreakdown.map((e) => e.value), 1);
              return (
                <div key={item.label} className="flex items-center gap-4">
                  <span className="w-28 text-sm text-muted-foreground">{item.label}</span>
                  <div className="flex-1">
                    <div className="h-5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${(item.value / max) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="w-20 text-right text-sm font-medium">{formatCurrency(item.value)}</span>
                </div>
              );
            })}
          </div>
          <div className="rounded-lg bg-muted/50 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Total Expenses</span>
              <span className="font-bold text-foreground">{formatCurrency(expenseBreakdown.reduce((s, i) => s + i.value, 0))}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CashReportPage() {
  return <CashReportContent />;
}
