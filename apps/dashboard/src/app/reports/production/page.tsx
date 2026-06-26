'use client';

import { useState, useEffect } from 'react';
import {
  FlaskConical,
  Package,
  Percent,
  IndianRupee,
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

interface BatchSummary {
  batchNo: string;
  recipe: string;
  store: string;
  qty: number;
  yieldPercent: number;
  cost: number;
  status: string;
}

interface IngredientUsage {
  ingredient: string;
  qtyUsed: number;
  unit: string;
}

const stores = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'eastside', label: 'East Side Bakery' },
  { value: 'central', label: 'Central Cafe' },
  { value: 'mall', label: 'Mall Outlet' },
  { value: 'airport', label: 'Airport Kiosk' },
];

const dailyProduction = [
  { label: 'Mon', value: 1850 },
  { label: 'Tue', value: 1720 },
  { label: 'Wed', value: 1900 },
  { label: 'Thu', value: 1680 },
  { label: 'Fri', value: 2100 },
  { label: 'Sat', value: 1980 },
  { label: 'Sun', value: 1570 },
];

const batches: BatchSummary[] = [
  { batchNo: 'B-2026-001', recipe: 'Sourdough Bread', store: 'Downtown Bakery', qty: 240, yieldPercent: 96.0, cost: 3840, status: 'Completed' },
  { batchNo: 'B-2026-002', recipe: 'Baguette', store: 'Downtown Bakery', qty: 300, yieldPercent: 97.5, cost: 3600, status: 'Completed' },
  { batchNo: 'B-2026-003', recipe: 'Croissant', store: 'East Side Bakery', qty: 200, yieldPercent: 94.0, cost: 4000, status: 'Completed' },
  { batchNo: 'B-2026-004', recipe: 'Chocolate Cake', store: 'Central Cafe', qty: 80, yieldPercent: 98.0, cost: 4800, status: 'Completed' },
  { batchNo: 'B-2026-005', recipe: 'Whole Wheat Loaf', store: 'Downtown Bakery', qty: 180, yieldPercent: 95.5, cost: 3240, status: 'Completed' },
  { batchNo: 'B-2026-006', recipe: 'Blueberry Muffins', store: 'Mall Outlet', qty: 360, yieldPercent: 93.0, cost: 4320, status: 'Completed' },
  { batchNo: 'B-2026-007', recipe: 'Cinnamon Rolls', store: 'East Side Bakery', qty: 160, yieldPercent: 96.5, cost: 3520, status: 'Completed' },
  { batchNo: 'B-2026-008', recipe: 'Banana Bread', store: 'Central Cafe', qty: 120, yieldPercent: 94.8, cost: 2880, status: 'In Progress' },
  { batchNo: 'B-2026-009', recipe: 'Apple Pie', store: 'Mall Outlet', qty: 60, yieldPercent: 97.0, cost: 4200, status: 'In Progress' },
  { batchNo: 'B-2026-010', recipe: 'Sourdough Bread', store: 'Airport Kiosk', qty: 200, yieldPercent: 95.0, cost: 3200, status: 'Planned' },
];

const ingredientUsage: IngredientUsage[] = [
  { ingredient: 'All-Purpose Flour', qtyUsed: 1250, unit: 'kg' },
  { ingredient: 'Bread Flour', qtyUsed: 980, unit: 'kg' },
  { ingredient: 'Unsalted Butter', qtyUsed: 320, unit: 'kg' },
  { ingredient: 'Cane Sugar', qtyUsed: 280, unit: 'kg' },
  { ingredient: 'Fresh Eggs', qtyUsed: 2400, unit: 'pcs' },
  { ingredient: 'Whole Milk', qtyUsed: 420, unit: 'l' },
  { ingredient: 'Dark Chocolate', qtyUsed: 85, unit: 'kg' },
  { ingredient: 'Vanilla Extract', qtyUsed: 12, unit: 'l' },
];

const costBreakdown = [
  { label: 'Ingredient', value: 68, color: 'bg-amber-500' },
  { label: 'Labor', value: 18, color: 'bg-blue-500' },
  { label: 'Overhead', value: 14, color: 'bg-emerald-500' },
];

const statusColors: Record<string, string> = {
  Completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'In Progress': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Planned: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
};

function StatCard({ icon: Icon, label, value, color }: { icon: typeof FlaskConical; label: string; value: string; color?: string }) {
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
      </div>
      <div className="h-64 rounded-xl bg-muted" />
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 flex-1 rounded bg-muted" />
              <div className="h-8 w-32 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const totalCost = 3770 * 48;
const ingredientCost = Math.round(totalCost * 0.68);
const laborCost = Math.round(totalCost * 0.18);
const overheadCost = Math.round(totalCost * 0.14);

function ProductionDashboard() {
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [store, setStore] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleExportBatchCSV = () => {
    const headers = ['Batch #', 'Recipe', 'Store', 'Quantity', 'Yield %', 'Cost', 'Status'];
    const rows = batches.map((b) => [
      b.batchNo, b.recipe, b.store, String(b.qty),
      `${b.yieldPercent}%`, formatCurrency(b.cost), b.status,
    ]);
    exportToCSV('batch-summary', headers, rows);
    showToast('success', 'Batch summary exported as CSV');
  };

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={FlaskConical} label="Total Batches" value="48" />
        <StatCard icon={Package} label="Units Produced" value="12,800" color="text-blue-600 dark:text-blue-400" />
        <StatCard icon={Percent} label="Avg Yield" value="95.2%" color="text-amber-600 dark:text-amber-400" />
        <StatCard icon={IndianRupee} label="Avg Cost/Batch" value={formatCurrency(3770)} color="text-green-600 dark:text-green-400" />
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

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Daily Production (Units)</h2>
        <BarChart data={dailyProduction} height={220} color="bg-violet-500" />
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Batch Summary</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExportBatchCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Download className="h-4 w-4" />
              CSV
            </button>
            <button
              onClick={() => { exportToPDF('production-report'); showToast('success', 'Production report exported as PDF'); }}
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
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch #</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Recipe</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Qty</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Yield %</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Cost</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {batches.map((b) => (
                <tr key={b.batchNo} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-foreground">{b.batchNo}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-foreground">{b.recipe}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{b.store}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{b.qty}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums font-medium text-foreground">{b.yieldPercent}%</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{formatCurrency(b.cost)}</td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', statusColors[b.status])}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-lg font-semibold text-foreground">Ingredient Usage</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Ingredient</th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Quantity Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ingredientUsage.map((i) => (
                  <tr key={i.ingredient} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-6 py-4 text-foreground">{i.ingredient}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{i.qtyUsed.toLocaleString('en-IN')} {i.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Cost Breakdown</h2>
          <div className="space-y-6">
            {costBreakdown.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{item.label}</span>
                  <span className="text-muted-foreground">{item.value}%</span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn('h-full rounded-full transition-all', item.color)}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="mt-4 space-y-1 border-t border-border pt-4 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Ingredient Cost</span>
                <span className="font-medium text-foreground">{formatCurrency(ingredientCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>Labor Cost</span>
                <span className="font-medium text-foreground">{formatCurrency(laborCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>Overhead Cost</span>
                <span className="font-medium text-foreground">{formatCurrency(overheadCost)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-semibold text-foreground">
                <span>Total Cost</span>
                <span>{formatCurrency(totalCost)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductionReportPage() {
  return <ProductionDashboard />;
}
