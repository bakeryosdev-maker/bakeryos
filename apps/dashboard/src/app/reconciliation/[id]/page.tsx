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
import { createClient } from '@/lib/supabase/client';
import { markReconciliationStatus } from '@/lib/supabase/actions';

interface StockItem {
  product: string;
  expected_quantity: number;
  actual_quantity: number;
  variance_quantity: number;
  unit_cost: number;
  variance_value: number;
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
  total_stock_value: number;
  total_cash_expected: number;
  total_cash_actual: number;
  notes: string;
  stockItems: StockItem[];
  cashDenominations: CashDenomination[];
  analysis: RootCauseEntry[];
}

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

function StockItemsTab({ items }: { items: StockItem[] }) {
  const totalRow = (key: keyof StockItem) =>
    items.reduce((sum, item) => sum + (item[key] as number), 0);

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3 text-right">Expected</th>
            <th className="px-4 py-3 text-right">Actual</th>
            <th className="px-4 py-3 text-right">Variance</th>
            <th className="px-4 py-3 text-right">Unit Cost</th>
            <th className="px-4 py-3 text-right">Variance Value</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
              <td className="px-4 py-3 font-medium text-foreground">{item.product}</td>
              <td className="px-4 py-3 text-right text-foreground">{item.expected_quantity}</td>
              <td className="px-4 py-3 text-right text-foreground">{item.actual_quantity}</td>
              <td className={cn('px-4 py-3 text-right font-medium', item.variance_quantity === 0 ? 'text-green-600' : 'text-red-600')}>
                {item.variance_quantity >= 0 ? '+' : ''}{item.variance_quantity}
              </td>
              <td className="px-4 py-3 text-right text-foreground">₹{item.unit_cost.toLocaleString()}</td>
              <td className={cn('px-4 py-3 text-right font-medium', item.variance_value === 0 ? 'text-green-600' : 'text-red-600')}>
                ₹{item.variance_value.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t bg-muted/30 font-semibold">
            <td className="px-4 py-3 text-foreground">Total</td>
            <td className="px-4 py-3 text-right text-foreground">{totalRow('expected_quantity')}</td>
            <td className="px-4 py-3 text-right text-foreground">{totalRow('actual_quantity')}</td>
            <td className="px-4 py-3 text-right text-foreground">{totalRow('variance_quantity')}</td>
            <td className="px-4 py-3 text-right text-foreground">-</td>
            <td className="px-4 py-3 text-right text-foreground">₹{totalRow('variance_value').toLocaleString()}</td>
          </tr>
        </tfoot>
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
    async function load() {
      try {
        const supabase = createClient();
        const { data: rec } = await supabase
          .from('daily_reconciliation')
          .select('*')
          .eq('id', id)
          .single();
        if (!rec) { setLoading(false); return; }

        const { data: store } = await supabase
          .from('stores')
          .select('name')
          .eq('id', rec.store_id)
          .maybeSingle();

        const { data: stockItems } = await supabase
          .from('reconciliation_stock_items')
          .select('*')
          .eq('reconciliation_id', id);

        const { data: cashData } = await supabase
          .from('reconciliation_cash')
          .select('*')
          .eq('reconciliation_id', id)
          .maybeSingle();

        const { data: analysisData } = await supabase
          .from('root_cause_analyses')
          .select('*')
          .eq('reconciliation_id', id);

        setData({
          id: rec.id,
          storeName: store?.name || 'Unknown Store',
          date: rec.reconciliation_date,
          status: rec.status || 'draft',
          healthScore: rec.health_score || 0,
          total_stock_value: rec.total_stock_value || 0,
          total_cash_expected: rec.total_cash_expected || 0,
          total_cash_actual: rec.total_cash_actual || 0,
          notes: rec.notes || '',
          stockItems: (stockItems || []).map((s) => ({
            product: s.product_id || 'Unknown',
            expected_quantity: s.expected_quantity || 0,
            actual_quantity: s.actual_quantity || 0,
            variance_quantity: s.variance_quantity || 0,
            unit_cost: s.unit_cost || 0,
            variance_value: s.variance_value || 0,
          })),
          cashDenominations: cashData?.denominations
            ? (cashData.denominations as CashDenomination[])
            : [],
          analysis: (analysisData || []).map((a) => ({
            id: a.id,
            category: a.category || '',
            issue: a.issue_description || '',
            description: a.root_cause || '',
            impact: a.impact_amount || 0,
            actionTaken: a.action_taken || '',
            owner: a.action_owner || '',
            status: a.status || 'Open',
          })),
        });
      } catch {
        showToast('error', 'Failed to load reconciliation');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, showToast]);

  const handleAction = async (action: string) => {
    try {
      if (action === 'Complete Reconciliation') {
        await markReconciliationStatus(id, 'completed');
        setData((prev) => prev ? { ...prev, status: 'completed' } : prev);
      } else if (action === 'Verify') {
        await markReconciliationStatus(id, 'verified');
        setData((prev) => prev ? { ...prev, status: 'verified' } : prev);
      } else if (action === 'Reopen') {
        await markReconciliationStatus(id, 'draft');
        setData((prev) => prev ? { ...prev, status: 'draft' } : prev);
      }
      showToast('success', `${action} action completed successfully!`);
    } catch {
      showToast('error', `Failed to ${action.toLowerCase()}`);
    }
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

  const varianceColor = (v: number) =>
    v === 0 ? 'text-green-600' : v < 0 ? 'text-red-600' : 'text-yellow-600';

  const stockVariance = data.stockItems.reduce((s, i) => s + i.variance_value, 0);
  const cashVariance = data.total_cash_actual - data.total_cash_expected;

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
          {activeDetailTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h3 className="mb-4 text-sm font-semibold text-foreground">Stock Summary</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border bg-card p-3">
                    <p className="text-xs text-muted-foreground">Total Stock Value</p>
                    <p className="text-lg font-semibold text-foreground">₹{data.total_stock_value.toLocaleString()}</p>
                  </div>
                  <div className={cn('rounded-lg border bg-card p-3', varianceColor(stockVariance))}>
                    <p className="text-xs text-muted-foreground">Stock Variance</p>
                    <p className="text-lg font-semibold">{stockVariance >= 0 ? '+' : ''}₹{stockVariance.toLocaleString()}</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="mb-4 text-sm font-semibold text-foreground">Cash Summary</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border bg-card p-3">
                    <p className="text-xs text-muted-foreground">Expected Cash</p>
                    <p className="text-lg font-semibold text-foreground">₹{data.total_cash_expected.toLocaleString()}</p>
                  </div>
                  <div className="rounded-lg border bg-card p-3">
                    <p className="text-xs text-muted-foreground">Actual Cash</p>
                    <p className="text-lg font-semibold text-foreground">₹{data.total_cash_actual.toLocaleString()}</p>
                  </div>
                  <div className={cn('rounded-lg border bg-card p-3', varianceColor(cashVariance))}>
                    <p className="text-xs text-muted-foreground">Cash Variance</p>
                    <p className="text-lg font-semibold">{cashVariance >= 0 ? '+' : ''}₹{cashVariance.toLocaleString()}</p>
                  </div>
                </div>
              </div>
              {data.notes && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-foreground">Notes</h3>
                  <p className="text-sm text-muted-foreground">{data.notes}</p>
                </div>
              )}
            </div>
          )}
          {activeDetailTab === 'stock' && <StockItemsTab items={data.stockItems} />}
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
  return <ReconciliationDetail id={params.id} />;
}
