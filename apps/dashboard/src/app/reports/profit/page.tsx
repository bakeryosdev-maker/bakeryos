'use client';

import { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PiggyBank,
  Download,
  FileText,
} from 'lucide-react';
import {
  formatCurrency,
  BarChart,
  FilterBar,
  exportToCSV,
  exportToPDF,
} from '@/lib/reports';
import { useToast } from '@/components/ui/toast';

const stores = [
  { value: 'store-1', label: 'Downtown Bakery' },
  { value: 'store-2', label: 'Uptown Café' },
  { value: 'store-3', label: 'Mall Kiosk' },
  { value: 'store-4', label: 'Airport Hub' },
];

const revenueVsExpenseData = [
  { label: 'Jan', value: 125000 },
  { label: 'Feb', value: 118000 },
  { label: 'Mar', value: 132000 },
  { label: 'Apr', value: 141000 },
  { label: 'May', value: 138000 },
  { label: 'Jun', value: 145000 },
];

const expenseData = [
  { label: 'Jan', value: 48000 },
  { label: 'Feb', value: 46000 },
  { label: 'Mar', value: 51000 },
  { label: 'Apr', value: 53000 },
  { label: 'May', value: 52000 },
  { label: 'Jun', value: 54000 },
];

const profitMarginTrendData = [
  { label: 'Jan', value: 35.2 },
  { label: 'Feb', value: 34.1 },
  { label: 'Mar', value: 36.0 },
  { label: 'Apr', value: 35.8 },
  { label: 'May', value: 37.2 },
  { label: 'Jun', value: 38.5 },
];

const storeWiseProfitData = [
  { store: 'Downtown Bakery', revenue: 245000, cogs: 118000, grossMargin: 127000, expenses: 38000, netProfit: 89000, margin: 36.3 },
  { store: 'Uptown Café', revenue: 198000, cogs: 96000, grossMargin: 102000, expenses: 32000, netProfit: 70000, margin: 35.4 },
  { store: 'Mall Kiosk', revenue: 132000, cogs: 71000, grossMargin: 61000, expenses: 18500, netProfit: 42500, margin: 32.2 },
  { store: 'Airport Hub', revenue: 110000, cogs: 57500, grossMargin: 52500, expenses: 14250, netProfit: 38250, margin: 34.8 },
];

const expenseCategories = [
  { name: 'Salaries', value: 42000 },
  { name: 'Rent', value: 24000 },
  { name: 'Utilities', value: 8750 },
  { name: 'Supplies', value: 15600 },
  { name: 'Marketing', value: 8400 },
  { name: 'Other', value: 4000 },
];

function ProfitReportContent() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [to, setTo] = useState(() => new Date().toISOString().split('T')[0]);
  const [store, setStore] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  function handleExportCSV() {
    const headers = ['Store', 'Revenue', 'COGS', 'Gross Margin', 'Expenses', 'Net Profit', 'Margin %'];
    const rows = storeWiseProfitData.map((s) => [
      s.store, String(s.revenue), String(s.cogs), String(s.grossMargin),
      String(s.expenses), String(s.netProfit), `${s.margin}%`,
    ]);
    exportToCSV('profit-loss-report', headers, rows);
    showToast('success', 'CSV exported successfully');
  }

  function handleExportPDF() {
    exportToPDF('profit-loss-report');
    showToast('info', 'PDF export initiated');
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="flex flex-wrap gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const grossProfit = 685000 - 342500;
  const grossMarginPct = ((grossProfit / 685000) * 100).toFixed(1);
  const netProfit = 239750;
  const netMarginPct = ((netProfit / 685000) * 100).toFixed(1);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profit &amp; Loss Report</h1>
          <p className="mt-1 text-muted-foreground">
            Comprehensive financial summary and profitability analysis
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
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
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Gross Revenue</p>
            <div className="rounded-lg bg-green-100 p-2 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{formatCurrency(685000)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Total sales before adjustments</p>
        </div>
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">COGS</p>
            <div className="rounded-lg bg-red-100 p-2 text-red-600 dark:bg-red-900/30 dark:text-red-400">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{formatCurrency(342500)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Cost of goods sold</p>
        </div>
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
            <div className="rounded-lg bg-orange-100 p-2 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{formatCurrency(102750)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Operating expenses</p>
        </div>
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Net Profit</p>
            <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{formatCurrency(239750)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{netMarginPct}% margin</p>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">P&amp;L Summary</h2>
        </div>
        <div className="p-6">
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b">
                <td colSpan={2} className="pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Revenue</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4 text-muted-foreground">Gross Sales</td>
                <td className="py-2 text-right font-medium">{formatCurrency(710000)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4 text-muted-foreground">Discounts</td>
                <td className="py-2 text-right font-medium text-red-600">-{formatCurrency(25000)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4 font-semibold">Net Revenue</td>
                <td className="py-2 text-right font-semibold">{formatCurrency(685000)}</td>
              </tr>

              <tr className="border-b">
                <td colSpan={2} className="pb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">COGS</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4 text-muted-foreground">Opening Stock</td>
                <td className="py-2 text-right font-medium">{formatCurrency(89000)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4 text-muted-foreground">Purchases</td>
                <td className="py-2 text-right font-medium">{formatCurrency(345000)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4 text-muted-foreground">Closing Stock</td>
                <td className="py-2 text-right font-medium text-green-600">-{formatCurrency(91500)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4 font-semibold">Cost of Goods Sold</td>
                <td className="py-2 text-right font-semibold">{formatCurrency(342500)}</td>
              </tr>

              <tr className="border-b bg-muted/50">
                <td className="py-3 pl-4 font-bold">Gross Profit</td>
                <td className="py-3 text-right font-bold text-green-600">{formatCurrency(grossProfit)}</td>
              </tr>
              <tr className="border-b bg-muted/50">
                <td className="pb-3 pl-4 text-sm text-muted-foreground">Gross Margin</td>
                <td className="pb-3 text-right text-sm font-medium text-green-600">{grossMarginPct}%</td>
              </tr>

              <tr className="border-b">
                <td colSpan={2} className="pb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Expenses</td>
              </tr>
              {expenseCategories.map((exp) => (
                <tr key={exp.name} className="border-b">
                  <td className="py-2 pl-4 text-muted-foreground">{exp.name}</td>
                  <td className="py-2 text-right font-medium">{formatCurrency(exp.value)}</td>
                </tr>
              ))}
              <tr className="border-b">
                <td className="py-2 pl-4 font-semibold">Total Expenses</td>
                <td className="py-2 text-right font-semibold">{formatCurrency(102750)}</td>
              </tr>

              <tr className="bg-emerald-50 dark:bg-emerald-950/30">
                <td className="py-3 pl-4 text-lg font-bold text-emerald-700 dark:text-emerald-400">Net Profit</td>
                <td className="py-3 pr-4 text-right text-lg font-bold text-emerald-700 dark:text-emerald-400">{formatCurrency(netProfit)}</td>
              </tr>
              <tr className="bg-emerald-50 dark:bg-emerald-950/30">
                <td className="pb-3 pl-4 text-sm text-emerald-600 dark:text-emerald-400">Net Margin</td>
                <td className="pb-3 pr-4 text-right text-sm font-medium text-emerald-600 dark:text-emerald-400">{netMarginPct}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="border-b p-6">
            <h2 className="text-lg font-semibold">Revenue vs Expenses</h2>
            <p className="text-sm text-muted-foreground">Monthly comparison (last 6 months)</p>
          </div>
          <div className="p-6">
            <div className="mb-4 flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-primary" />
                <span className="text-muted-foreground">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-orange-400" />
                <span className="text-muted-foreground">Expenses</span>
              </div>
            </div>
            <div className="flex items-end gap-2" style={{ height: 220 }}>
              {revenueVsExpenseData.map((d, i) => (
                <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
                  <div className="flex w-full max-w-[36px] flex-col items-center gap-0.5" style={{ height: 196 }}>
                    <div
                      className="w-full rounded-t bg-primary transition-all"
                      style={{
                        height: `${Math.max((d.value / Math.max(...revenueVsExpenseData.map((x) => x.value), 1)) * 160, 4)}px`,
                        minHeight: '4px',
                      }}
                    />
                    <div
                      className="w-full rounded-t bg-orange-400 transition-all"
                      style={{
                        height: `${Math.max((expenseData[i].value / Math.max(...revenueVsExpenseData.map((x) => x.value), 1)) * 160, 4)}px`,
                        minHeight: '4px',
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="border-b p-6">
            <h2 className="text-lg font-semibold">Profit Margin Trend</h2>
            <p className="text-sm text-muted-foreground">Monthly margin % (last 6 months)</p>
          </div>
          <div className="p-6">
            <div className="flex items-end gap-2" style={{ height: 200 }}>
              {profitMarginTrendData.map((d, i) => {
                const maxMargin = Math.max(...profitMarginTrendData.map((x) => x.value));
                const minMargin = Math.min(...profitMarginTrendData.map((x) => x.value));
                const range = maxMargin - minMargin || 1;
                const position = ((d.value - minMargin) / range) * 160;
                return (
                  <div key={d.label} className="relative flex flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{d.value}%</span>
                    <div className="relative flex w-full max-w-[32px] items-center justify-center">
                      <div
                        className="h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-emerald-200 dark:ring-emerald-800"
                        style={{ marginBottom: `${position}px` }}
                      />
                    </div>
                    {i < profitMarginTrendData.length - 1 && (
                      <div
                        className="absolute bottom-0 left-1/2 h-px w-full translate-x-0 border-t border-dashed border-emerald-300 dark:border-emerald-700"
                        style={{
                          bottom: `${position + 6}px`,
                          left: '50%',
                          width: '100%',
                        }}
                      />
                    )}
                    <span className="text-xs text-muted-foreground">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">Store-wise Profit</h2>
        </div>
        <div className="overflow-x-auto p-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-3 font-medium">Store</th>
                <th className="pb-3 font-medium text-right">Revenue</th>
                <th className="pb-3 font-medium text-right">COGS</th>
                <th className="pb-3 font-medium text-right">Gross Margin</th>
                <th className="pb-3 font-medium text-right">Expenses</th>
                <th className="pb-3 font-medium text-right">Net Profit</th>
                <th className="pb-3 font-medium text-right">Margin %</th>
              </tr>
            </thead>
            <tbody>
              {storeWiseProfitData.map((s) => (
                <tr key={s.store} className="border-b last:border-0">
                  <td className="py-3 font-medium">{s.store}</td>
                  <td className="py-3 text-right">{formatCurrency(s.revenue)}</td>
                  <td className="py-3 text-right text-muted-foreground">{formatCurrency(s.cogs)}</td>
                  <td className="py-3 text-right font-medium text-green-600">{formatCurrency(s.grossMargin)}</td>
                  <td className="py-3 text-right text-muted-foreground">{formatCurrency(s.expenses)}</td>
                  <td className="py-3 text-right font-semibold text-emerald-600">{formatCurrency(s.netProfit)}</td>
                  <td className="py-3 text-right text-muted-foreground">{s.margin}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function ProfitReportPage() {
  return <ProfitReportContent />;
}
