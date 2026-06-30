'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  Brain,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  TrendingUp,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Search,
  X,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { SkeletonCard, SkeletonChart } from '@/components/ui/skeleton';
import type { AgentAnalysis, Anomaly, CorrectionSuggestion, StockExplanation, InventoryItem, InventoryMovement } from '@/lib/ai/types';
import { createClient } from '@/lib/supabase/client';

async function fetchInventoryData(): Promise<{ items: InventoryItem[]; movements: InventoryMovement[] }> {
  const supabase = createClient();

  const { data: invRows } = await supabase
    .from('inventory')
    .select('*, product:products(id, name, sku), master_item:master_inventory_items(id, code, name, category), store:stores(id, name)')
    .is('deleted_at', null);

  const items: InventoryItem[] = (invRows ?? []).map((i) => {
    const masterItem = i.master_item as { code: string; name: string; category: string } | null;
    const product = i.product as { name: string; sku: string } | null;
    const name = masterItem?.name ?? product?.name ?? 'Unknown';
    return {
      id: i.id,
      product: name,
      sku: masterItem?.code ?? product?.sku ?? '',
      batch: i.batch_number ?? '',
      category: masterItem?.category ?? i.category ?? '',
      store: (i.store as { name: string })?.name ?? '',
      quantity: i.quantity ?? 0,
      unit: i.unit ?? 'unit',
      unitCost: i.unit_cost ?? 0,
      totalCost: (i.quantity ?? 0) * (i.unit_cost ?? 0),
      expiryDate: i.expiry_date ?? '',
      status: i.quantity === 0 ? 'Out of Stock'
        : i.quantity <= (i.low_stock_threshold ?? 10) ? 'Low Stock'
        : 'In Stock',
    };
  });

  const { data: movRows } = await supabase
    .from('inventory_movements')
    .select('*, inventory_id')
    .order('created_at', { ascending: false })
    .limit(50);

  const invNameMap = new Map<string, string>();
  const invIds = (movRows ?? []).map((m) => m.inventory_id).filter(Boolean);
  if (invIds.length > 0) {
    const { data: invForMov } = await supabase
      .from('inventory')
      .select('id, product:products(name), master_item:master_inventory_items(name)')
      .in('id', invIds);
    for (const inv of invForMov ?? []) {
      const masterItem = Array.isArray(inv.master_item) ? inv.master_item[0] : inv.master_item;
      const product = Array.isArray(inv.product) ? inv.product[0] : inv.product;
      invNameMap.set(inv.id, masterItem?.name ?? product?.name ?? 'Unknown');
    }
  }

  const movements: InventoryMovement[] = (movRows ?? []).map((m) => ({
    id: m.id,
    date: m.created_at?.split('T')[0] ?? '',
    product: invNameMap.get(m.inventory_id ?? '') ?? 'Unknown',
    type: m.movement_type ?? '',
    quantity: m.quantity ?? 0,
    before: m.quantity_before ?? 0,
    after: m.quantity_after ?? 0,
    reference: m.reference_type ?? '',
    reason: m.reason ?? '',
  }));

  return { items, movements };
}

const severityColors: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-900/50',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-900/50',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-900/50',
  low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50',
};

const priorityColors: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
};

function AnomalyCard({ anomaly }: { anomaly: Anomaly }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn('rounded-lg border p-4 transition-colors', severityColors[anomaly.severity])}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-start justify-between text-left"
        aria-label={`${anomaly.type} anomaly for ${anomaly.product}`}
      >
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className={cn('inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase', severityColors[anomaly.severity])}>
              {anomaly.severity}
            </span>
            <span className="text-xs font-medium text-muted-foreground">{anomaly.type}</span>
          </div>
          <p className="mt-1 font-medium text-foreground">{anomaly.product} · {anomaly.store}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold tabular-nums text-foreground">₹{anomaly.impact.toLocaleString('en-IN')}</span>
          {open ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
        </div>
      </button>
      {open && (
        <div className="mt-3 space-y-2 border-t pt-3">
          <p className="text-sm text-foreground/80">{anomaly.description}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Confidence: {Math.round(anomaly.confidence * 100)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

function ExplanationCard({ explanation }: { explanation: StockExplanation }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-start justify-between text-left"
        aria-label={`Explanation for ${explanation.product}`}
      >
        <div>
          <p className="font-medium text-foreground">{explanation.product} <span className="text-xs text-muted-foreground">({explanation.sku})</span></p>
          <p className="text-sm text-muted-foreground">Variance: {explanation.variance > 0 ? `+${explanation.variance}` : explanation.variance} units</p>
        </div>
        {open ? <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
      </button>
      {open && (
        <div className="mt-3 space-y-2 border-t pt-3">
          {explanation.likelyCauses.map((cause, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-foreground/80">{cause.cause}</span>
              <span className="text-xs text-muted-foreground">{Math.round(cause.probability * 100)}% likely</span>
            </div>
          ))}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Time range: {explanation.timeRange}</span>
            <span>·</span>
            <span>Confidence: {Math.round(explanation.confidence * 100)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

function CorrectionCard({ correction }: { correction: CorrectionSuggestion }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className={cn('inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase', priorityColors[correction.priority])}>
              {correction.priority}
            </span>
            <span className="text-sm font-medium text-foreground">{correction.product}</span>
            <span className="text-xs text-muted-foreground">({correction.sku})</span>
          </div>
          <p className="mt-2 text-sm font-medium text-foreground/90">{correction.action}</p>
          <p className="mt-1 text-xs text-muted-foreground">{correction.reason}</p>
          <p className="mt-1 text-xs text-green-600 dark:text-green-400">{correction.expectedOutcome}</p>
        </div>
      </div>
    </div>
  );
}

function AIAnalysisView({ analysis, loading }: { analysis: AgentAnalysis | null; loading: boolean }) {
  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonChart height={200} />
        <SkeletonChart height={200} />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Brain className="mb-4 h-16 w-16 text-muted-foreground/40" />
        <h3 className="text-lg font-semibold text-foreground">No Analysis Yet</h3>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          Run AI analysis on current inventory data to detect anomalies, understand stock differences, and get correction suggestions.
        </p>
      </div>
    );
  }

  const hasErrors = analysis.summary.startsWith('Analysis unavailable:');

  return (
    <div className="space-y-8">
      {hasErrors && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <p className="text-sm text-red-700 dark:text-red-300">{analysis.summary}</p>
          </div>
        </div>
      )}

      {!hasErrors && (
        <>
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <Brain className="mt-1 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h3 className="font-semibold text-foreground">AI Summary</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{analysis.summary}</p>
              </div>
            </div>
            <p className="mt-3 text-[10px] text-muted-foreground/60">Analyzed at {new Date(analysis.analyzedAt).toLocaleString('en-IN')}</p>
          </div>

          {analysis.anomalies.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-semibold text-foreground">Anomalies Detected</h2>
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                  {analysis.anomalies.length}
                </span>
              </div>
              <div className="space-y-2">
                {analysis.anomalies.map((a, i) => (
                  <AnomalyCard key={i} anomaly={a} />
                ))}
              </div>
            </section>
          )}

          {analysis.explanations.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Search className="h-5 w-5 text-blue-500" />
                <h2 className="text-lg font-semibold text-foreground">Stock Difference Explanations</h2>
              </div>
              <div className="space-y-2">
                {analysis.explanations.map((e, i) => (
                  <ExplanationCard key={i} explanation={e} />
                ))}
              </div>
            </section>
          )}

          {analysis.corrections.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-green-500" />
                <h2 className="text-lg font-semibold text-foreground">Suggested Corrections</h2>
              </div>
              <div className="space-y-2">
                {analysis.corrections.map((c, i) => (
                  <CorrectionCard key={i} correction={c} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function InventoryOverview({ onAnalyze, loading, inventoryItems, movements, dataLoading }: { onAnalyze: () => void; loading: boolean; inventoryItems: InventoryItem[]; movements: InventoryMovement[]; dataLoading: boolean }) {
  const totalValue = inventoryItems.reduce((s, i) => s + i.totalCost, 0);
  const lowStock = inventoryItems.filter((i) => i.status === 'Low Stock').length;
  const outOfStock = inventoryItems.filter((i) => i.status === 'Out of Stock').length;

  return (
    <div className="space-y-6">
      {dataLoading ? (
        <div className="space-y-6">
          <SkeletonCard />
          <SkeletonChart height={200} />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted-foreground">Total Inventory Value</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">₹{totalValue.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted-foreground">Low Stock Items</p>
          <p className={cn('mt-1 text-2xl font-bold tabular-nums', lowStock > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-foreground')}>
            {lowStock}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted-foreground">Out of Stock</p>
          <p className={cn('mt-1 text-2xl font-bold tabular-nums', outOfStock > 0 ? 'text-red-600 dark:text-red-400' : 'text-foreground')}>
            {outOfStock}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted-foreground">Total Items</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{inventoryItems.length}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">SKU</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Qty</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Value (₹)</th>
              <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {inventoryItems.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">{item.product}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">{item.sku}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{item.store}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{item.quantity} {item.unit}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">₹{item.totalCost.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-center">
                  <span className={cn(
                    'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
                    item.status === 'In Stock' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    item.status === 'Low Stock' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                    item.status === 'Out of Stock' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
                  )}>
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-8 py-4 text-base font-semibold shadow-lg transition-all',
            loading
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl active:scale-[0.98]',
          )}
          aria-label="Run AI inventory analysis"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Brain className="h-5 w-5" />
              Run AI Analysis
            </>
          )}
        </button>
      </div>
        </>
      )}
    </div>
  );
}

export default function AIInventoryPage() {
  const [analysis, setAnalysis] = useState<AgentAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'inventory' | 'analysis'>('inventory');
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    fetchInventoryData()
      .then(({ items, movements: movs }) => {
        setInventoryItems(items);
        setMovements(movs);
      })
      .catch(() => {})
      .finally(() => setDataLoading(false));
  }, []);

  const runAnalysis = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: inventoryItems,
          movements,
          differences: [],
          mode: 'full',
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Analysis failed');
      }
      const data: AgentAnalysis = await res.json();
      setAnalysis(data);
      setActiveView('analysis');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run analysis');
    } finally {
      setLoading(false);
    }
  }, [inventoryItems, movements]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Inventory Agent</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Intelligent analysis of stock movements, anomalies, and corrections
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveView('inventory')}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              activeView === 'inventory'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80',
            )}
            aria-label="View inventory data"
          >
            <TrendingUp className="h-4 w-4" />
            Inventory
          </button>
          <button
            type="button"
            onClick={() => setActiveView('analysis')}
            disabled={!analysis}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              activeView === 'analysis' && analysis
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80',
              !analysis && 'opacity-50 cursor-not-allowed',
            )}
            aria-label="View AI analysis results"
          >
            <Brain className="h-4 w-4" />
            Analysis
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">Analysis Error</p>
              <p className="mt-1 text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="shrink-0 rounded p-1 text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/50"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Brain className="h-3.5 w-3.5" />
          <span>AI provider:</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            AI-powered
          </code>
        </div>
      </div>

      {activeView === 'inventory' ? (
        <InventoryOverview onAnalyze={runAnalysis} loading={loading} inventoryItems={inventoryItems} movements={movements} dataLoading={dataLoading} />
      ) : (
        <AIAnalysisView analysis={analysis} loading={loading} />
      )}
    </div>
  );
}
