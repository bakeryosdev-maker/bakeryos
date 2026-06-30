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
import { createClient } from '@/lib/supabase/client';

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

const storeOptions = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'eastside', label: 'East Side Bakery' },
  { value: 'central', label: 'Central Cafe' },
  { value: 'mall', label: 'Mall Outlet' },
  { value: 'airport', label: 'Airport Kiosk' },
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
  const [products, setProducts] = useState<ProductPerformance[]>([]);
  const [categoryList, setCategoryList] = useState<string[]>(['All']);
  const [categorySummaries, setCategorySummaries] = useState<CategorySummary[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: productsData } = await supabase
          .from('products')
          .select('*, categories(name)');
        const { data: cats } = await supabase
          .from('categories')
          .select('name');
        if (cats) {
          setCategoryList(['All', ...cats.map((c) => c.name)]);
        }
        if (productsData) {
          const prods = productsData.map((p) => {
            const catName = (p.categories as { name: string })?.name || 'Uncategorized';
            const cost = p.cost || 0;
            const price = p.price || 0;
            const margin = price > 0 ? ((price - cost) / price) * 100 : 0;
            return {
              product: p.name,
              sku: p.sku || p.product_code || '',
              category: catName,
              unitsSold: 0,
              revenue: 0,
              cost: cost,
              marginPercent: Math.round(margin * 10) / 10,
              profit: 0,
            };
          });
          setProducts(prods);

          const catMap = new Map<string, { products: number; totalSales: number; totalMargin: number }>();
          prods.forEach((p) => {
            const existing = catMap.get(p.category) || { products: 0, totalSales: 0, totalMargin: 0 };
            existing.products++;
            existing.totalSales += p.revenue;
            existing.totalMargin += p.marginPercent;
            catMap.set(p.category, existing);
          });
          const totalSales = Array.from(catMap.values()).reduce((s, c) => s + c.totalSales, 0);
          setCategorySummaries(Array.from(catMap.entries()).map(([cat, data]) => ({
            category: cat,
            products: data.products,
            totalSales: data.totalSales,
            avgMargin: data.products > 0 ? Math.round(data.totalMargin / data.products * 10) / 10 : 0,
            contributionPercent: totalSales > 0 ? Math.round(data.totalSales / totalSales * 1000) / 10 : 0,
          })));
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredProducts = category === 'All'
    ? products
    : products.filter((p) => p.category === category);

  const topProducts = products
    .filter((p) => p.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10)
    .map((p) => ({ label: p.product, value: p.revenue }));

  const totalProducts = products.length;
  const totalUnitsSold = products.reduce((s, p) => s + p.unitsSold, 0);
  const avgMargin = products.length > 0 ? Math.round(products.reduce((s, p) => s + p.marginPercent, 0) / products.length) : 0;

  const handleExportProductsCSV = () => {
    const headers = ['Product', 'SKU', 'Category', 'Units Sold', 'Revenue', 'Cost', 'Margin %', 'Profit'];
    const rows = filteredProducts.map((p) => [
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

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Total Products" value={String(totalProducts)} />
        <StatCard icon={ShoppingBag} label="Units Sold" value={totalUnitsSold.toLocaleString()} color="text-blue-600 dark:text-blue-400" />
        <StatCard icon={TrendingUp} label="Top Seller" value={topProducts.length > 0 ? `${topProducts[0].label} - ${topProducts[0].value.toLocaleString()}` : 'N/A'} color="text-amber-600 dark:text-amber-400" />
        <StatCard icon={Percent} label="Avg Margin" value={`${avgMargin}%`} color="text-green-600 dark:text-green-400" />
      </div>

      <FilterBar
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
        store={store}
        onStoreChange={setStore}
        stores={storeOptions}
        extraFilters={
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            >
              {categoryList.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        }
      />

      {topProducts.length > 0 && (
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Top Products by Revenue</h2>
          <BarChart data={topProducts} height={220} color="bg-emerald-500" />
        </div>
      )}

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
