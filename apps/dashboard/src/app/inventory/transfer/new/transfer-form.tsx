'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Plus, Trash2, ChevronLeft, Send } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { transferStock } from '@/lib/supabase/actions';

interface Store { id: string; name: string; }
interface InventoryItem {
  id: string;
  store_id: string;
  product_id: string;
  variant_id: string | null;
  product_name: string;
  master_item_name: string | null;
  quantity: number;
  unit: string;
  store_name: string;
}

interface TransferItem {
  id: string;
  inventory_item_id: string;
  quantity: number;
}

interface TransferFormProps {
  stores: Store[];
  inventoryItems: InventoryItem[];
}

export function TransferForm({ stores, inventoryItems }: TransferFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [fromStore, setFromStore] = useState('');
  const [toStore, setToStore] = useState('');
  const [transferDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<TransferItem[]>([]);
  const { showToast } = useToast();

  const toStoreOptions = stores.filter((s) => s.id !== fromStore);

  const sourceItems = fromStore
    ? inventoryItems.filter((i) => i.store_id === fromStore && i.quantity > 0)
    : [];

  const addItem = () => {
    setItems((prev) => [...prev, { id: crypto.randomUUID(), inventory_item_id: '', quantity: 0 }]);
  };

  const updateItem = (id: string, updates: Partial<TransferItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = async (action: 'draft' | 'submit') => {
    if (!fromStore) { showToast('error', 'Please select source store.'); return; }
    if (!toStore) { showToast('error', 'Please select destination store.'); return; }
    if (fromStore === toStore) { showToast('error', 'Source and destination must be different.'); return; }
    if (items.length === 0) { showToast('error', 'Please add at least one item.'); return; }

    const validItems = items.filter((i) => i.inventory_item_id && i.quantity > 0);
    if (validItems.length === 0) { showToast('error', 'At least one item must have a product and quantity.'); return; }

    setSaving(true);
    try {
      await transferStock({
        from_store_id: fromStore,
        to_store_id: toStore,
        items: validItems.map((i) => ({ inventory_item_id: i.inventory_item_id, quantity: i.quantity })),
        status: action === 'draft' ? 'draft' : 'pending',
        notes: notes || undefined,
      });

      showToast('success', `Transfer ${action === 'draft' ? 'saved as draft' : 'submitted'} successfully!`);
      setTimeout(() => router.push('/inventory'), 1500);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to transfer stock');
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">New Transfer</h2>
        <p className="text-sm text-muted-foreground">Transfer stock between stores</p>
      </div>

      <div className="space-y-8 p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Select label="From Store" value={fromStore} onChange={(e) => { setFromStore(e.target.value); setItems([]); }}>
            <option value="">Select source store</option>
            {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Select label="To Store" value={toStore} onChange={(e) => setToStore(e.target.value)}>
            <option value="">Select destination store</option>
            {toStoreOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Input label="Transfer Date" type="date" value={transferDate} readOnly className="bg-muted/50" />
        </div>

        <div className="border-t border-border pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Items to Transfer</h3>
            <button type="button" onClick={addItem} disabled={!fromStore} className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">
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
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Available</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Quantity</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((item) => {
                    const invItem = inventoryItems.find((i) => i.id === item.inventory_item_id);
                    return (
                      <tr key={item.id} className="hover:bg-muted/30">
                        <td className="px-3 py-2">
                          <select value={item.inventory_item_id} onChange={(e) => updateItem(item.id, { inventory_item_id: e.target.value })} className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                            <option value="">Select product</option>
                            {sourceItems.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.master_item_name || p.product_name || 'Unknown'} ({p.quantity} {p.unit})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2 text-right text-sm text-muted-foreground">
                          {invItem ? `${invItem.quantity} ${invItem.unit}` : '—'}
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" min={0} max={invItem?.quantity || 0} value={item.quantity || ''} onChange={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })} placeholder="0" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button type="button" onClick={() => removeItem(item.id)} className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {fromStore ? 'No items available at this store.' : 'Select a source store first.'}
            </p>
          )}
        </div>

        <div>
          <Textarea label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes about this transfer..." rows={3} />
        </div>

        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href="/inventory" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
            Back to Inventory
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={() => handleSave('draft')} disabled={saving} className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save as Draft
            </button>
            <button onClick={() => handleSave('submit')} disabled={saving} className={cn('inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50')}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Submit Transfer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
