'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface DispatchItem {
  product: string;
  batch: string;
  quantity: number;
}

interface DispatchOption {
  id: string;
  dispatchNumber: string;
  storeName: string;
  destinationStoreName: string;
  status: 'dispatched' | 'in_transit';
  items: DispatchItem[];
}

const availableDispatches: DispatchOption[] = [
  { id: '2', dispatchNumber: 'DSP-002', storeName: 'Westside Warehouse', destinationStoreName: 'Central Cafe', status: 'dispatched', items: [{ product: 'Croissant', batch: 'B-2026-002', quantity: 30 }, { product: 'Cake', batch: 'B-2026-003', quantity: 5 }, { product: 'Sourdough Loaf', batch: 'B-2026-001', quantity: 8 }, { product: 'Baguette', batch: 'B-2026-004', quantity: 12 }, { product: 'Croissant', batch: 'B-2026-005', quantity: 10 }] },
  { id: '3', dispatchNumber: 'DSP-003', storeName: 'Downtown Bakery', destinationStoreName: 'Mall Outlet', status: 'in_transit', items: [{ product: 'Cake', batch: 'B-2026-003', quantity: 3 }, { product: 'Sourdough Loaf', batch: 'B-2026-004', quantity: 6 }] },
  { id: '7', dispatchNumber: 'DSP-007', storeName: 'Central Cafe', destinationStoreName: 'Westside Warehouse', status: 'dispatched', items: [{ product: 'Baguette', batch: 'B-2026-002', quantity: 15 }, { product: 'Croissant', batch: 'B-2026-005', quantity: 10 }, { product: 'Sourdough Loaf', batch: 'B-2026-004', quantity: 5 }] },
];

const receiptStatuses = [
  { value: 'received', label: 'Received (All items accounted for)' },
  { value: 'partially_received', label: 'Partially Received (Some items missing)' },
  { value: 'damaged', label: 'Damaged (Items arrived damaged)' },
];

function ReceiptForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedDispatch, setSelectedDispatch] = useState('');
  const [receiptStatus, setReceiptStatus] = useState('');
  const [receiptNotes, setReceiptNotes] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const dispatch = availableDispatches.find((d) => d.id === selectedDispatch);

  const handleConfirm = () => {
    if (!selectedDispatch) { showToast('error', 'Please select a dispatch.'); return; }
    if (!receiptStatus) { showToast('error', 'Please select receipt status.'); return; }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Receipt confirmed successfully!');
      setTimeout(() => router.push('/production/dispatch'), 1500);
    }, 1000);
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-10 rounded-lg bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2">
          {[1, 2].map((i) => <div key={i} className="h-10 rounded-lg bg-muted" />)}
        </div>
        <div className="h-32 rounded-lg bg-muted" />
        <div className="h-10 w-40 rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">Receive Dispatch</h2>
        <p className="text-sm text-muted-foreground">Confirm receipt of dispatched goods</p>
      </div>

      <div className="space-y-8 p-6">
        <Select label="Select Dispatch" value={selectedDispatch} onChange={(e) => { setSelectedDispatch(e.target.value); setReceiptStatus(''); setReceiptNotes(''); }}>
          <option value="">Choose a dispatch to receive</option>
          {availableDispatches.map((d) => (
            <option key={d.id} value={d.id}>
              {d.dispatchNumber} — {d.storeName} → {d.destinationStoreName} ({d.status.replace(/_/g, ' ')})
            </option>
          ))}
        </Select>

        {dispatch && (
          <>
            <div className="grid gap-6 sm:grid-cols-2">
              <Input label="From Store" value={dispatch.storeName} disabled />
              <Input label="To Store" value={dispatch.destinationStoreName} disabled />
            </div>

            <div className="border-t border-border pt-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Items</h3>
              <div className="overflow-x-auto rounded-lg border">
                <table className="min-w-full divide-y divide-border text-sm">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Product</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Batch</th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {dispatch.items.map((item, i) => (
                      <tr key={i} className="hover:bg-muted/30">
                        <td className="px-3 py-2 text-sm text-foreground">{item.product}</td>
                        <td className="px-3 py-2 text-sm text-muted-foreground">{item.batch}</td>
                        <td className="px-3 py-2 text-right text-sm font-medium text-foreground">{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Select label="Receipt Status" value={receiptStatus} onChange={(e) => setReceiptStatus(e.target.value)}>
                <option value="">Select receipt status</option>
                {receiptStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </Select>
            </div>

            <div>
              <Textarea label="Notes" value={receiptNotes} onChange={(e) => setReceiptNotes(e.target.value)} placeholder="Any notes about the receipt..." rows={3} />
            </div>
          </>
        )}

        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href="/production/dispatch" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
            Back to Dispatch
          </Link>
          <button
            onClick={handleConfirm}
            disabled={saving || !dispatch}
            className={cn('inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50')}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Confirming...' : 'Confirm Receipt'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReceiveDispatchPage() {
  return <ReceiptForm />;
}
