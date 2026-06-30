'use client';

import { useState, useEffect, useCallback } from 'react';
import { Loader2, ChevronLeft, Truck, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { updateDispatchStatus } from '@/lib/supabase/production-actions';

interface DispatchItemRow {
  product_name: string;
  batch_number: string;
  quantity: number;
}

interface DispatchData {
  id: string;
  dispatch_number: string;
  store_name: string;
  destination_store_name: string;
  status: 'pending' | 'dispatched' | 'in_transit' | 'delivered' | 'cancelled';
  dispatched_at: string;
  items: DispatchItemRow[];
}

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
  const [data, setData] = useState<DispatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const { showToast } = useToast();

  const fetchData = useCallback(async () => {
    const supabase = createClient();
    const { data: dispatch, error } = await supabase
      .from('dispatches')
      .select('id, dispatch_number, status, dispatched_at, store:stores!dispatches_store_id_fkey(name), dest:stores!dispatches_destination_store_id_fkey(name)')
      .eq('id', id)
      .is('deleted_at', null)
      .maybeSingle();

    if (error || !dispatch) {
      setLoading(false);
      return;
    }

    const { data: items } = await supabase
      .from('dispatch_items')
      .select('quantity, product:products(name), batch:production_batches(batch_number)')
      .eq('dispatch_id', id);

    const storeName = ((dispatch.store as unknown as Record<string, unknown>)?.name as string) ?? '—';
    const destName = ((dispatch.dest as unknown as Record<string, unknown>)?.name as string) ?? '—';

    const mappedItems: DispatchItemRow[] = (items ?? []).map((item: Record<string, unknown>) => {
      const product = item.product as Record<string, unknown> | null;
      const batch = item.batch as Record<string, unknown> | null;
      return {
        product_name: (product?.name as string) ?? '—',
        batch_number: (batch?.batch_number as string) ?? '—',
        quantity: (item.quantity as number) ?? 0,
      };
    });

    setData({
      id: dispatch.id as string,
      dispatch_number: dispatch.dispatch_number as string,
      store_name: storeName,
      destination_store_name: destName,
      status: dispatch.status as DispatchData['status'],
      dispatched_at: dispatch.dispatched_at as string ?? '',
      items: mappedItems,
    });
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleMarkDispatched = async () => {
    setMarking(true);
    try {
      const nextStatus = data?.status === 'pending' ? 'dispatched' : 'in_transit';
      await updateDispatchStatus(id, nextStatus);
      showToast('success', 'Dispatch status updated!');
      fetchData();
    } catch {
      showToast('error', 'Failed to update dispatch status');
    }
    setMarking(false);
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
              <h2 className="text-lg font-semibold text-foreground">{data.dispatch_number}</h2>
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
            <p className="mt-1 text-sm font-medium text-foreground">{data.store_name}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">To Store</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.destination_store_name}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Dispatch Date</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.dispatched_at ? new Date(data.dispatched_at).toLocaleDateString() : '—'}</p>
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
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{item.product_name}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{item.batch_number}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-foreground">{item.quantity}</td>
              </tr>
            ))}
            {data.items.length === 0 && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-muted-foreground">No items in this dispatch.</td>
              </tr>
            )}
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
