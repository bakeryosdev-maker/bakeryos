'use client';

import { useState, useEffect, useCallback } from 'react';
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
import { createClient } from '@/lib/supabase/client';
import { updateBatchStatus, updateBatchIngredientActuals } from '@/lib/supabase/production-actions';

interface BatchDetail {
  id: string;
  batch_number: string;
  recipe_name: string;
  store_name: string;
  quantity: number;
  yield_quantity: number | null;
  yield_unit: string;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  production_date: string;
  started_at: string | null;
  completed_at: string | null;
  notes: string | null;
}

interface IngredientRow {
  id: string;
  ingredient_name: string;
  planned_quantity: number;
  actual_quantity: number | null;
  unit: string;
  cost_per_unit: number;
}

interface CostItem {
  ingredient_cost: number;
  labor_cost: number;
  overhead_cost: number;
  total_cost: number;
  cost_per_unit: number;
}

interface VarianceRow {
  id: string;
  variance_type: string;
  expected_value: number;
  actual_value: number;
  variance_amount: number;
  variance_percentage: number;
  reason: string;
}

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

function OverviewTab({ batch, onStatusChange }: { batch: BatchDetail; onStatusChange: () => void }) {
  const { showToast } = useToast();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleAction = async (action: string) => {
    setActionLoading(action);
    try {
      const status = action as 'planned' | 'in_progress' | 'completed' | 'cancelled';
      await updateBatchStatus(batch.id, status);
      showToast('success', `Batch ${action} successfully!`);
      onStatusChange();
    } catch {
      showToast('error', 'Failed to update batch status');
    }
    setActionLoading(null);
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch Number</p>
          <p className="mt-1 font-mono text-lg font-semibold text-foreground">{batch.batch_number}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Recipe</p>
          <p className="mt-1 text-lg font-semibold text-foreground">{batch.recipe_name}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</p>
          <p className="mt-1 text-lg font-semibold text-foreground">{batch.store_name}</p>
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
          <p className="mt-1 text-lg font-semibold text-foreground">{batch.production_date}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Quantity / Yield</p>
          <p className="mt-1 text-lg font-semibold text-foreground">
            {batch.quantity} planned / {batch.status === 'cancelled' ? '—' : `${batch.yield_quantity ?? 0} ${batch.yield_unit}`}
          </p>
        </div>
      </div>

      {batch.status !== 'completed' && batch.status !== 'cancelled' && (
        <div className="flex flex-wrap gap-3">
          {batch.status === 'planned' && (
            <ActionButton
              label="Start Production"
              icon={Play}
              onClick={() => handleAction('in_progress')}
              loading={actionLoading === 'in_progress'}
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
          <div className="flex items-start gap-3 px-4 py-3">
            <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <div className="h-2 w-2 rounded-full bg-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Batch Created</p>
              <p className="text-xs text-muted-foreground">Batch was created and set to Planned.</p>
            </div>
          </div>
          {batch.started_at && (
            <div className="flex items-start gap-3 px-4 py-3">
              <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Production Started</p>
                <p className="text-xs text-muted-foreground">Production began at {batch.store_name}.</p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">{new Date(batch.started_at).toLocaleString()}</span>
            </div>
          )}
          {batch.completed_at && (
            <div className="flex items-start gap-3 px-4 py-3">
              <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Production Completed</p>
                <p className="text-xs text-muted-foreground">Batch completed with {batch.yield_quantity ?? 0} units yielded.</p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">{new Date(batch.completed_at).toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function IngredientsTab({ batchId }: { batchId: string }) {
  const [ingredients, setIngredients] = useState<IngredientRow[]>([]);
  const [actualQuantities, setActualQuantities] = useState<Record<string, string>>({});
  const [tracking, setTracking] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const supabase = createClient();
    async function fetchIngredients() {
      const { data } = await supabase
        .from('batch_ingredients')
        .select('id, planned_quantity, actual_quantity, unit, cost_per_unit, ingredient:ingredients(name)')
        .eq('batch_id', batchId)
        .order('created_at');

      if (data) {
        setIngredients(data.map((i: Record<string, unknown>) => ({
          id: i.id as string,
          ingredient_name: (i.ingredient as Record<string, unknown> | null)?.name as string ?? '—',
          planned_quantity: (i.planned_quantity as number) ?? 0,
          actual_quantity: i.actual_quantity as number | null,
          unit: (i.unit as string) ?? '',
          cost_per_unit: (i.cost_per_unit as number) ?? 0,
        })));
      }
    }
    fetchIngredients();
  }, [batchId]);

  const handleTrackActual = async () => {
    setTracking(true);
    try {
      const updates = ingredients
        .filter((ing) => actualQuantities[ing.id] !== undefined)
        .map((ing) => ({
          id: ing.id,
          actual_quantity: parseFloat(actualQuantities[ing.id]) || 0,
        }));
      if (updates.length > 0) {
        await updateBatchIngredientActuals(batchId, updates);
      }
      showToast('success', 'Actual quantities updated!');
    } catch {
      showToast('error', 'Failed to update quantities');
    }
    setTracking(false);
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
            {ingredients.map((row) => {
              const actual = actualQuantities[row.id] !== undefined ? parseFloat(actualQuantities[row.id]) || 0 : row.actual_quantity || 0;
              const total = actual * row.cost_per_unit;
              return (
                <tr key={row.id} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{row.ingredient_name}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">{row.planned_quantity}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <input
                      type="number"
                      step={0.01}
                      value={actualQuantities[row.id] ?? row.actual_quantity ?? ''}
                      onChange={(e) => setActualQuantities((prev) => ({ ...prev, [row.id]: e.target.value }))}
                      className="h-8 w-20 rounded border border-input bg-background px-2 text-right text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{row.unit}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">₹{row.cost_per_unit.toLocaleString('en-IN')}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums font-medium text-foreground">₹{total.toLocaleString('en-IN')}</td>
                </tr>
              );
            })}
            {ingredients.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">No ingredients recorded for this batch.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {ingredients.length > 0 && (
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
      )}
    </div>
  );
}

function CostsTab({ batchId }: { batchId: string }) {
  const [costs, setCosts] = useState<CostItem | null>(null);
  const [variances, setVariances] = useState<VarianceRow[]>([]);

  useEffect(() => {
    const supabase = createClient();
    async function fetchData() {
      const [costsRes, variancesRes] = await Promise.all([
        supabase
          .from('production_costs')
          .select('ingredient_cost, labor_cost, overhead_cost, total_cost, cost_per_unit')
          .eq('batch_id', batchId)
          .maybeSingle(),
        supabase
          .from('production_variances')
          .select('id, variance_type, expected_value, actual_value, variance_amount, variance_percentage, reason')
          .eq('batch_id', batchId)
          .order('created_at'),
      ]);
      if (costsRes.data) setCosts(costsRes.data as unknown as CostItem);
      if (variancesRes.data) {
        setVariances(variancesRes.data.map((v: Record<string, unknown>) => ({
          id: v.id as string,
          variance_type: v.variance_type as string,
          expected_value: (v.expected_value as number) ?? 0,
          actual_value: (v.actual_value as number) ?? 0,
          variance_amount: (v.variance_amount as number) ?? 0,
          variance_percentage: (v.variance_percentage as number) ?? 0,
          reason: (v.reason as string) ?? '',
        })));
      }
    }
    fetchData();
  }, [batchId]);

  const costItems = costs ? [
    { label: 'Ingredient Cost', value: costs.ingredient_cost },
    { label: 'Labor Cost', value: costs.labor_cost },
    { label: 'Overhead Cost', value: costs.overhead_cost },
  ] : [];

  const totalCost = costs?.total_cost ?? 0;

  return (
    <div className="space-y-8">
      {costs ? (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            {costItems.map((item) => (
              <div key={item.label} className="rounded-xl border bg-card p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-2xl font-bold text-foreground">₹{(item.value ?? 0).toLocaleString('en-IN')}</p>
              </div>
            ))}
            <div className="rounded-xl border bg-card p-4 ring-1 ring-primary/20">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Cost</p>
              <p className="mt-1 text-2xl font-bold text-primary">₹{totalCost.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {variances.length > 0 && (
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
                    {variances.map((row) => {
                      const isNegative = row.variance_amount < 0;
                      return (
                        <tr key={row.id} className="transition-colors hover:bg-muted/30">
                          <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{row.variance_type}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">₹{row.expected_value.toLocaleString('en-IN')}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">₹{row.actual_value.toLocaleString('en-IN')}</td>
                          <td className={cn('whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums font-medium', isNegative ? 'text-red-600' : 'text-green-600')}>
                            {isNegative ? '-' : '+'}₹{Math.abs(row.variance_amount).toLocaleString('en-IN')}
                          </td>
                          <td className={cn('whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums', isNegative ? 'text-red-600' : 'text-green-600')}>
                            {row.variance_percentage > 0 ? '+' : ''}{row.variance_percentage.toFixed(1)}%
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{row.reason || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="py-8 text-center text-muted-foreground">No cost data recorded for this batch.</p>
      )}
    </div>
  );
}

function BatchDetailForm({ id }: { id: string }) {
  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState<BatchDetail | null>(null);

  const fetchBatch = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('production_batches')
      .select('id, batch_number, quantity, yield_quantity, yield_unit, status, production_date, started_at, completed_at, notes, recipe:recipes(name), store:stores(name)')
      .eq('id', id)
      .is('deleted_at', null)
      .maybeSingle();

    if (!error && data) {
      setBatch({
        id: data.id as string,
        batch_number: data.batch_number as string,
        recipe_name: ((data.recipe as unknown as Record<string, unknown>)?.name as string) ?? '—',
        store_name: ((data.store as unknown as Record<string, unknown>)?.name as string) ?? '—',
        quantity: data.quantity as number,
        yield_quantity: data.yield_quantity as number | null,
        yield_unit: data.yield_unit as string,
        status: data.status as BatchDetail['status'],
        production_date: data.production_date as string,
        started_at: data.started_at as string | null,
        completed_at: data.completed_at as string | null,
        notes: data.notes as string | null,
      });
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchBatch();
  }, [fetchBatch]);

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
              <OverviewTab batch={batch} onStatusChange={fetchBatch} />
            </TabPanel>
            <TabPanel value="ingredients">
              <IngredientsTab batchId={id} />
            </TabPanel>
            <TabPanel value="costs">
              <CostsTab batchId={id} />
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
