'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  ShoppingCart,
  IndianRupee,
  Package,
  Clock,
  Download,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';
import {
  formatCurrency,
  formatCurrencyFull,
  formatPercent,
  formatDate,
  BarChart,
  FilterBar,
  exportToCSV,
  exportToPDF,
  getDateRangePreset,
} from '@/lib/reports';

const stores = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'mall', label: 'Mall Kiosk' },
  { value: 'warehouse', label: 'Warehouse' },
];

const hourlyRevenue = [
  { label: '7am', value: 1240 },
  { label: '9am', value: 3820 },
  { label: '11am', value: 5140 },
  { label: '1pm', value: 4280 },
  { label: '3pm', value: 3560 },
  { label: '5pm', value: 2980 },
  { label: '7pm', value: 2240 },
  { label: '9pm', value: 1320 },
];

const categoryBreakdown = [
  { name: 'Bread', value: 8240, percent: 33.5 },
  { name: 'Pastries', value: 6150, percent: 25.0 },
  { name: 'Cakes', value: 4890, percent: 19.9 },
  { name: 'Cookies', value: 3210, percent: 13.1 },
  { name: 'Beverages', value: 2090, percent: 8.5 },
];

const transactions = [
  { time: '07:15 AM', type: 'Sale', description: 'Sale - Downtown Bakery', amount: 4580, balance: 24580 },
  { time: '08:00 AM', type: 'Expense', description: 'Flour purchase - Vijay Wholesale', amount: -1800, balance: 22780 },
  { time: '09:30 AM', type: 'Deposit', description: 'Bank Deposit - HDFC A/C 8912', amount: -10000, balance: 12780 },
  { time: '10:15 AM', type: 'Sale', description: 'Sale - Mall Kiosk', amount: 3240, balance: 16020 },
  { time: '11:00 AM', type: 'Sale', description: 'Sale - Downtown Bakery', amount: 5120, balance: 21140 },
  { time: '12:30 PM', type: 'Expense', description: 'Packing supplies - EcoPack Ltd', amount: -650, balance: 20490 },
  { time: '02:00 PM', type: 'Sale', description: 'Sale - Warehouse', amount: 6780, balance: 27270 },
  { time: '04:45 PM', type: 'Deposit', description: 'Bank Deposit - Canara A/C 4531', amount: -15000, balance: 12270 },
];

const typeStyles: Record<string, string> = {
  Sale: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Expense: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  Deposit: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
};

function StatCard({ icon: Icon, label, value }: { icon: typeof TrendingUp; label: string; value: string }) {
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
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-[200px] rounded-xl bg-muted" />
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 flex-1 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DailyReport() {
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [store, setStore] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => [
    { icon: TrendingUp, label: "Today's Revenue", value: formatCurrency(24580) },
    { icon: ShoppingCart, label: 'Orders', value: '142' },
    { icon: IndianRupee, label: 'Avg Order Value', value: formatCurrency(173) },
    { icon: Package, label: 'Items Sold', value: '586' },
  ], []);

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <FilterBar
        from={date}
        to={date}
        onFromChange={setDate}
        onToChange={setDate}
        store={store}
        onStoreChange={setStore}
        stores={stores}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={i} icon={s.icon} label={s.label} value={s.value} />
        ))}
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Revenue by Hour</h2>
        <BarChart data={hourlyRevenue} height={200} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Sales by Category</h2>
          <div className="space-y-3">
            {categoryBreakdown.map((cat) => (
              <div key={cat.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-foreground">{cat.name}</span>
                  <span className="text-muted-foreground">
                    {formatCurrency(cat.value)} ({cat.percent}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${cat.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-card shadow-sm">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-lg font-semibold text-foreground">Today&apos;s Transactions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Description</th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Amount</th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((txn, i) => (
                  <tr key={i} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{txn.time}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', typeStyles[txn.type])}>
                        {txn.type}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-foreground">{txn.description}</td>
                    <td className={cn('whitespace-nowrap px-6 py-4 text-right font-medium', txn.amount > 0 ? 'text-green-600' : 'text-red-600')}>
                      {txn.amount > 0 ? '+' : ''}{formatCurrencyFull(txn.amount)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-muted-foreground">{formatCurrencyFull(txn.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => {
            exportToPDF('daily-report');
            showToast('success', 'Daily report exported as PDF');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
        <button
          onClick={() => {
            exportToCSV('daily-report', ['Time', 'Type', 'Description', 'Amount', 'Balance'], transactions.map((t) => [t.time, t.type, t.description, formatCurrencyFull(t.amount), formatCurrencyFull(t.balance)]));
            showToast('success', 'Daily report exported as CSV');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>
    </div>
  );
}

export default function DailyReportPage() {
  return <DailyReport />;
}
