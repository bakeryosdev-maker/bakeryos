'use client';

import { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  Percent,
  Download,
  FileText,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import {
  formatCurrency,
  BarChart,
  FilterBar,
  exportToCSV,
  exportToPDF,
} from '@/lib/reports';
import { useToast } from '@/components/ui/toast';

interface ProductPerformance {
  product: string;
  sku: string;
  category: string;
  unitsSold: number;
  revenue: number;
  cost: number;
  marginPercent: number;
  profit: number;
}

interface CategorySummary {
  category: string;
  products: number;
  totalSales: number;
  avgMargin: number;
  contributionPercent: number;
}

const stores = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'eastside', label: 'East Side Bakery' },
  { value: 'central', label: 'Central Cafe' },
  { value: 'mall', label: 'Mall Outlet' },
  { value: 'airport', label: 'Airport Kiosk' },
];

const categories = ['All', 'Bread', 'Pastry', 'Cake', 'Cookie', 'Beverage'];

const topProducts = [
  { label: 'Sourdough Loaf', value: 148800 },
  { label: 'Baguette', value: 112000 },
  { label: 'Croissant', value: 96000 },
  { label: 'Chocolate Cake', value: 84000 },
  { label: 'Blueberry Muffin', value: 72000 },
  { label: 'Whole Wheat Loaf', value: 68000 },
  { label: 'Cinnamon Roll', value: 52000 },
  { label: 'Banana Bread', value: 48000 },
  { label: 'Cheese Danish', value: 44000 },
  { label: 'Apple Pie', value: 40000 },
];

const products: ProductPerformance[] = [
  { product: 'Sourdough Loaf', sku: 'BRD-001', category: 'Bread', unitsSold: 1240, revenue: 148800, cost: 49600, marginPercent: 66.7, profit: 99200 },
  { product: 'Baguette', sku: 'BRD-002', category: 'Bread', unitsSold: 1120, revenue: 112000, cost: 39200, marginPercent: 65.0, profit: 72800 },
  { product: 'Croissant', sku: 'PSTR-001', category: 'Pastry', unitsSold: 960, revenue: 96000, cost: 38400, marginPercent: 60.0, profit: 57600 },
  { product: 'Chocolate Cake', sku: 'CKE-001', category: 'Cake', unitsSold: 420, revenue: 84000, cost: 33600, marginPercent: 60.0, profit: 50400 },
  { product: 'Blueberry Muffin', sku: 'PSTR-002', category: 'Pastry', unitsSold: 1200, revenue: 72000, cost: 28800, marginPercent: 60.0, profit: 43200 },
  { product: 'Whole Wheat Loaf', sku: 'BRD-003', category: 'Bread', unitsSold: 850, revenue: 68000, cost: 23800, marginPercent: 65.0, profit: 44200 },
  { product: 'Cinnamon Roll', sku: 'PSTR-003', category: 'Pastry', unitsSold: 650, revenue: 52000, cost: 20800, marginPercent: 60.0, profit: 31200 },
  { product: 'Banana Bread', sku: 'CKE-002', category: 'Cake', unitsSold: 600, revenue: 48000, cost: 18000, marginPercent: 62.5, profit: 30000 },
  { product: 'Cheese Danish', sku: 'PSTR-004', category: 'Pastry', unitsSold: 440, revenue: 44000, cost: 17600, marginPercent: 60.0, profit: 26400 },
  { product: 'Apple Pie', sku: 'CKE-003', category: 'Cake', unitsSold: 320, revenue: 40000, cost: 14400, marginPercent: 64.0, profit: 25600 },
  { product: 'Chocolate Chip Cookie', sku: 'COK-001', category: 'Cookie', unitsSold: 1800, revenue: 36000, cost: 12600, marginPercent: 65.0, profit: 23400 },
  { product: 'Oatmeal Cookie', sku: 'COK-002', category: 'Cookie', unitsSold: 1200, revenue: 21600, cost: 7560, marginPercent: 65.0, profit: 14040 },
];

const categorySummaries: CategorySummary[] = [
  { category: 'Bread', products: 5, totalSales: 396800, avgMargin: 65.2, contributionPercent: 32.0 },
  { category: 'Pastry', products: 6, totalSales: 312000, avgMargin: 60.0, contributionPercent: 25.1 },
  { category: 'Cake', products: 4, totalSales: 220000, avgMargin: 62.0, contributionPercent: 17.7 },
  { category: 'Cookie', products: 3, totalSales: 72000, avgMargin: 65.0, contributionPercent: 5.8 },
  { category: 'Beverage', products: 8, totalSales: 240000, avgMargin: 70.0, contributionPercent: 19.4 },
];

function StatCard({ icon: Icon, label, value, color }: { icon: typeof ShoppingBag; label: string; value: string; color?: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className={cn('mt-1 text-2xl font-bold', color || 'text-foreground')}>{value}</p>
        </div>
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', color ? 'bg-current/10' : 'bg-primary/10')}>
          <Icon className={cn('h-6 w-6', color || 'text-primary')} />
        </div>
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
      <div className="flex gap-4">
        <div className="h-10 w-full max-w-sm rounded-lg bg-muted" />
        <div className="h-10 w-32 rounded-lg bg-muted" />
        <div className="h-10 w-32 rounded-lg bg-muted" />
        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>
      <div className="h-64 rounded-xl bg-muted" />
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 flex-1 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductDashboard() {
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [store, setStore] = useState('');
  const [category, setCategory] = useState('All');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const totalProducts = 48;
  const unitsSold = 12450;
  const avgMargin = 62;

  const handleExportProductsCSV = () => {
    const headers = ['Product', 'SKU', 'Category', 'Units Sold', 'Revenue', 'Cost', 'Margin %', 'Profit'];
    const rows = products.map((p) => [
      p.product, p.sku, p.category, String(p.unitsSold),
      formatCurrency(p.revenue), formatCurrency(p.cost),
      `${p.marginPercent}%`, formatCurrency(p.profit),
    ]);
    exportToCSV('product-performance', headers, rows);
    showToast('success', 'Product report exported as CSV');
  };

  const handleExportCategoryCSV = () => {
    const headers = ['Category', 'Products', 'Total Sales', 'Avg Margin', 'Contribution %'];
    const rows = categorySummaries.map((c) => [
      c.category, String(c.products), formatCurrency(c.totalSales),
      `${c.avgMargin}%`, `${c.contributionPercent}%`,
    ]);
    exportToCSV('category-summary', headers, rows);
    showToast('success', 'Category summary exported as CSV');
  };

  const filteredProducts = category === 'All'
    ? products
    : products.filter((p) => p.category === category);

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Total Products" value="48" />
        <StatCard icon={ShoppingBag} label="Units Sold" value="12,450" color="text-blue-600 dark:text-blue-400" />
        <StatCard icon={TrendingUp} label="Top Seller" value="Sourdough Loaf - 1,240" color="text-amber-600 dark:text-amber-400" />
        <StatCard icon={Percent} label="Avg Margin" value="62%" color="text-green-600 dark:text-green-400" />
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
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        }
      />

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Top 10 Products by Revenue</h2>
        <BarChart data={topProducts} height={220} color="bg-emerald-500" />
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Product Performance</h2>
          <button
            onClick={handleExportProductsCSV}
            className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Download className="h-4 w-4" />
            CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">SKU</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Category</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Units Sold</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Revenue</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Cost</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Margin %</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map((p) => (
                <tr key={p.sku} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-foreground">{p.product}</td>
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-muted-foreground">{p.sku}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{p.category}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{p.unitsSold.toLocaleString('en-IN')}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-green-600 dark:text-green-400">{formatCurrency(p.revenue)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-muted-foreground">{formatCurrency(p.cost)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums font-medium text-foreground">{p.marginPercent}%</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums font-medium text-green-600 dark:text-green-400">{formatCurrency(p.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Category Summary</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExportCategoryCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Download className="h-4 w-4" />
              CSV
            </button>
            <button
              onClick={() => { exportToPDF('product-report'); showToast('success', 'Product report exported as PDF'); }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <FileText className="h-4 w-4" />
              PDF
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Category</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Products</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Sales</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Avg Margin</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Contribution %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categorySummaries.map((c) => (
                <tr key={c.category} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-foreground">{c.category}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{c.products}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-green-600 dark:text-green-400">{formatCurrency(c.totalSales)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums font-medium text-foreground">{c.avgMargin}%</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{c.contributionPercent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function ProductReportPage() {
  return <ProductDashboard />;
}
