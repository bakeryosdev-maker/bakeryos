'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Package,
  Search,
  ArrowRightLeft,
  PlusCircle,
  AlertTriangle,
  ClipboardList,
  Calendar,
  ChevronDown,
  ChevronRight,
  Eye,
  Trash2,
  Brain,
  Loader2,
  X,
  Lightbulb,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import type { AgentAnalysis } from '@/lib/ai/types';
import { deleteInventoryItem, deleteInventoryMovement, deleteInventoryTransfer, deleteInventoryCount } from '@/lib/supabase/actions';

interface InventoryItem {
  id: string;
  product: string;
  sku: string;
  batch: string;
  category: string;
  store: string;
  quantity: number;
  unit: string;
  location: string;
  unitCost: number;
  totalCost: number;
  expiryDate: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expired';
}

interface Movement {
  id: string;
  date: string;
  product: string;
  type: string;
  quantity: number;
  before: number;
  after: number;
  reference: string;
  reason: string;
}

interface Transfer {
  id: string;
  transferNo: string;
  fromStore: string;
  toStore: string;
  items: { product: string; batch: string; quantity: number; unit: string }[];
  totalQty: number;
  status: string;
  date: string;
}

interface StockCount {
  id: string;
  date: string;
  store: string;
  status: string;
  countedBy: string;
  verifiedBy: string;
  varianceItems: number;
}

interface InventoryContentProps {
  inventoryItems: InventoryItem[];
  movements: Movement[];
  transfers: Transfer[];
  counts: StockCount[];
  stores: string[];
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

const statusColors: Record<string, string> = {
  'In Stock': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'Low Stock': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  'Out of Stock': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  Expired: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

const typeColors: Record<string, string> = {
  Received: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Sold: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Transferred: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  Adjusted: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Wasted: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  Expired: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

const transferStatusColors: Record<string, string> = {
  Completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'In Transit': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Draft: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

const countStatusColors: Record<string, string> = {
  Completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'In Progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'Pending Review': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const statuses = ['All', 'In Stock', 'Low Stock', 'Out of Stock', 'Expired'];
const movementTypes = ['All', 'Received', 'Sold', 'Transferred', 'Adjusted', 'Wasted', 'Expired'];

function expiryColor(dateStr: string): string {
  const today = new Date();
  const expiry = new Date(dateStr);
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'text-red-600 dark:text-red-400 font-semibold';
  if (diffDays <= 7) return 'text-red-600 dark:text-red-400';
  if (diffDays <= 30) return 'text-amber-600 dark:text-amber-400';
  return 'text-green-600 dark:text-green-400';
}

function daysUntilExpiry(dateStr: string): number {
  const today = new Date();
  const expiry = new Date(dateStr);
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function StatCard({ icon: Icon, label, value, color }: { icon: typeof Package; label: string; value: string; color?: string }) {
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

function Pagination({ current, total, onPage }: { current: number; total: number; onPage: (p: number) => void }) {
  if (total <= 1) return null;
  return (
    <div className="flex items-center justify-between text-sm text-muted-foreground">
      <p>Page {current} of {total}</p>
      <div className="flex items-center gap-2">
        <button
          disabled={current <= 1}
          onClick={() => onPage(current - 1)}
          className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>
        {Array.from({ length: total }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-sm transition-colors',
              p === current
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-input bg-background text-foreground hover:bg-muted',
            )}
          >
            {p}
          </button>
        ))}
        <button
          disabled={current >= total}
          onClick={() => onPage(current + 1)}
          className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function StockTab({ items, stores }: { items: InventoryItem[]; stores: string[] }) {
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const pageSize = 8;
  const { showToast } = useToast();

  const filtered = items.filter((item) => {
    const q = search.toLowerCase();
    if (q && !item.product.toLowerCase().includes(q) && !item.sku.toLowerCase().includes(q) && !item.batch.toLowerCase().includes(q)) return false;
    if (storeFilter !== 'All' && item.store !== storeFilter) return false;
    if (statusFilter !== 'All' && item.status !== statusFilter) return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleDelete = async (id: string, productName: string) => {
    if (!confirm(`Delete inventory item "${productName}"?`)) return;
    setDeletingId(id);
    try {
      await deleteInventoryItem(id);
      showToast('success', `${productName} has been deleted.`);
      window.location.reload();
    } catch {
      showToast('error', 'Failed to delete item.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by product name, SKU, or batch..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select value={storeFilter} onChange={(e) => { setStoreFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
          <option value="All">All Stores</option>
          {stores.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Quantity</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Location</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Unit Cost</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Expiry</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paged.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-foreground">{item.product}</p>
                    <p className="text-xs text-muted-foreground">{item.sku}</p>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">{item.batch}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{item.quantity} {item.unit}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{item.location}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">₹{item.unitCost.toLocaleString('en-IN')}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn('tabular-nums', expiryColor(item.expiryDate))}>
                    {item.expiryDate}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', statusColors[item.status])}>
                    {item.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link href="/inventory/receive" className="rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10">Receive</Link>
                    <Link href="/inventory/transfer/new" className="rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10">Transfer</Link>
                    <Link href="/inventory/adjust" className="rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10">Adjust</Link>
                    <Link href="/inventory/waste" className="rounded-lg px-2 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10">Waste</Link>
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item.id, item.product)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                    >
                      {deletingId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-muted-foreground">No inventory items found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination current={page} total={totalPages} onPage={setPage} />
    </div>
  );
}

function MovementsTab({ movements }: { movements: Movement[] }) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const pageSize = 5;
  const { showToast } = useToast();

  const filtered = movements.filter((m) => {
    if (typeFilter !== 'All' && m.type !== typeFilter) return false;
    if (dateFrom && m.date < dateFrom) return false;
    if (dateTo && m.date > dateTo) return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this movement?')) return;
    setDeletingId(id);
    try {
      await deleteInventoryMovement(id);
      showToast('success', 'Movement deleted.');
      window.location.reload();
    } catch {
      showToast('error', 'Failed to delete movement.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">From</label>
          <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">To</label>
          <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
          {movementTypes.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Quantity</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Before</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">After</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Reference</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paged.map((m) => (
              <tr key={m.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{m.date}</td>
                <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">{m.product}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', typeColors[m.type])}>
                    {m.type}
                  </span>
                </td>
                <td className={cn('whitespace-nowrap px-4 py-3 text-right tabular-nums font-medium', m.quantity > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
                  {m.quantity > 0 ? '+' : ''}{m.quantity}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{m.before}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{m.after}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">{m.reference}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground max-w-[200px] truncate">{m.reason}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled={deletingId === m.id}
                    onClick={() => handleDelete(m.id)}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                  >
                    {deletingId === m.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="py-12 text-center text-muted-foreground">No movements found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination current={page} total={totalPages} onPage={setPage} />
    </div>
  );
}

function TransfersTab({ transfers }: { transfers: Transfer[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const pageSize = 5;
  const { showToast } = useToast();

  const totalPages = Math.ceil(transfers.length / pageSize);
  const paged = transfers.slice((page - 1) * pageSize, page * pageSize);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transfer?')) return;
    setDeletingId(id);
    try {
      await deleteInventoryTransfer(id);
      showToast('success', 'Transfer deleted.');
      window.location.reload();
    } catch {
      showToast('error', 'Failed to delete transfer.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{transfers.length} transfers</p>
        <Link href="/inventory/transfer/new" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">
          <ArrowRightLeft className="h-4 w-4" />
          New Transfer
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="w-10 px-2 py-3"></th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Transfer #</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">From</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">To</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Items</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Quantity</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paged.map((t) => (
              <tr key={t.id} className="transition-colors hover:bg-muted/30">
                <td className="px-2 py-3 text-center">
                  <button onClick={() => setExpanded(expanded === t.id ? null : t.id)} className="rounded p-1 text-muted-foreground transition-colors hover:text-foreground">
                    {expanded === t.id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </button>
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-foreground">{t.transferNo}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{t.fromStore}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{t.toStore}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-foreground">{t.items.length}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{t.totalQty}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', transferStatusColors[t.status])}>
                    {t.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{t.date}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled={deletingId === t.id}
                    onClick={() => handleDelete(t.id)}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                  >
                    {deletingId === t.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  </button>
                </td>
              </tr>
            ))}
            {expanded && (
              <tr>
                <td colSpan={9} className="border-t border-border bg-muted/30 px-6 py-4">
                  {(() => {
                    const t = transfers.find((x) => x.id === expanded);
                    if (!t) return null;
                    return (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Transfer Items</p>
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-xs text-muted-foreground">
                              <th className="px-2 py-1 font-medium">Product</th>
                              <th className="px-2 py-1 font-medium">Batch</th>
                              <th className="px-2 py-1 text-right font-medium">Quantity</th>
                            </tr>
                          </thead>
                          <tbody>
                            {t.items.map((item, i) => (
                              <tr key={i}>
                                <td className="px-2 py-1 text-foreground">{item.product}</td>
                                <td className="px-2 py-1 font-mono text-xs text-muted-foreground">{item.batch}</td>
                                <td className="px-2 py-1 text-right tabular-nums text-foreground">{item.quantity} {item.unit}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </td>
              </tr>
            )}
            {transfers.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-muted-foreground">No transfers yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination current={page} total={totalPages} onPage={setPage} />
    </div>
  );
}

function CountsTab({ counts: initialCounts }: { counts: StockCount[] }) {
  const [counts, setCounts] = useState(initialCounts);
  const [selectedCount, setSelectedCount] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();

  function handleNewCount() {
    const newCount: StockCount = {
      id: `c${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      store: 'Downtown Bakery',
      status: 'In Progress',
      countedBy: 'You',
      verifiedBy: '\u2014',
      varianceItems: 0,
    };
    setCounts([newCount, ...counts]);
    setSelectedCount(newCount.id);
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this stock count?')) return;
    setDeletingId(id);
    try {
      await deleteInventoryCount(id);
      showToast('success', 'Stock count deleted.');
      window.location.reload();
    } catch {
      showToast('error', 'Failed to delete stock count.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{counts.length} stock counts</p>
        <button
          type="button"
          onClick={handleNewCount}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <ClipboardList className="h-4 w-4" />
          New Count
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Counted By</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Verified By</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Variance Items</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {counts.map((c) => (
              <tr key={c.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{c.date}</td>
                <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">{c.store}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', countStatusColors[c.status])}>
                    {c.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{c.countedBy}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{c.verifiedBy}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{c.varianceItems}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCount(selectedCount === c.id ? null : c.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {selectedCount === c.id ? 'Hide' : 'View'}
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === c.id}
                      onClick={() => handleDelete(c.id)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                    >
                      {deletingId === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {selectedCount && (() => {
              const c = counts.find(x => x.id === selectedCount);
              if (!c) return null;
              return (
                <tr>
                  <td colSpan={7} className="border-t border-border bg-muted/30 px-6 py-4">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Count Details</p>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div><span className="text-muted-foreground">Store:</span> <span className="font-medium">{c.store}</span></div>
                        <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{c.date}</span></div>
                        <div><span className="text-muted-foreground">Counted By:</span> <span className="font-medium">{c.countedBy}</span></div>
                        <div><span className="text-muted-foreground">Verified By:</span> <span className="font-medium">{c.verifiedBy}</span></div>
                        <div><span className="text-muted-foreground">Status:</span> <span className="font-medium">{c.status}</span></div>
                        <div><span className="text-muted-foreground">Variance Items:</span> <span className="font-medium">{c.varianceItems}</span></div>
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })()}
            {counts.length === 0 && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-muted-foreground">No stock counts yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InventoryContent({
  inventoryItems,
  movements,
  transfers,
  counts,
  stores,
}: InventoryContentProps) {
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AgentAnalysis | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const { showToast } = useToast();

  const lowStockCount = inventoryItems.filter((i) => i.status === 'Low Stock').length;
  const expiringSoon = inventoryItems.filter((i) => {
    const days = daysUntilExpiry(i.expiryDate);
    return days >= 0 && days <= 30;
  }).length;
  const totalValue = inventoryItems.reduce((sum, i) => sum + i.totalCost, 0);

  const runAiAnalysis = async () => {
    setAiOpen(true);
    setAiLoading(true);
    setAiError(null);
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
      setAiAnalysis(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to run analysis');
      showToast('error', 'AI analysis failed');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Package} label="Total Products" value={String(inventoryItems.length)} />
          <StatCard icon={Package} label="Total Stock Value" value={`₹${totalValue.toLocaleString('en-IN')}`} color="text-green-600 dark:text-green-400" />
          <StatCard icon={AlertTriangle} label="Low Stock Items" value={String(lowStockCount)} color="text-amber-600 dark:text-amber-400" />
          <StatCard icon={Calendar} label="Expiring Soon (30d)" value={String(expiringSoon)} color="text-red-600 dark:text-red-400" />
        </div>
        <Link
          href="/inventory/new"
          className="ml-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <PlusCircle className="h-4 w-4" />
          Add Inventory
        </Link>
      </div>

      <Tabs defaultValue="stock">
        <div className="flex items-center justify-between">
          <TabList>
            <Tab value="stock"><span className="flex items-center gap-2"><Package className="h-4 w-4" />Stock</span></Tab>
            <Tab value="movements"><span className="flex items-center gap-2"><ArrowRightLeft className="h-4 w-4" />Movements</span></Tab>
            <Tab value="transfers"><span className="flex items-center gap-2"><ArrowRightLeft className="h-4 w-4" />Transfers</span></Tab>
            <Tab value="counts"><span className="flex items-center gap-2"><ClipboardList className="h-4 w-4" />Counts</span></Tab>
          </TabList>
          <button
            type="button"
            onClick={runAiAnalysis}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            aria-label="Open AI inventory analysis"
          >
            <Brain className="h-4 w-4" />
            {aiAnalysis ? 'Re-analyze' : 'AI Analysis'}
          </button>
        </div>

        <TabPanel value="stock"><StockTab items={inventoryItems} stores={stores} /></TabPanel>
        <TabPanel value="movements"><MovementsTab movements={movements} /></TabPanel>
        <TabPanel value="transfers"><TransfersTab transfers={transfers} /></TabPanel>
        <TabPanel value="counts"><CountsTab counts={counts} /></TabPanel>
      </Tabs>

      {aiOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setAiOpen(false)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl border-l bg-background shadow-2xl animate-in slide-in-from-right">
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b px-6 py-4">
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">AI Inventory Analysis</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={runAiAnalysis}
                    disabled={aiLoading}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
                  >
                    {aiLoading ? 'Analyzing...' : 'Refresh'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiOpen(false)}
                    className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition-colors"
                    aria-label="Close AI analysis panel"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {aiLoading ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Analyzing inventory data...</p>
                  </div>
                ) : aiError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/30">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                      <p className="text-sm text-red-700 dark:text-red-300">{aiError}</p>
                    </div>
                  </div>
                ) : aiAnalysis ? (
                  <div className="space-y-6">
                    {aiAnalysis.summary && !aiAnalysis.summary.startsWith('Analysis unavailable:') && (
                      <div className="rounded-xl border bg-card p-4">
                        <div className="flex gap-3">
                          <Brain className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                          <p className="text-sm text-muted-foreground leading-relaxed">{aiAnalysis.summary}</p>
                        </div>
                      </div>
                    )}

                    {aiAnalysis.anomalies.length > 0 && (
                      <section>
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                          Anomalies ({aiAnalysis.anomalies.length})
                        </h3>
                        <div className="space-y-2">
                          {aiAnalysis.anomalies.map((a, i) => (
                            <div key={i} className={cn('rounded-lg border p-3 text-sm', severityColors[a.severity])}>
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-foreground">{a.product}</span>
                                <span className="tabular-nums font-semibold text-foreground">₹{a.impact.toLocaleString('en-IN')}</span>
                              </div>
                              <p className="mt-1 text-xs text-foreground/70">{a.description}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {aiAnalysis.corrections.length > 0 && (
                      <section>
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                          <Lightbulb className="h-4 w-4 text-green-500" />
                          Suggestions ({aiAnalysis.corrections.length})
                        </h3>
                        <div className="space-y-2">
                          {aiAnalysis.corrections.map((c, i) => (
                            <div key={i} className="rounded-lg border border-border bg-card p-3">
                              <div className="flex items-center gap-2">
                                <span className={cn('inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase', priorityColors[c.priority])}>
                                  {c.priority}
                                </span>
                                <span className="text-sm font-medium text-foreground">{c.product}</span>
                              </div>
                              <p className="mt-1 text-xs text-foreground/80">{c.action}</p>
                              <p className="mt-0.5 text-xs text-muted-foreground">{c.reason}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
