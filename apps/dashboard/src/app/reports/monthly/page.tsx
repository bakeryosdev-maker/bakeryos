'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  IndianRupee,
  Wallet,
  Landmark,
  Download,
  Store,
  TrendingDown,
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

const weeklyRevenue = [
  { label: 'Week 1', value: 158000 },
  { label: 'Week 2', value: 172500 },
  { label: 'Week 3', value: 181200 },
  { label: 'Week 4', value: 173300 },
];

const categoryBreakdown = [
  { name: 'Bread', revenue: 229475, cost: 137685, margin: 40.0 },
  { name: 'Pastries', revenue: 171250, cost: 102750, margin: 40.0 },
  { name: 'Cakes', revenue: 136315, cost: 81789, margin: 40.0 },
  { name: 'Cookies', revenue: 89735, cost: 53841, margin: 40.0 },
  { name: 'Beverages', revenue: 58225, cost: 34935, margin: 40.0 },
];

const storeComparison = [
  { store: 'Downtown Bakery', revenue: 342500, target: 350000, achievement: 97.9 },
  { store: 'Mall Kiosk', revenue: 198200, target: 200000, achievement: 99.1 },
  { store: 'Warehouse', revenue: 144300, target: 150000, achievement: 96.2 },
];

const monthlySummary = [
  { metric: 'Revenue', current: 685000, previous: 609000 },
  { metric: 'COGS', current: 411000, previous: 365400 },
  { metric: 'Gross Profit', current: 274000, previous: 243600 },
  { metric: 'Expenses', current: 42300, previous: 38900 },
  { metric: 'Net Profit', current: 124500, previous: 108700 },
  { metric: 'Orders', current: 3950, previous: 3610 },
  { metric: 'Avg Order Value', current: 173, previous: 169 },
];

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
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-[300px] rounded-xl bg-muted" />
        <div className="h-[300px] rounded-xl bg-muted" />
      </div>
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 w-32 rounded bg-muted" />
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

function MonthlyReport() {
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [store, setStore] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => [
    { icon: TrendingUp, label: 'Monthly Revenue', value: formatCurrency(685000) },
    { icon: TrendingUp, label: 'vs Last Month', value: formatPercent(12.5) },
    { icon: Wallet, label: 'Total Expenses', value: formatCurrency(42300) },
    { icon: Landmark, label: 'Net Profit', value: formatCurrency(124500) },
  ], []);

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <FilterBar
        from={month + '-01'}
        to={month + '-01'}
        onFromChange={() => {}}
        onToChange={() => {}}
        store={store}
        onStoreChange={setStore}
        stores={stores}
        extraFilters={
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Month</label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            />
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={i} icon={s.icon} label={s.label} value={s.value} />
        ))}
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Weekly Revenue Trend</h2>
        <BarChart data={weeklyRevenue} height={200} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Category Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Category</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Revenue</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Cost</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {categoryBreakdown.map((cat) => (
                  <tr key={cat.name} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-4 py-4 font-medium text-foreground">{cat.name}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-right text-foreground">{formatCurrency(cat.revenue)}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-right text-muted-foreground">{formatCurrency(cat.cost)}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-medium text-green-600">{cat.margin}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Store Comparison</h2>
          <div className="space-y-4">
            {storeComparison.map((s) => (
              <div key={s.store} className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Store className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">{s.store}</span>
                  </div>
                  <span className={cn('text-xs font-medium rounded-full px-2 py-0.5', s.achievement >= 97 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400')}>
                    #{storeComparison.indexOf(s) + 1}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{formatCurrency(s.revenue)} / {formatCurrency(s.target)}</span>
                  <span className="font-medium text-foreground">{s.achievement}%</span>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${s.achievement}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Monthly Summary</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Metric</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Current Month</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Previous Month</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {monthlySummary.map((row) => {
                const change = row.previous ? ((row.current - row.previous) / row.previous) * 100 : 0;
                return (
                  <tr key={row.metric} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-foreground">{row.metric}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-foreground">
                      {row.metric === 'Orders' || row.metric === 'Avg Order Value' ? row.current : formatCurrency(row.current)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-muted-foreground">
                      {row.metric === 'Orders' || row.metric === 'Avg Order Value' ? row.previous : formatCurrency(row.previous)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <span className={cn('inline-flex items-center gap-1 font-medium', change >= 0 ? 'text-green-600' : 'text-red-600')}>
                        {change >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                        {formatPercent(change)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => {
            exportToPDF('monthly-report');
            showToast('success', 'Monthly report exported as PDF');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
        <button
          onClick={() => {
            exportToCSV('monthly-report', ['Metric', 'Current Month', 'Previous Month', 'Change'], monthlySummary.map((r) => {
              const change = r.previous ? ((r.current - r.previous) / r.previous) * 100 : 0;
              return [r.metric, r.metric === 'Orders' || r.metric === 'Avg Order Value' ? String(r.current) : formatCurrency(r.current), r.metric === 'Orders' || r.metric === 'Avg Order Value' ? String(r.previous) : formatCurrency(r.previous), formatPercent(change)];
            }));
            showToast('success', 'Monthly report exported as CSV');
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

export default function MonthlyReportPage() {
  return <MonthlyReport />;
}
