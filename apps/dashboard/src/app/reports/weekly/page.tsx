'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  ShoppingCart,
  IndianRupee,
  CalendarDays,
  Download,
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
  { label: 'Mon', value: 22100 },
  { label: 'Tue', value: 23800 },
  { label: 'Wed', value: 25600 },
  { label: 'Thu', value: 24200 },
  { label: 'Fri', value: 26800 },
  { label: 'Sat', value: 28450 },
  { label: 'Sun', value: 17550 },
];

const dayOverDay = [
  { day: 'Monday', revenue: 22100, orders: 128, avgValue: 173, change: null },
  { day: 'Tuesday', revenue: 23800, orders: 135, avgValue: 176, change: 7.7 },
  { day: 'Wednesday', revenue: 25600, orders: 142, avgValue: 180, change: 7.6 },
  { day: 'Thursday', revenue: 24200, orders: 138, avgValue: 175, change: -5.5 },
  { day: 'Friday', revenue: 26800, orders: 151, avgValue: 178, change: 10.7 },
  { day: 'Saturday', revenue: 28450, orders: 162, avgValue: 176, change: 6.2 },
  { day: 'Sunday', revenue: 17550, orders: 105, avgValue: 167, change: -38.3 },
];

const topProducts = [
  { product: 'Artisan Sourdough', unitsSold: 245, revenue: 19600, pct: 11.6 },
  { product: 'Butter Croissant', unitsSold: 210, revenue: 14700, pct: 8.7 },
  { product: 'Chocolate Cake (Whole)', unitsSold: 48, revenue: 14400, pct: 8.5 },
  { product: 'Multigrain Loaf', unitsSold: 180, revenue: 12600, pct: 7.5 },
  { product: 'Blueberry Muffin', unitsSold: 195, revenue: 11700, pct: 6.9 },
  { product: 'Cookies (Assorted Pack)', unitsSold: 160, revenue: 11200, pct: 6.6 },
  { product: 'Espresso', unitsSold: 310, revenue: 9300, pct: 5.5 },
  { product: 'Cinnamon Roll', unitsSold: 120, revenue: 8400, pct: 5.0 },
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
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WeeklyReport() {
  const [loading, setLoading] = useState(true);
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const [from, setFrom] = useState(() => weekStart.toISOString().split('T')[0]);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const [to, setTo] = useState(() => weekEnd.toISOString().split('T')[0]);
  const [store, setStore] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => [
    { icon: TrendingUp, label: 'Weekly Revenue', value: formatCurrency(168500) },
    { icon: IndianRupee, label: 'Avg Daily', value: formatCurrency(24071) },
    { icon: ShoppingCart, label: 'Total Orders', value: '987' },
    { icon: CalendarDays, label: 'Best Day (Saturday)', value: formatCurrency(28450) },
  ], []);

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <FilterBar
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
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
        <h2 className="mb-4 text-lg font-semibold text-foreground">Daily Revenue Trend</h2>
        <BarChart data={weeklyRevenue} height={200} />
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Day-over-Day Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Day</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Revenue</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Orders</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Avg Value</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">vs Previous Day</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {dayOverDay.map((d) => (
                <tr key={d.day} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-foreground">{d.day}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-foreground">{formatCurrency(d.revenue)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-muted-foreground">{d.orders}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-muted-foreground">{formatCurrency(d.avgValue)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    {d.change === null ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <span className={cn('inline-flex items-center gap-1 font-medium', d.change >= 0 ? 'text-green-600' : 'text-red-600')}>
                        {d.change >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                        {formatPercent(d.change)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Top Products This Week</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Units Sold</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Revenue</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">% of Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {topProducts.map((p, i) => (
                <tr key={i} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-foreground">{p.product}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-muted-foreground">{p.unitsSold}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-foreground">{formatCurrency(p.revenue)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-muted-foreground">{p.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => {
            exportToPDF('weekly-report');
            showToast('success', 'Weekly report exported as PDF');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
        <button
          onClick={() => {
            exportToCSV('weekly-report', ['Day', 'Revenue', 'Orders', 'Avg Value', 'vs Previous Day'], dayOverDay.map((d) => [d.day, formatCurrency(d.revenue), String(d.orders), formatCurrency(d.avgValue), d.change !== null ? formatPercent(d.change) : '—']));
            showToast('success', 'Weekly report exported as CSV');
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

export default function WeeklyReportPage() {
  return <WeeklyReport />;
}
