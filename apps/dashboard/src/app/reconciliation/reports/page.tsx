'use client';

import { useState, useEffect } from 'react';
import { Download, Printer, BarChart3, TrendingUp, ClipboardCheck, IndianRupee, CalendarDays } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';

interface ReportEntry {
  id: string;
  store: string;
  date: string;
  status: 'draft' | 'completed' | 'verified';
  stockVariance: number;
  cashVariance: number;
  healthScore: number;
}

const mockReports: ReportEntry[] = [
  { id: '1', store: 'Downtown Bakery', date: '2026-06-21', status: 'completed', stockVariance: -80, cashVariance: -80, healthScore: 87 },
  { id: '2', store: 'Mall Kiosk', date: '2026-06-21', status: 'draft', stockVariance: 0, cashVariance: 0, healthScore: 62 },
  { id: '3', store: 'Downtown Bakery', date: '2026-06-20', status: 'verified', stockVariance: -10, cashVariance: 0, healthScore: 94 },
  { id: '4', store: 'Mall Kiosk', date: '2026-06-20', status: 'completed', stockVariance: -120, cashVariance: -50, healthScore: 71 },
  { id: '5', store: 'Broadway Cafe', date: '2026-06-21', status: 'completed', stockVariance: -30, cashVariance: -10, healthScore: 91 },
  { id: '6', store: 'Broadway Cafe', date: '2026-06-20', status: 'verified', stockVariance: -5, cashVariance: 0, healthScore: 96 },
  { id: '7', store: 'Downtown Bakery', date: '2026-06-19', status: 'verified', stockVariance: -45, cashVariance: -20, healthScore: 88 },
  { id: '8', store: 'Mall Kiosk', date: '2026-06-19', status: 'completed', stockVariance: -200, cashVariance: -100, healthScore: 55 },
  { id: '9', store: 'Broadway Cafe', date: '2026-06-19', status: 'completed', stockVariance: -60, cashVariance: -30, healthScore: 82 },
  { id: '10', store: 'Downtown Bakery', date: '2026-06-18', status: 'verified', stockVariance: 0, cashVariance: 0, healthScore: 98 },
  { id: '11', store: 'Mall Kiosk', date: '2026-06-18', status: 'completed', stockVariance: -90, cashVariance: -40, healthScore: 68 },
  { id: '12', store: 'Broadway Cafe', date: '2026-06-18', status: 'draft', stockVariance: 0, cashVariance: 0, healthScore: 45 },
  { id: '13', store: 'Downtown Bakery', date: '2026-06-17', status: 'verified', stockVariance: -15, cashVariance: -5, healthScore: 92 },
  { id: '14', store: 'Mall Kiosk', date: '2026-06-17', status: 'completed', stockVariance: -350, cashVariance: -150, healthScore: 48 },
  { id: '15', store: 'Broadway Cafe', date: '2026-06-17', status: 'verified', stockVariance: -25, cashVariance: 0, healthScore: 93 },
];

const stores = ['All Stores', 'Downtown Bakery', 'Mall Kiosk', 'Broadway Cafe'];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    verified: 'bg-green-100 text-green-800',
  };
  return (
    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', styles[status] || '')}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 w-36 rounded-lg bg-muted" />
        ))}
      </div>
      <div className="h-80 rounded-xl bg-muted" />
    </div>
  );
}

function ReportsContent() {
  const [loading, setLoading] = useState(true);
  const [reports] = useState<ReportEntry[]>(mockReports);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedStore, setSelectedStore] = useState('All Stores');
  const [statusFilter, setStatusFilter] = useState('All');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  const filtered = reports.filter((r) => {
    if (fromDate && r.date < fromDate) return false;
    if (toDate && r.date > toDate) return false;
    if (selectedStore !== 'All Stores' && r.store !== selectedStore) return false;
    if (statusFilter !== 'All' && r.status !== statusFilter) return false;
    return true;
  });

  const totalReconciliations = filtered.length;
  const avgHealthScore = filtered.length
    ? (filtered.reduce((s, r) => s + r.healthScore, 0) / filtered.length)
    : 0;
  const totalStockVariance = filtered.reduce((s, r) => s + Math.abs(r.stockVariance), 0);
  const totalCashVariance = filtered.reduce((s, r) => s + Math.abs(r.cashVariance), 0);

  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const chartData = last7Days.map((date) => {
    const dayReports = filtered.filter((r) => r.date === date);
    const avg = dayReports.length
      ? dayReports.reduce((s, r) => s + r.healthScore, 0) / dayReports.length
      : 0;
    return { date, score: Math.round(avg * 10) / 10 };
  });

  const maxScore = Math.max(...chartData.map((d) => d.score), 10);

  const handleExport = () => {
    showToast('success', 'CSV exported successfully!');
  };

  const handlePrint = () => {
    showToast('info', 'Print dialog opened.');
    window.print();
  };

  const varianceClass = (v: number) =>
    v === 0 ? 'text-green-600' : 'text-red-600';

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ClipboardCheck className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Total Reconciliations</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{totalReconciliations}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Avg Health Score</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{avgHealthScore.toFixed(1)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <BarChart3 className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Total Stock Variance</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">₹{totalStockVariance.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <IndianRupee className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Total Cash Variance</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">₹{totalCashVariance.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <span className="text-muted-foreground">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={selectedStore}
          onChange={(e) => setSelectedStore(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {stores.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {['All', 'draft', 'completed', 'verified'].map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <div className="ml-auto flex gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
        </div>
      </div>

      {chartData.some((d) => d.score > 0) && (
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Health Score Trend (Last 7 Days)</h3>
          <div className="flex items-end gap-2" style={{ height: 160 }}>
            {chartData.map((d, i) => {
              const height = d.score > 0 ? (d.score / maxScore) * 140 : 0;
              return (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-xs font-medium text-muted-foreground">{d.score || '-'}</span>
                  <div
                    className="w-full rounded-t-md bg-primary/60 transition-all hover:bg-primary/80"
                    style={{ height: Math.max(height, 4) }}
                  />
                  <span className="text-xs text-muted-foreground">
                    {d.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
              <th className="px-4 py-3">Store</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Stock Variance</th>
              <th className="px-4 py-3 text-right">Cash Variance</th>
              <th className="px-4 py-3 text-right">Health Score</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  No reports match the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium text-foreground">{r.store}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.date}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className={cn('px-4 py-3 text-right font-medium', varianceClass(r.stockVariance))}>
                    {r.stockVariance >= 0 ? '+' : ''}₹{r.stockVariance.toLocaleString()}
                  </td>
                  <td className={cn('px-4 py-3 text-right font-medium', varianceClass(r.cashVariance))}>
                    {r.cashVariance >= 0 ? '+' : ''}₹{r.cashVariance.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-foreground">{r.healthScore}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ReconciliationReportsPage() {
  return <ReportsContent />;
}
