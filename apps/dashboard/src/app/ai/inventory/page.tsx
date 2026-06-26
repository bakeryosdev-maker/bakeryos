'use client';

import { useState, useCallback } from 'react';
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
import type { AgentAnalysis, Anomaly, CorrectionSuggestion, StockExplanation } from '@/lib/ai/types';

const products = [
  { name: 'All-Purpose Flour', sku: 'APF-001', category: 'flour', store: 'Downtown Bakery' },
  { name: 'Bread Flour', sku: 'BFL-002', category: 'flour', store: 'Downtown Bakery' },
  { name: 'Unsalted Butter', sku: 'BUT-005', category: 'dairy', store: 'Downtown Bakery' },
  { name: 'Whole Milk', sku: 'MLK-006', category: 'dairy', store: 'East Side Bakery' },
  { name: 'Fresh Eggs', sku: 'EGG-008', category: 'dairy', store: 'Downtown Bakery' },
  { name: 'Cane Sugar', sku: 'SUG-009', category: 'dry', store: 'Westside Warehouse' },
  { name: 'Brown Sugar', sku: 'BSU-010', category: 'dry', store: 'Westside Warehouse' },
  { name: 'Baking Powder', sku: 'BKP-011', category: 'dry', store: 'Downtown Bakery' },
  { name: 'Dark Chocolate Chips', sku: 'CHC-013', category: 'dry', store: 'Mall Outlet' },
  { name: 'Cocoa Powder', sku: 'COC-014', category: 'dry', store: 'Downtown Bakery' },
  { name: 'Paper Boxes (Small)', sku: 'PBX-015', category: 'packaging', store: 'Westside Warehouse' },
  { name: 'Paper Boxes (Large)', sku: 'PBX-016', category: 'packaging', store: 'Westside Warehouse' },
];

const inventoryItems = [
  { id: '1', product: 'All-Purpose Flour', sku: 'APF-001', batch: 'B-2026-001', category: 'flour', store: 'Downtown Bakery', quantity: 250, unit: 'kg', location: 'Aisle A-01', unitCost: 35, totalCost: 8750, expiryDate: '2027-01-15', status: 'In Stock' },
  { id: '2', product: 'Bread Flour', sku: 'BFL-002', batch: 'B-2026-002', category: 'flour', store: 'Downtown Bakery', quantity: 180, unit: 'kg', location: 'Aisle A-02', unitCost: 38, totalCost: 6840, expiryDate: '2026-12-20', status: 'In Stock' },
  { id: '3', product: 'Unsalted Butter', sku: 'BUT-005', batch: 'B-2026-010', category: 'dairy', store: 'Downtown Bakery', quantity: 45, unit: 'kg', location: 'Cooler C-01', unitCost: 220, totalCost: 9900, expiryDate: '2026-07-10', status: 'Low Stock' },
  { id: '4', product: 'Whole Milk', sku: 'MLK-006', batch: 'B-2026-011', category: 'dairy', store: 'East Side Bakery', quantity: 0, unit: 'l', location: 'Cooler C-03', unitCost: 55, totalCost: 0, expiryDate: '2026-06-25', status: 'Out of Stock' },
  { id: '5', product: 'Fresh Eggs', sku: 'EGG-008', batch: 'B-2026-013', category: 'dairy', store: 'Downtown Bakery', quantity: 120, unit: 'pcs', location: 'Cooler C-02', unitCost: 6, totalCost: 720, expiryDate: '2026-07-05', status: 'In Stock' },
  { id: '6', product: 'Cane Sugar', sku: 'SUG-009', batch: 'B-2026-003', category: 'dry', store: 'Westside Warehouse', quantity: 500, unit: 'kg', location: 'Aisle B-01', unitCost: 42, totalCost: 21000, expiryDate: '2027-06-01', status: 'In Stock' },
  { id: '7', product: 'Brown Sugar', sku: 'BSU-010', batch: 'B-2026-004', category: 'dry', store: 'Westside Warehouse', quantity: 120, unit: 'kg', location: 'Aisle B-02', unitCost: 45, totalCost: 5400, expiryDate: '2027-05-15', status: 'In Stock' },
  { id: '8', product: 'Baking Powder', sku: 'BKP-011', batch: 'B-2026-005', category: 'dry', store: 'Downtown Bakery', quantity: 15, unit: 'kg', location: 'Aisle A-03', unitCost: 80, totalCost: 1200, expiryDate: '2027-03-10', status: 'Low Stock' },
  { id: '9', product: 'Dark Chocolate Chips', sku: 'CHC-013', batch: 'B-2026-006', category: 'dry', store: 'Mall Outlet', quantity: 60, unit: 'kg', location: 'Aisle C-01', unitCost: 280, totalCost: 16800, expiryDate: '2026-11-20', status: 'In Stock' },
  { id: '10', product: 'Paper Boxes (Small)', sku: 'PBX-015', batch: 'B-2026-007', category: 'packaging', store: 'Westside Warehouse', quantity: 1000, unit: 'pcs', location: 'Shelf D-01', unitCost: 8, totalCost: 8000, expiryDate: '2027-12-31', status: 'In Stock' },
  { id: '11', product: 'Paper Boxes (Large)', sku: 'PBX-016', batch: 'B-2026-008', category: 'packaging', store: 'Westside Warehouse', quantity: 500, unit: 'pcs', location: 'Shelf D-02', unitCost: 12, totalCost: 6000, expiryDate: '2027-12-31', status: 'In Stock' },
  { id: '12', product: 'Cocoa Powder', sku: 'COC-014', batch: 'B-2026-009', category: 'dry', store: 'Downtown Bakery', quantity: 8, unit: 'kg', location: 'Aisle A-04', unitCost: 180, totalCost: 1440, expiryDate: '2026-07-22', status: 'Low Stock' },
];

const movements = [
  { id: 'm1', date: '2026-06-20', product: 'All-Purpose Flour', type: 'Received', quantity: 100, before: 150, after: 250, reference: 'PO-2026-001', reason: 'Stock received from Golden Fields Flour Mill' },
  { id: 'm2', date: '2026-06-19', product: 'Unsalted Butter', type: 'Sold', quantity: -5, before: 50, after: 45, reference: 'INV-2026-101', reason: 'Sale to walk-in customer' },
  { id: 'm3', date: '2026-06-18', product: 'Whole Milk', type: 'Wasted', quantity: -3, before: 6, after: 3, reference: 'WST-2026-001', reason: 'Expired before use' },
  { id: 'm4', date: '2026-06-17', product: 'Cane Sugar', type: 'Transferred', quantity: -50, before: 550, after: 500, reference: 'TRF-2026-001', reason: 'Transfer to Central Cafe' },
  { id: 'm5', date: '2026-06-16', product: 'Bread Flour', type: 'Adjusted', quantity: 10, before: 170, after: 180, reference: 'ADJ-2026-001', reason: 'Cycle count adjustment' },
  { id: 'm6', date: '2026-06-15', product: 'Fresh Eggs', type: 'Received', quantity: 144, before: 0, after: 144, reference: 'PO-2026-002', reason: 'Stock received from Green Valley Dairy' },
  { id: 'm7', date: '2026-06-14', product: 'Dark Chocolate Chips', type: 'Sold', quantity: -20, before: 80, after: 60, reference: 'INV-2026-102', reason: 'Used in production' },
  { id: 'm8', date: '2026-06-13', product: 'Whole Milk', type: 'Expired', quantity: -3, before: 9, after: 6, reference: 'EXP-2026-001', reason: 'Product reached expiry date' },
  { id: 'm9', date: '2026-06-12', product: 'Baking Powder', type: 'Received', quantity: 25, before: 0, after: 25, reference: 'PO-2026-003', reason: 'Stock received from SpiceRoute Trading' },
  { id: 'm10', date: '2026-06-11', product: 'Cocoa Powder', type: 'Adjusted', quantity: -2, before: 10, after: 8, reference: 'ADJ-2026-002', reason: 'Damaged packaging disposed' },
];

const differences = [
  { product: 'Unsalted Butter', sku: 'BUT-005', expectedClosing: 45, actualClosing: 42, variance: 3, costPerUnit: 220, varianceValue: 660, store: 'Downtown Bakery', date: '2026-06-21' },
  { product: 'Whole Milk', sku: 'MLK-006', expectedClosing: 0, actualClosing: 0, variance: 0, costPerUnit: 55, varianceValue: 0, store: 'East Side Bakery', date: '2026-06-21' },
  { product: 'Cocoa Powder', sku: 'COC-014', expectedClosing: 8, actualClosing: 6, variance: 2, costPerUnit: 180, varianceValue: 360, store: 'Downtown Bakery', date: '2026-06-21' },
  { product: 'Baking Powder', sku: 'BKP-011', expectedClosing: 15, actualClosing: 12, variance: 3, costPerUnit: 80, varianceValue: 240, store: 'Downtown Bakery', date: '2026-06-21' },
  { product: 'Dark Chocolate Chips', sku: 'CHC-013', expectedClosing: 60, actualClosing: 58, variance: 2, costPerUnit: 280, varianceValue: 560, store: 'Mall Outlet', date: '2026-06-21' },
];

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

function InventoryOverview({ onAnalyze, loading }: { onAnalyze: () => void; loading: boolean }) {
  const totalValue = inventoryItems.reduce((s, i) => s + i.totalCost, 0);
  const lowStock = inventoryItems.filter((i) => i.status === 'Low Stock').length;
  const outOfStock = inventoryItems.filter((i) => i.status === 'Out of Stock').length;
  const totalMovements = movements.length;

  return (
    <div className="space-y-6">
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
          <p className="text-sm text-muted-foreground">Movements (30d)</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{totalMovements}</p>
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
    </div>
  );
}

export default function AIInventoryPage() {
  const [analysis, setAnalysis] = useState<AgentAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'inventory' | 'analysis'>('inventory');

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
          differences,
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
  }, []);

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
            {typeof window !== 'undefined' ? 'configured via AI_API_KEY' : 'server-side'}
          </code>
        </div>
      </div>

      {activeView === 'inventory' ? (
        <InventoryOverview onAnalyze={runAnalysis} loading={loading} />
      ) : (
        <AIAnalysisView analysis={analysis} loading={loading} />
      )}
    </div>
  );
}
