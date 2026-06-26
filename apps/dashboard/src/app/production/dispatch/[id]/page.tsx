'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ChevronLeft, Truck, CheckCircle, XCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';

interface DispatchItem {
  product: string;
  batch: string;
  quantity: number;
}

interface DispatchData {
  id: string;
  dispatchNumber: string;
  storeName: string;
  destinationStoreName: string;
  status: 'pending' | 'dispatched' | 'in_transit' | 'delivered' | 'cancelled';
  dispatchedAt: string;
  items: DispatchItem[];
}

const mockDispatches: Record<string, DispatchData> = {
  '1': {
    id: '1', dispatchNumber: 'DSP-001', storeName: 'Downtown Bakery', destinationStoreName: 'Westside Warehouse',
    status: 'pending', dispatchedAt: '2026-06-21',
    items: [
      { product: 'Sourdough Loaf', batch: 'B-2026-001', quantity: 10 },
      { product: 'Baguette', batch: 'B-2026-001', quantity: 20 },
      { product: 'Croissant', batch: 'B-2026-002', quantity: 15 },
    ],
  },
  '2': {
    id: '2', dispatchNumber: 'DSP-002', storeName: 'Westside Warehouse', destinationStoreName: 'Central Cafe',
    status: 'dispatched', dispatchedAt: '2026-06-20',
    items: [
      { product: 'Croissant', batch: 'B-2026-002', quantity: 30 },
      { product: 'Cake', batch: 'B-2026-003', quantity: 5 },
      { product: 'Sourdough Loaf', batch: 'B-2026-001', quantity: 8 },
      { product: 'Baguette', batch: 'B-2026-004', quantity: 12 },
      { product: 'Croissant', batch: 'B-2026-005', quantity: 10 },
    ],
  },
  '3': {
    id: '3', dispatchNumber: 'DSP-003', storeName: 'Downtown Bakery', destinationStoreName: 'Mall Outlet',
    status: 'in_transit', dispatchedAt: '2026-06-19',
    items: [
      { product: 'Cake', batch: 'B-2026-003', quantity: 3 },
      { product: 'Sourdough Loaf', batch: 'B-2026-004', quantity: 6 },
    ],
  },
};

const statusBadge: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  dispatched: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  in_transit: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400',
};

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-48 rounded bg-muted" />
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-10 rounded-lg bg-muted" />)}
      </div>
      <div className="h-40 rounded-lg bg-muted" />
    </div>
  );
}

function DispatchDetail({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<DispatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(mockDispatches[id] || null);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [id]);

  const handleMarkDispatched = () => {
    setMarking(true);
    setTimeout(() => {
      setMarking(false);
      showToast('success', 'Dispatch marked as dispatched!');
    }, 1000);
  };

  if (loading) return <Skeleton />;
  if (!data) return null;

  const canMark = data.status !== 'delivered' && data.status !== 'cancelled';
  const showReceipt = data.status === 'dispatched' || data.status === 'in_transit';

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">{data.dispatchNumber}</h2>
              <p className="text-sm text-muted-foreground">Dispatch details and items</p>
            </div>
            <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-medium', statusBadge[data.status])}>
              {data.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
            </span>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">From Store</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.storeName}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">To Store</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.destinationStoreName}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Dispatch Date</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.dispatchedAt}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Items Count</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.items.length}</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Quantity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.items.map((item, i) => (
              <tr key={i} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{item.product}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{item.batch}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-foreground">{item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showReceipt && (
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="border-b border-border px-6 py-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Truck className="h-4 w-4" />
              Receipt Information
            </h3>
          </div>
          <div className="grid gap-6 p-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Received By</p>
              <p className="mt-1 text-sm text-foreground">—</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Received At</p>
              <p className="mt-1 text-sm text-foreground">—</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Receipt Status</p>
              <p className="mt-1 text-sm text-muted-foreground">Awaiting receipt confirmation</p>
            </div>
          </div>
        </div>
      )}

      {canMark && (
        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href="/production/dispatch" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
            Back to Dispatch
          </Link>
          <button
            onClick={handleMarkDispatched}
            disabled={marking}
            className={cn('inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50')}
          >
            {marking ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
            {marking ? 'Updating...' : 'Mark as Dispatched'}
          </button>
        </div>
      )}

      {!canMark && (
        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href="/production/dispatch" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
            Back to Dispatch
          </Link>
        </div>
      )}
    </div>
  );
}

export default function DispatchDetailPage({ params }: { params: { id: string } }) {
  return <DispatchDetail id={params.id}  />;
}
