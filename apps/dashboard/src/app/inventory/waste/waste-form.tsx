'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Plus, Trash2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { wasteStock } from '@/lib/supabase/actions';

interface Store { id: string; name: string; }
interface InventoryItem {
  id: string;
  store_id: string;
  product_id: string;
  variant_id: string | null;
  product_name: string;
  master_item_name: string | null;
  batch_number: string | null;
  expiry_date: string | null;
  quantity: number;
  unit: string;
  store_name: string;
}

interface WasteItem {
  id: string;
  inventory_item_id: string;
  quantity: number;
  reason_detail: string;
}

interface WasteFormProps {
  stores: Store[];
  inventoryItems: InventoryItem[];
}

const wasteReasons = ['Damaged', 'Expired', 'Spoiled', 'Other'];

export function WasteForm({ stores, inventoryItems }: WasteFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [store, setStore] = useState('');
  const [date] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('Damaged');
  const [items, setItems] = useState<WasteItem[]>([]);
  const { showToast } = useToast();

  const storeItems = store
    ? inventoryItems.filter((i) => i.store_id === store && i.quantity > 0)
    : [];

  const addItem = () => {
    setItems((prev) => [...prev, { id: crypto.randomUUID(), inventory_item_id: '', quantity: 0, reason_detail: '' }]);
  };

  const updateItem = (id: string, updates: Partial<WasteItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = async () => {
    if (!store) { showToast('error', 'Please select a store.'); return; }
    if (items.length === 0) { showToast('error', 'Please add at least one item.'); return; }

    const validItems = items.filter((i) => i.inventory_item_id && i.quantity > 0);
    if (validItems.length === 0) { showToast('error', 'At least one item must have a product and quantity.'); return; }

    setSaving(true);
    try {
      for (const item of validItems) {
        const invItem = inventoryItems.find((i) => i.id === item.inventory_item_id);
        if (!invItem) continue;

        await wasteStock({
          inventory_id: invItem.id,
          store_id: invItem.store_id,
          product_id: invItem.product_id,
          variant_id: invItem.variant_id ?? undefined,
          current_quantity: invItem.quantity,
          waste_quantity: item.quantity,
          reason,
          reason_detail: item.reason_detail || reason,
        });
      }

      showToast('success', 'Waste recorded successfully!');
      setTimeout(() => router.push('/inventory'), 1500);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to record waste');
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">Record Waste</h2>
        <p className="text-sm text-muted-foreground">Record damaged, expired, or spoiled inventory</p>
      </div>

      <div className="space-y-8 p-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <Select label="Store" value={store} onChange={(e) => { setStore(e.target.value); setItems([]); }}>
            <option value="">Select store</option>
            {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Input label="Date" type="date" value={date} readOnly className="bg-muted/50" />
          <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}>
            {wasteReasons.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
        </div>

        <div className="border-t border-border pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Items to Waste</h3>
            <button type="button" onClick={addItem} disabled={!store} className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">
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
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Expiry Date</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Available</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Qty to Waste</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Reason Detail</th>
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
                            {storeItems.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.master_item_name || p.product_name || 'Unknown'}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={invItem?.batch_number || ''} readOnly className="w-full rounded border border-input bg-muted/50 px-2 py-1 text-sm text-muted-foreground" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="date" value={invItem?.expiry_date || ''} readOnly className="w-full rounded border border-input bg-muted/50 px-2 py-1 text-sm text-muted-foreground" />
                        </td>
                        <td className="px-3 py-2 text-right text-sm text-muted-foreground">
                          {invItem ? `${invItem.quantity} ${invItem.unit}` : '—'}
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" min={0} max={invItem?.quantity || 0} value={item.quantity || ''} onChange={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })} placeholder="0" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={item.reason_detail} onChange={(e) => updateItem(item.id, { reason_detail: e.target.value })} placeholder="Specific reason" className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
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
              {store ? 'No items with stock available at this store.' : 'Select a store first.'}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href="/inventory" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
            Back to Inventory
          </Link>
          <button onClick={handleSave} disabled={saving} className={cn('inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50')}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Waste Record'}
          </button>
        </div>
      </div>
    </div>
  );
}
