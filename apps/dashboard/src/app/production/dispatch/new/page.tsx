'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Plus, Trash2, ChevronLeft, Send } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { createDispatch } from '@/lib/supabase/production-actions';

interface DispatchItem {
  id: string;
  product_id: string;
  batch_id: string;
  quantity: number;
}

interface StoreOption {
  value: string;
  label: string;
}

interface ProductOption {
  value: string;
  label: string;
}

interface BatchOption {
  value: string;
  label: string;
}

function NewDispatchForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fromStore, setFromStore] = useState('');
  const [toStore, setToStore] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<DispatchItem[]>([]);
  const [storeOptions, setStoreOptions] = useState<StoreOption[]>([]);
  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [batchOptions, setBatchOptions] = useState<BatchOption[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    const supabase = createClient();
    async function fetchOptions() {
      const [storesRes, productsRes, batchesRes] = await Promise.all([
        supabase.from('stores').select('id, name').is('deleted_at', null).order('name'),
        supabase.from('products').select('id, name').is('deleted_at', null).order('name'),
        supabase
          .from('production_batches')
          .select('id, batch_number')
          .is('deleted_at', null)
          .in('status', ['completed', 'in_progress'])
          .order('created_at', { ascending: false }),
      ]);
      if (storesRes.data) {
        setStoreOptions(storesRes.data.map((s: Record<string, unknown>) => ({ value: s.id as string, label: s.name as string })));
      }
      if (productsRes.data) {
        setProductOptions(productsRes.data.map((p: Record<string, unknown>) => ({ value: p.id as string, label: p.name as string })));
      }
      if (batchesRes.data) {
        setBatchOptions(batchesRes.data.map((b: Record<string, unknown>) => ({ value: b.id as string, label: b.batch_number as string })));
      }
      setLoading(false);
    }
    fetchOptions();
  }, []);

  const toStoreOptions = storeOptions.filter((s) => s.value !== fromStore);

  const addItem = () => {
    setItems((prev) => [...prev, { id: crypto.randomUUID(), product_id: '', batch_id: '', quantity: 0 }]);
  };

  const updateItem = (id: string, updates: Partial<DispatchItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = async () => {
    if (!fromStore) { showToast('error', 'Please select source store.'); return; }
    if (!toStore) { showToast('error', 'Please select destination store.'); return; }
    if (fromStore === toStore) { showToast('error', 'Source and destination stores must be different.'); return; }
    if (items.length === 0) { showToast('error', 'Please add at least one item.'); return; }
    setSaving(true);
    try {
      await createDispatch({
        store_id: fromStore,
        destination_store_id: toStore,
        notes: notes || undefined,
        items: items.map((item) => ({
          product_id: item.product_id || undefined,
          batch_id: item.batch_id || undefined,
          quantity: item.quantity,
        })),
      });
      showToast('success', 'Dispatch created successfully!');
      setTimeout(() => router.push('/production/dispatch'), 1500);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create dispatch';
      showToast('error', message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2">
          {[1, 2].map((i) => <div key={i} className="h-10 rounded-lg bg-muted" />)}
        </div>
        <div className="h-32 rounded-lg bg-muted" />
        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">New Dispatch</h2>
        <p className="text-sm text-muted-foreground">Dispatch finished goods to a store</p>
      </div>

      <div className="space-y-8 p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Select label="From Store" value={fromStore} onChange={(e) => setFromStore(e.target.value)}>
            <option value="">Select source store</option>
            {storeOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
          <Select label="To Store" value={toStore} onChange={(e) => setToStore(e.target.value)}>
            <option value="">Select destination store</option>
            {toStoreOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
        </div>

        <div className="border-t border-border pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Dispatch Items</h3>
            <button type="button" onClick={addItem} className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted">
              <Plus className="h-3.5 w-3.5" />
              Add Item
            </button>
          </div>

          {items.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border">
              <table className="min-w-full divide-y divide-border text-sm">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Product</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Batch</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Quantity</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <select value={item.product_id} onChange={(e) => updateItem(item.id, { product_id: e.target.value })} className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                          <option value="">Select product</option>
                          {productOptions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select value={item.batch_id} onChange={(e) => updateItem(item.id, { batch_id: e.target.value })} className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                          <option value="">Select batch</option>
                          {batchOptions.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} value={item.quantity || ''} onChange={(e) => updateItem(item.id, { quantity: parseInt(e.target.value) || 0 })} placeholder="0" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => removeItem(item.id)} className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No items added yet. Click &ldquo;Add Item&rdquo; to start.</p>
          )}
        </div>

        <div>
          <Textarea label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes about this dispatch..." rows={3} />
        </div>

        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href="/production/dispatch" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
            Back to Dispatch
          </Link>
          <button onClick={handleSave} disabled={saving} className={cn('inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50')}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Create Dispatch'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NewDispatchPage() {
  return <NewDispatchForm />;
}
