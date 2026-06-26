'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Loader2, ChevronLeft, AlertTriangle, CheckCircle,
  Clock, FileText, BarChart3, Banknote,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';

interface StockItem {
  product: string;
  opening: number;
  received: number;
  sales: number;
  waste: number;
  consumption: number;
  freebies: number;
  transfers: number;
  expectedClosing: number;
  actualClosing: number;
}

interface CashDenomination {
  denomination: string;
  count: number;
  value: number;
}

interface RootCauseEntry {
  id: string;
  category: string;
  issue: string;
  description: string;
  impact: number;
  actionTaken: string;
  owner: string;
  status: string;
}

interface Reconciliation {
  id: string;
  storeName: string;
  date: string;
  status: 'draft' | 'completed' | 'verified';
  healthScore: number;
  openingStock: number;
  receivedStock: number;
  salesValue: number;
  wasteValue: number;
  consumptionValue: number;
  freebiesValue: number;
  transfersValue: number;
  expectedClosing: number;
  actualClosing: number;
  stockVariance: number;
  expectedCash: number;
  actualCash: number;
  cashVariance: number;
  stockItems: StockItem[];
  cashDenominations: CashDenomination[];
  analysis: RootCauseEntry[];
}

const mockReconciliations: Record<string, Reconciliation> = {
  '1': {
    id: '1',
    storeName: 'Downtown Bakery',
    date: new Date().toISOString().split('T')[0],
    status: 'completed',
    healthScore: 87,
    openingStock: 15000,
    receivedStock: 5000,
    salesValue: 8500,
    wasteValue: 320,
    consumptionValue: 450,
    freebiesValue: 180,
    transfersValue: 600,
    expectedClosing: 9950,
    actualClosing: 9870,
    stockVariance: -80,
    expectedCash: 8500,
    actualCash: 8420,
    cashVariance: -80,
    stockItems: [
      { product: 'Sourdough Bread', opening: 20, received: 15, sales: 18, waste: 1, consumption: 2, freebies: 0, transfers: 2, expectedClosing: 12, actualClosing: 11 },
      { product: 'Croissant', opening: 30, received: 20, sales: 28, waste: 2, consumption: 3, freebies: 1, transfers: 0, expectedClosing: 16, actualClosing: 15 },
      { product: 'Baguette', opening: 15, received: 10, sales: 12, waste: 0, consumption: 1, freebies: 0, transfers: 3, expectedClosing: 9, actualClosing: 9 },
      { product: 'Blueberry Muffin', opening: 25, received: 30, sales: 24, waste: 3, consumption: 2, freebies: 2, transfers: 0, expectedClosing: 24, actualClosing: 22 },
      { product: 'Cinnamon Roll', opening: 18, received: 12, sales: 14, waste: 1, consumption: 1, freebies: 0, transfers: 2, expectedClosing: 12, actualClosing: 12 },
    ],
    cashDenominations: [
      { denomination: '₹2000', count: 1, value: 2000 },
      { denomination: '₹500', count: 5, value: 2500 },
      { denomination: '₹200', count: 8, value: 1600 },
      { denomination: '₹100', count: 12, value: 1200 },
      { denomination: '₹50', count: 10, value: 500 },
      { denomination: '₹20', count: 15, value: 300 },
      { denomination: '₹10', count: 20, value: 200 },
      { denomination: 'Coins', count: 45, value: 120 },
    ],
    analysis: [
      {
        id: 'a1', category: 'Stock Variance', issue: 'Sourdough shortage',
        description: 'Expected 12 sourdough loaves but only 11 found. Possible miscount during afternoon rush.',
        impact: 80, actionTaken: 'Reviewed CCTV footage', owner: 'Alice Johnson', status: 'Resolved',
      },
      {
        id: 'a2', category: 'Cash Variance', issue: 'Cash register short by ₹80',
        description: 'End-of-day cash count showed ₹80 less than expected based on sales records.',
        impact: 80, actionTaken: 'Re-counted and verified', owner: 'Bob Martinez', status: 'Resolved',
      },
    ],
  },
  '2': {
    id: '2',
    storeName: 'Mall Kiosk',
    date: new Date().toISOString().split('T')[0],
    status: 'draft',
    healthScore: 62,
    openingStock: 8000,
    receivedStock: 3000,
    salesValue: 4200,
    wasteValue: 150,
    consumptionValue: 200,
    freebiesValue: 80,
    transfersValue: 300,
    expectedClosing: 6070,
    actualClosing: 0,
    stockVariance: 0,
    expectedCash: 4200,
    actualCash: 0,
    cashVariance: 0,
    stockItems: [
      { product: 'Chocolate Chip Cookie', opening: 40, received: 20, sales: 22, waste: 2, consumption: 1, freebies: 0, transfers: 0, expectedClosing: 35, actualClosing: 0 },
      { product: 'Brownie', opening: 24, received: 12, sales: 15, waste: 0, consumption: 1, freebies: 0, transfers: 0, expectedClosing: 20, actualClosing: 0 },
    ],
    cashDenominations: [
      { denomination: '₹500', count: 3, value: 1500 },
      { denomination: '₹200', count: 5, value: 1000 },
      { denomination: '₹100', count: 10, value: 1000 },
      { denomination: '₹50', count: 8, value: 400 },
      { denomination: '₹20', count: 10, value: 200 },
      { denomination: '₹10', count: 15, value: 150 },
    ],
    analysis: [],
  },
  '3': {
    id: '3',
    storeName: 'Downtown Bakery',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    status: 'verified',
    healthScore: 94,
    openingStock: 14000,
    receivedStock: 6000,
    salesValue: 9200,
    wasteValue: 180,
    consumptionValue: 300,
    freebiesValue: 100,
    transfersValue: 800,
    expectedClosing: 9420,
    actualClosing: 9410,
    stockVariance: -10,
    expectedCash: 9200,
    actualCash: 9200,
    cashVariance: 0,
    stockItems: [
      { product: 'Sourdough Bread', opening: 18, received: 20, sales: 20, waste: 0, consumption: 2, freebies: 0, transfers: 4, expectedClosing: 12, actualClosing: 12 },
      { product: 'Croissant', opening: 28, received: 24, sales: 26, waste: 1, consumption: 2, freebies: 1, transfers: 2, expectedClosing: 20, actualClosing: 20 },
      { product: 'Baguette', opening: 12, received: 15, sales: 14, waste: 0, consumption: 1, freebies: 0, transfers: 2, expectedClosing: 10, actualClosing: 10 },
      { product: 'Apple Pie', opening: 6, received: 5, sales: 4, waste: 0, consumption: 1, freebies: 0, transfers: 1, expectedClosing: 5, actualClosing: 5 },
      { product: 'Cupcake', opening: 36, received: 24, sales: 30, waste: 2, consumption: 2, freebies: 2, transfers: 0, expectedClosing: 24, actualClosing: 23 },
    ],
    cashDenominations: [
      { denomination: '₹2000', count: 2, value: 4000 },
      { denomination: '₹500', count: 4, value: 2000 },
      { denomination: '₹200', count: 6, value: 1200 },
      { denomination: '₹100', count: 10, value: 1000 },
      { denomination: '₹50', count: 12, value: 600 },
      { denomination: '₹20', count: 10, value: 200 },
      { denomination: '₹10', count: 15, value: 150 },
      { denomination: 'Coins', count: 30, value: 50 },
    ],
    analysis: [
      {
        id: 'a3', category: 'Waste', issue: 'Bread wasted due to power outage',
        description: 'A 2-hour power outage caused the proofer to stop, ruining a batch of bread dough.',
        impact: 180, actionTaken: 'Logged incident with facilities', owner: 'Carol Chen', status: 'Resolved',
      },
    ],
  },
};

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    completed: 'bg-blue-100 text-blue-800 border-blue-200',
    verified: 'bg-green-100 text-green-800 border-green-200',
  };
  return (
    <span className={cn('rounded-full border px-3 py-1 text-xs font-semibold', styles[status] || '')}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function HealthScoreBadge({ score }: { score: number }) {
  let color: string;
  if (score >= 85) color = 'text-green-600 bg-green-50 border-green-200';
  else if (score >= 65) color = 'text-yellow-600 bg-yellow-50 border-yellow-200';
  else color = 'text-red-600 bg-red-50 border-red-200';

  return (
    <span className={cn('rounded-lg border px-3 py-1 text-sm font-bold', color)}>
      {score}/100
    </span>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex items-center gap-4">
        <div className="h-10 w-48 rounded-lg bg-muted" />
        <div className="h-8 w-24 rounded-full bg-muted" />
        <div className="h-8 w-20 rounded-lg bg-muted" />
      </div>
      <div className="flex gap-1 border-b border-border">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 w-28 rounded-t bg-muted" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-20 rounded-lg bg-muted" />
        ))}
      </div>
    </div>
  );
}

function OverviewTab({ data }: { data: Reconciliation }) {
  const varianceColor = (v: number) =>
    v === 0 ? 'text-green-600' : v < 0 ? 'text-red-600' : 'text-yellow-600';

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Stock Summary</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 rounded-lg border bg-card p-4">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Opening Stock</span>
              <span className="font-medium text-foreground">₹{data.openingStock.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Received Stock</span>
              <span className="font-medium text-foreground">+₹{data.receivedStock.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Sales Value</span>
              <span className="font-medium text-foreground">-₹{data.salesValue.toLocaleString()}</span>
            </div>
          </div>
          <div className="space-y-3 rounded-lg border bg-card p-4">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Waste</span>
              <span className="font-medium text-red-600">-₹{data.wasteValue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Consumption</span>
              <span className="font-medium text-orange-600">-₹{data.consumptionValue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Freebies</span>
              <span className="font-medium text-purple-600">-₹{data.freebiesValue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Transfers</span>
              <span className="font-medium text-blue-600">-₹{data.transfersValue.toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border bg-card p-3">
            <p className="text-xs text-muted-foreground">Expected Closing</p>
            <p className="text-lg font-semibold text-foreground">₹{data.expectedClosing.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border bg-card p-3">
            <p className="text-xs text-muted-foreground">Actual Closing</p>
            <p className="text-lg font-semibold text-foreground">₹{data.actualClosing.toLocaleString()}</p>
          </div>
          <div className={cn('rounded-lg border bg-card p-3', varianceColor(data.stockVariance))}>
            <p className="text-xs text-muted-foreground">Stock Variance</p>
            <p className="text-lg font-semibold">{data.stockVariance >= 0 ? '+' : ''}₹{data.stockVariance.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Cash Summary</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border bg-card p-3">
            <p className="text-xs text-muted-foreground">Expected Cash</p>
            <p className="text-lg font-semibold text-foreground">₹{data.expectedCash.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border bg-card p-3">
            <p className="text-xs text-muted-foreground">Actual Cash</p>
            <p className="text-lg font-semibold text-foreground">₹{data.actualCash.toLocaleString()}</p>
          </div>
          <div className={cn('rounded-lg border bg-card p-3', varianceColor(data.cashVariance))}>
            <p className="text-xs text-muted-foreground">Cash Variance</p>
            <p className="text-lg font-semibold">{data.cashVariance >= 0 ? '+' : ''}₹{data.cashVariance.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StockItemsTab({ items }: { items: StockItem[] }) {
  const totalRow = (key: keyof StockItem) =>
    items.reduce((sum, item) => sum + (item[key] as number), 0);

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3 text-right">Opening</th>
            <th className="px-4 py-3 text-right">Received</th>
            <th className="px-4 py-3 text-right">Sales</th>
            <th className="px-4 py-3 text-right">Waste</th>
            <th className="px-4 py-3 text-right">Consumption</th>
            <th className="px-4 py-3 text-right">Freebies</th>
            <th className="px-4 py-3 text-right">Transfers</th>
            <th className="px-4 py-3 text-right">Expected Closing</th>
            <th className="px-4 py-3 text-right">Actual Closing</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
              <td className="px-4 py-3 font-medium text-foreground">{item.product}</td>
              <td className="px-4 py-3 text-right text-foreground">{item.opening}</td>
              <td className="px-4 py-3 text-right text-foreground">{item.received}</td>
              <td className="px-4 py-3 text-right text-foreground">{item.sales}</td>
              <td className="px-4 py-3 text-right text-red-600">{item.waste}</td>
              <td className="px-4 py-3 text-right text-orange-600">{item.consumption}</td>
              <td className="px-4 py-3 text-right text-purple-600">{item.freebies}</td>
              <td className="px-4 py-3 text-right text-blue-600">{item.transfers}</td>
              <td className="px-4 py-3 text-right text-foreground">{item.expectedClosing}</td>
              <td className={cn(
                'px-4 py-3 text-right font-medium',
                item.actualClosing === item.expectedClosing ? 'text-green-600' : 'text-red-600',
              )}>
                {item.actualClosing}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t bg-muted/30 font-semibold">
            <td className="px-4 py-3 text-foreground">Total</td>
            <td className="px-4 py-3 text-right text-foreground">{totalRow('opening')}</td>
            <td className="px-4 py-3 text-right text-foreground">{totalRow('received')}</td>
            <td className="px-4 py-3 text-right text-foreground">{totalRow('sales')}</td>
            <td className="px-4 py-3 text-right text-red-600">{totalRow('waste')}</td>
            <td className="px-4 py-3 text-right text-orange-600">{totalRow('consumption')}</td>
            <td className="px-4 py-3 text-right text-purple-600">{totalRow('freebies')}</td>
            <td className="px-4 py-3 text-right text-blue-600">{totalRow('transfers')}</td>
            <td className="px-4 py-3 text-right text-foreground">{totalRow('expectedClosing')}</td>
            <td className="px-4 py-3 text-right text-foreground">{totalRow('actualClosing')}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function WasteTab({ items }: { items: StockItem[] }) {
  const filtered = items.filter((i) => i.waste > 0 || i.consumption > 0 || i.freebies > 0);

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3 text-right">Waste</th>
            <th className="px-4 py-3 text-right">Consumption</th>
            <th className="px-4 py-3 text-right">Freebies</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted-foreground">
                No waste, consumption, or freebies recorded.
              </td>
            </tr>
          ) : (
            filtered.map((item, i) => (
              <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-4 py-3 font-medium text-foreground">{item.product}</td>
                <td className="px-4 py-3 text-right text-red-600">{item.waste || '-'}</td>
                <td className="px-4 py-3 text-right text-orange-600">{item.consumption || '-'}</td>
                <td className="px-4 py-3 text-right text-purple-600">{item.freebies || '-'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function CashTab({ denominations }: { denominations: CashDenomination[] }) {
  const totalValue = denominations.reduce((s, d) => s + d.value, 0);

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
            <th className="px-4 py-3">Denomination</th>
            <th className="px-4 py-3 text-right">Count</th>
            <th className="px-4 py-3 text-right">Value</th>
          </tr>
        </thead>
        <tbody>
          {denominations.map((d, i) => (
            <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
              <td className="px-4 py-3 font-medium text-foreground">{d.denomination}</td>
              <td className="px-4 py-3 text-right text-foreground">{d.count}</td>
              <td className="px-4 py-3 text-right text-foreground">₹{d.value.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t bg-muted/30 font-semibold">
            <td className="px-4 py-3 text-foreground">Total</td>
            <td className="px-4 py-3 text-right text-foreground">{denominations.reduce((s, d) => s + d.count, 0)}</td>
            <td className="px-4 py-3 text-right text-foreground">₹{totalValue.toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function AnalysisTab({ analysis }: { analysis: RootCauseEntry[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {analysis.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No analysis entries for this reconciliation.</p>
      ) : (
        analysis.map((entry) => (
          <div key={entry.id} className="rounded-lg border bg-card">
            <button
              onClick={() => setExpanded(expanded === entry.id ? null : entry.id)}
              className="flex w-full items-center justify-between px-4 py-3 text-left"
            >
              <div className="flex items-center gap-3">
                <span className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-medium',
                  entry.category === 'Stock Variance' && 'bg-blue-100 text-blue-800',
                  entry.category === 'Cash Variance' && 'bg-yellow-100 text-yellow-800',
                  entry.category === 'Waste' && 'bg-orange-100 text-orange-800',
                )}>
                  {entry.category}
                </span>
                <span className="text-sm font-medium text-foreground">{entry.issue}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn(
                  'text-xs font-medium',
                  entry.status === 'Resolved' ? 'text-green-600' : 'text-yellow-600',
                )}>
                  {entry.status}
                </span>
                <ChevronLeft className={cn('h-4 w-4 text-muted-foreground transition-transform', expanded === entry.id && '-rotate-90')} />
              </div>
            </button>
            {expanded === entry.id && (
              <div className="border-t px-4 py-3 text-sm text-muted-foreground">
                <p><span className="font-medium text-foreground">Description:</span> {entry.description}</p>
                <p className="mt-1"><span className="font-medium text-foreground">Action Taken:</span> {entry.actionTaken}</p>
                <p className="mt-1"><span className="font-medium text-foreground">Owner:</span> {entry.owner}</p>
                <p className="mt-1"><span className="font-medium text-foreground">Impact:</span> ₹{entry.impact}</p>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

function ReconciliationDetail({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<Reconciliation | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDetailTab, setActiveDetailTab] = useState('overview');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      const rec = mockReconciliations[id];
      if (rec) setData(rec);
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [id]);

  const handleAction = (action: string) => {
    showToast('success', `${action} action triggered successfully!`);
  };

  if (loading) return <Skeleton />;
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertTriangle className="mb-3 h-12 w-12 text-muted-foreground" />
        <p className="text-lg font-medium text-foreground">Reconciliation not found</p>
        <p className="mt-1 text-sm text-muted-foreground">The reconciliation with ID &quot;{id}&quot; does not exist.</p>
        <Link href="/reconciliation" className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline">
          Back to Reconciliation
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/reconciliation"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Reconciliation
      </Link>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{data.storeName}</h2>
            <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {data.date}
              </span>
              <StatusBadge status={data.status} />
            </div>
          </div>
          <HealthScoreBadge score={data.healthScore} />
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 pt-4">
          <div className="flex flex-wrap gap-1">
            {[
              { key: 'overview', label: 'Overview', icon: FileText },
              { key: 'stock', label: 'Stock Items', icon: BarChart3 },
              { key: 'waste', label: 'Waste/Consumption/Freebies', icon: AlertTriangle },
              { key: 'cash', label: 'Cash', icon: Banknote },
              { key: 'analysis', label: 'Analysis', icon: CheckCircle },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveDetailTab(tab.key)}
                  className={cn(
                    'relative px-4 py-2.5 text-sm font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    activeDetailTab === tab.key
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </span>
                  {activeDetailTab === tab.key && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="p-6">
          {activeDetailTab === 'overview' && <OverviewTab data={data} />}
          {activeDetailTab === 'stock' && <StockItemsTab items={data.stockItems} />}
          {activeDetailTab === 'waste' && <WasteTab items={data.stockItems} />}
          {activeDetailTab === 'cash' && <CashTab denominations={data.cashDenominations} />}
          {activeDetailTab === 'analysis' && <AnalysisTab analysis={data.analysis} />}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap gap-3">
          {data.status === 'draft' && (
            <>
              <button
                onClick={() => handleAction('Complete Reconciliation')}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
              >
                <CheckCircle className="h-4 w-4" />
                Complete Reconciliation
              </button>
              <button
                onClick={() => handleAction('Delete')}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-medium text-red-700 shadow-sm transition-all hover:bg-red-100"
              >
                Delete
              </button>
            </>
          )}
          {data.status === 'completed' && (
            <>
              <button
                onClick={() => handleAction('Verify')}
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4" />
                Verify
              </button>
              <button
                onClick={() => handleAction('Reopen')}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-muted"
              >
                Reopen
              </button>
            </>
          )}
          {data.status === 'verified' && (
            <button
              onClick={() => handleAction('Reopen')}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-muted"
            >
              Reopen
            </button>
          )}
        </div>
        <Link
          href="/reconciliation/analysis"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-muted"
        >
          <BarChart3 className="h-4 w-4" />
          View Full Analysis
        </Link>
      </div>
    </div>
  );
}

export default function ReconciliationDetailPage({ params }: { params: { id: string } }) {
  return <ReconciliationDetail id={params.id}  />;
}
