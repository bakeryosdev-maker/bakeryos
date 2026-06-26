'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  Loader2,
  Play,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';

interface BatchDetail {
  id: string;
  batchNumber: string;
  recipeName: string;
  storeName: string;
  quantity: number;
  yieldQuantity: number;
  yieldUnit: string;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  productionDate: string;
}

interface TimelineEntry {
  action: string;
  timestamp: string;
  description: string;
}

interface IngredientRow {
  ingredient: string;
  plannedQty: number;
  actualQty: number | null;
  unit: string;
  costPerUnit: number;
  total: number;
}

interface VarianceRow {
  type: string;
  expected: string;
  actual: string;
  variance: string;
  percent: string;
  reason: string;
}

const mockBatches: Record<string, BatchDetail> = {
  '1': { id: '1', batchNumber: 'BCH-26-00001', recipeName: 'Sourdough Bread', storeName: 'Downtown Bakery', quantity: 50, yieldQuantity: 48, yieldUnit: 'loaves', status: 'completed', productionDate: '2026-06-20' },
  '2': { id: '2', batchNumber: 'BCH-26-00002', recipeName: 'Butter Croissants', storeName: 'Mall Kiosk', quantity: 100, yieldQuantity: 95, yieldUnit: 'pcs', status: 'completed', productionDate: '2026-06-19' },
  '3': { id: '3', batchNumber: 'BCH-26-00003', recipeName: 'Chocolate Cake', storeName: 'Warehouse', quantity: 20, yieldQuantity: 20, yieldUnit: 'unit', status: 'in_progress', productionDate: '2026-06-21' },
  '4': { id: '4', batchNumber: 'BCH-26-00004', recipeName: 'Sourdough Bread', storeName: 'Mall Kiosk', quantity: 30, yieldQuantity: 30, yieldUnit: 'loaves', status: 'planned', productionDate: '2026-06-22' },
  '5': { id: '5', batchNumber: 'BCH-26-00005', recipeName: 'Butter Croissants', storeName: 'Downtown Bakery', quantity: 60, yieldQuantity: 58, yieldUnit: 'pcs', status: 'in_progress', productionDate: '2026-06-21' },
  '6': { id: '6', batchNumber: 'BCH-26-00006', recipeName: 'Chocolate Cake', storeName: 'Downtown Bakery', quantity: 15, yieldQuantity: 15, yieldUnit: 'unit', status: 'planned', productionDate: '2026-06-23' },
  '7': { id: '7', batchNumber: 'BCH-26-00007', recipeName: 'Sourdough Bread', storeName: 'Warehouse', quantity: 80, yieldQuantity: 75, yieldUnit: 'loaves', status: 'completed', productionDate: '2026-06-18' },
  '8': { id: '8', batchNumber: 'BCH-26-00008', recipeName: 'Butter Croissants', storeName: 'Warehouse', quantity: 120, yieldQuantity: 0, yieldUnit: 'pcs', status: 'cancelled', productionDate: '2026-06-17' },
};

const statusColors: Record<string, string> = {
  planned: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  in_progress: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
};

const statusLabels: Record<string, string> = {
  planned: 'Planned',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const timeline: TimelineEntry[] = [
  { action: 'Batch Created', timestamp: '2026-06-21 08:00 AM', description: 'Batch was created and set to Planned.' },
  { action: 'Production Started', timestamp: '2026-06-21 09:15 AM', description: 'Production began at Downtown Bakery.' },
  { action: 'Production Completed', timestamp: '2026-06-21 02:30 PM', description: 'Batch completed with 48 units yielded.' },
];

const ingredients: IngredientRow[] = [
  { ingredient: 'Bread Flour', plannedQty: 25, actualQty: 24.5, unit: 'kg', costPerUnit: 1.20, total: 29.40 },
  { ingredient: 'Water', plannedQty: 15, actualQty: 15, unit: 'l', costPerUnit: 0.01, total: 0.15 },
  { ingredient: 'Salt', plannedQty: 0.5, actualQty: 0.5, unit: 'kg', costPerUnit: 0.80, total: 0.40 },
  { ingredient: 'Yeast', plannedQty: 0.2, actualQty: 0.18, unit: 'kg', costPerUnit: 4.50, total: 0.81 },
  { ingredient: 'Starter Culture', plannedQty: 1, actualQty: 0.9, unit: 'kg', costPerUnit: 2.00, total: 1.80 },
];

const costItems = [
  { label: 'Ingredient Cost', value: 32.56 },
  { label: 'Labor Cost', value: 45.00 },
  { label: 'Overhead Cost', value: 12.50 },
];

const variances: VarianceRow[] = [
  { type: 'Ingredient', expected: '$34.00', actual: '$32.56', variance: '-$1.44', percent: '-4.2%', reason: 'Slight underuse of flour and yeast.' },
  { type: 'Yield', expected: '50 units', actual: '48 units', variance: '-2 units', percent: '-4.0%', reason: 'Dough loss during shaping.' },
];

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex gap-1 border-b border-border">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 w-24 rounded-t bg-muted" />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-20 rounded bg-muted" />
            <div className="h-10 w-full rounded-lg bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ActionButton({
  label,
  icon: Icon,
  onClick,
  loading,
  color,
}: {
  label: string;
  icon: typeof Play;
  onClick: () => void;
  loading?: boolean;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={cn(
        'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-all',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        color || 'bg-primary text-primary-foreground hover:bg-primary/90',
      )}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Icon className="h-4 w-4" />
      )}
      {label}
    </button>
  );
}

function OverviewTab({ batch }: { batch: BatchDetail }) {
  const { showToast } = useToast();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleAction = (action: string) => {
    setActionLoading(action);
    setTimeout(() => {
      setActionLoading(null);
      showToast('success', `Batch ${action} successfully!`);
    }, 800);
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch Number</p>
          <p className="mt-1 font-mono text-lg font-semibold text-foreground">{batch.batchNumber}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Recipe</p>
          <p className="mt-1 text-lg font-semibold text-foreground">{batch.recipeName}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</p>
          <p className="mt-1 text-lg font-semibold text-foreground">{batch.storeName}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</p>
          <div className="mt-1">
            <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', statusColors[batch.status])}>
              {statusLabels[batch.status]}
            </span>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Production Date</p>
          <p className="mt-1 text-lg font-semibold text-foreground">{batch.productionDate}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Quantity / Yield</p>
          <p className="mt-1 text-lg font-semibold text-foreground">
            {batch.quantity} planned / {batch.status === 'cancelled' ? '—' : `${batch.yieldQuantity} ${batch.yieldUnit}`}
          </p>
        </div>
      </div>

      {batch.status !== 'completed' && batch.status !== 'cancelled' && (
        <div className="flex flex-wrap gap-3">
          {batch.status === 'planned' && (
            <ActionButton
              label="Start Production"
              icon={Play}
              onClick={() => handleAction('started')}
              loading={actionLoading === 'started'}
            />
          )}
          {batch.status === 'in_progress' && (
            <ActionButton
              label="Complete"
              icon={CheckCircle}
              onClick={() => handleAction('completed')}
              loading={actionLoading === 'completed'}
              color="bg-green-600 text-white hover:bg-green-700"
            />
          )}
          <ActionButton
            label="Cancel"
            icon={XCircle}
            onClick={() => handleAction('cancelled')}
            loading={actionLoading === 'cancelled'}
            color="bg-red-600 text-white hover:bg-red-700"
          />
        </div>
      )}

      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Status Timeline</h3>
        <div className="space-y-0 divide-y divide-border rounded-xl border">
          {timeline.map((entry, i) => (
            <div key={i} className="flex items-start gap-3 px-4 py-3">
              <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{entry.action}</p>
                <p className="text-xs text-muted-foreground">{entry.description}</p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">{entry.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function IngredientsTab() {
  const [actualQuantities, setActualQuantities] = useState<Record<number, string>>({});
  const [tracking, setTracking] = useState(false);
  const { showToast } = useToast();

  const handleTrackActual = () => {
    setTracking(true);
    setTimeout(() => {
      setTracking(false);
      showToast('success', 'Actual quantities updated!');
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Ingredient</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Planned Qty</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actual Qty</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Unit</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Cost/Unit</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {ingredients.map((row, i) => {
              const actual = actualQuantities[i] !== undefined ? parseFloat(actualQuantities[i]) || 0 : row.actualQty || 0;
              const total = actual * row.costPerUnit;
              return (
                <tr key={i} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{row.ingredient}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{row.plannedQty}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <input
                      type="number"
                      step={0.01}
                      value={actualQuantities[i] ?? row.actualQty ?? ''}
                      onChange={(e) => setActualQuantities((prev) => ({ ...prev, [i]: e.target.value }))}
                      className="h-8 w-20 rounded border border-input bg-background px-2 text-right text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{row.unit}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">${row.costPerUnit.toFixed(2)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums font-medium text-foreground">${total.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end">
        <button
          onClick={handleTrackActual}
          disabled={tracking}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all',
            'hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {tracking ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Loader2 className="h-4 w-4" />
          )}
          Track Actual
        </button>
      </div>
    </div>
  );
}

function CostsTab() {
  const totalCost = costItems.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-4">
        {costItems.map((item) => (
          <div key={item.label} className="rounded-xl border bg-card p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{item.label}</p>
            <p className="mt-1 text-2xl font-bold text-foreground">${item.value.toFixed(2)}</p>
          </div>
        ))}
        <div className="rounded-xl border bg-card p-4 ring-1 ring-primary/20">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Cost</p>
          <p className="mt-1 text-2xl font-bold text-primary">${totalCost.toFixed(2)}</p>
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Cost & Yield Variances</h3>
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="min-w-full divide-y divide-border">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Expected</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actual</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Variance</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">%</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {variances.map((row, i) => {
                const isNegative = row.variance.startsWith('-');
                return (
                  <tr key={i} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{row.type}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{row.expected}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{row.actual}</td>
                    <td className={cn('whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums font-medium', isNegative ? 'text-red-600' : 'text-green-600')}>
                      {row.variance}
                    </td>
                    <td className={cn('whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums', isNegative ? 'text-red-600' : 'text-green-600')}>
                      {row.percent}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{row.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function BatchDetailForm({ id }: { id: string }) {
  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState<BatchDetail | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setBatch(mockBatches[id] || null);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [id]);

  if (loading) return <Skeleton />;
  if (!batch) return <p className="py-12 text-center text-muted-foreground">Batch not found.</p>;

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/production/batches"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Batches
        </Link>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <Tabs defaultValue="overview">
          <div className="border-b border-border px-6 pt-4">
            <TabList>
              <Tab value="overview">Overview</Tab>
              <Tab value="ingredients">Ingredients</Tab>
              <Tab value="costs">Costs & Variances</Tab>
            </TabList>
          </div>
          <div className="p-6">
            <TabPanel value="overview">
              <OverviewTab batch={batch} />
            </TabPanel>
            <TabPanel value="ingredients">
              <IngredientsTab />
            </TabPanel>
            <TabPanel value="costs">
              <CostsTab />
            </TabPanel>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

export default function BatchDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <BatchDetailForm id={params.id}  />;
}
