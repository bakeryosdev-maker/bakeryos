'use client';

import { useEffect, useState } from 'react';
import {
  Trash2,
  TrendingDown,
  AlertTriangle,
  PackageX,
  Download,
  FileText,
  Filter,
} from 'lucide-react';
import {
  formatCurrency,
  BarChart,
  FilterBar,
  exportToCSV,
  exportToPDF,
} from '@/lib/reports';
import { useToast } from '@/components/ui/toast';

const categories = ['Overproduction', 'Expired', 'Damaged', 'Quality Issue', 'Other'];

const stores = [
  { value: 'store-1', label: 'Downtown Bakery' },
  { value: 'store-2', label: 'Uptown Café' },
  { value: 'store-3', label: 'Mall Kiosk' },
  { value: 'store-4', label: 'Airport Hub' },
];

const wasteByCategoryData = [
  { label: 'Overproduction', value: 6240 },
  { label: 'Expired', value: 4860 },
  { label: 'Damaged', value: 3510 },
  { label: 'Quality Issue', value: 2340 },
  { label: 'Other', value: 1500 },
];

const wasteByProductData = [
  { product: 'Croissant', category: 'Pastries', qty: 48, unitCost: 67, totalValue: 3216, pct: 17.4 },
  { product: 'Artisan Bread', category: 'Bread', qty: 36, unitCost: 85, totalValue: 3060, pct: 16.6 },
  { product: 'Danish Pastry', category: 'Pastries', qty: 42, unitCost: 55, totalValue: 2310, pct: 12.5 },
  { product: 'Cupcake', category: 'Cakes', qty: 55, unitCost: 38, totalValue: 2090, pct: 11.3 },
  { product: 'Sourdough Loaf', category: 'Bread', qty: 22, unitCost: 90, totalValue: 1980, pct: 10.7 },
  { product: 'Muffin', category: 'Pastries', qty: 38, unitCost: 45, totalValue: 1710, pct: 9.3 },
  { product: 'Bagel', category: 'Bread', qty: 30, unitCost: 42, totalValue: 1260, pct: 6.8 },
  { product: 'Cheesecake Slice', category: 'Cakes', qty: 12, unitCost: 95, totalValue: 1140, pct: 6.2 },
  { product: 'Cookie', category: 'Pastries', qty: 25, unitCost: 28, totalValue: 700, pct: 3.8 },
  { product: 'Brownie', category: 'Cakes', qty: 18, unitCost: 55, totalValue: 990, pct: 5.4 },
];

const dailyWasteTrendData = [
  { label: 'Mon', value: 2750 },
  { label: 'Tue', value: 3120 },
  { label: 'Wed', value: 2890 },
  { label: 'Thu', value: 3540 },
  { label: 'Fri', value: 4210 },
  { label: 'Sat', value: 1980 },
  { label: 'Sun', value: 960 },
];

function WasteReportContent() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [to, setTo] = useState(() => new Date().toISOString().split('T')[0]);
  const [store, setStore] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  function handleExportCSV() {
    const headers = ['Product', 'Category', 'Qty Wasted', 'Unit Cost', 'Total Value', '% of Total'];
    const rows = wasteByProductData.map((p) => [
      p.product,
      p.category,
      String(p.qty),
      String(p.unitCost),
      String(p.totalValue),
      `${p.pct}%`,
    ]);
    exportToCSV('waste-report', headers, rows);
    showToast('success', 'CSV exported successfully');
  }

  function handleExportPDF() {
    exportToPDF('waste-report');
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
          <div className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
        <div className="h-80 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Waste Report</h1>
          <p className="mt-1 text-muted-foreground">
            Track and analyze product waste across categories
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
        extraFilters={
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        }
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total Waste Value</p>
            <div className="rounded-lg bg-red-100 p-2 text-red-600 dark:bg-red-900/30 dark:text-red-400">
              <Trash2 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{formatCurrency(18450)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Selected period</p>
        </div>
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Waste % of Sales</p>
            <div className="rounded-lg bg-orange-100 p-2 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">2.7%</p>
          <p className="mt-1 text-sm text-muted-foreground">Of total revenue</p>
        </div>
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Top Waste Item</p>
            <div className="rounded-lg bg-amber-100 p-2 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold">Croissant</p>
          <p className="mt-1 text-sm text-muted-foreground">{formatCurrency(3200)} wasted</p>
        </div>
        <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Items Wasted</p>
            <div className="rounded-lg bg-rose-100 p-2 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
              <PackageX className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">286</p>
          <p className="mt-1 text-sm text-muted-foreground">Units wasted</p>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">Waste by Category</h2>
        </div>
        <div className="p-6">
          <BarChart
            data={wasteByCategoryData}
            height={240}
            color="bg-red-400"
          />
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">Waste by Product</h2>
        </div>
        <div className="overflow-x-auto p-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-3 font-medium">Product</th>
                <th className="pb-3 font-medium">Category</th>
                <th className="pb-3 font-medium text-right">Qty Wasted</th>
                <th className="pb-3 font-medium text-right">Unit Cost</th>
                <th className="pb-3 font-medium text-right">Total Value</th>
                <th className="pb-3 font-medium text-right">% of Total</th>
              </tr>
            </thead>
            <tbody>
              {wasteByProductData.map((p) => (
                <tr key={p.product} className="border-b last:border-0">
                  <td className="py-3 font-medium">{p.product}</td>
                  <td className="py-3 text-muted-foreground">{p.category}</td>
                  <td className="py-3 text-right text-muted-foreground">{p.qty}</td>
                  <td className="py-3 text-right">{formatCurrency(p.unitCost)}</td>
                  <td className="py-3 text-right font-medium">{formatCurrency(p.totalValue)}</td>
                  <td className="py-3 text-right text-muted-foreground">{p.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">Daily Waste Trend</h2>
        </div>
        <div className="p-6">
          <BarChart
            data={dailyWasteTrendData}
            height={220}
            color="bg-orange-400"
          />
        </div>
      </div>
    </div>
  );
}

export default function WasteReportPage() {
  return <WasteReportContent />;
}
