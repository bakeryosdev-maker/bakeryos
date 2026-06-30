'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Plus, Trash2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { receiveStock } from '@/lib/supabase/actions';

interface Store { id: string; name: string; }
interface Supplier { id: string; name: string; }
interface MasterItem { id: string; code: string; name: string; unit: string; category: string; }

interface ReceiveItem {
  id: string;
  item_id: string;
  quantity: number;
  unit_cost: number;
  batch_number: string;
  expiry_date: string;
}

interface ReceiveFormProps {
  stores: Store[];
  suppliers: Supplier[];
  items: MasterItem[];
}

export function ReceiveForm({ stores, suppliers, items }: ReceiveFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [store, setStore] = useState('');
  const [date] = useState(new Date().toISOString().split('T')[0]);
  const [supplier, setSupplier] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [notes, setNotes] = useState('');
  const [receiveItems, setReceiveItems] = useState<ReceiveItem[]>([]);
  const { showToast } = useToast();

  const addItem = () => {
    setReceiveItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), item_id: '', quantity: 0, unit_cost: 0, batch_number: '', expiry_date: '' },
    ]);
  };

  const updateItem = (id: string, updates: Partial<ReceiveItem>) => {
    setReceiveItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeItem = (id: string) => {
    setReceiveItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = async () => {
    if (!store) { showToast('error', 'Please select a store.'); return; }
    if (!supplier) { showToast('error', 'Please select a supplier.'); return; }
    if (receiveItems.length === 0) { showToast('error', 'Please add at least one item.'); return; }

    const validItems = receiveItems.filter((i) => i.item_id && i.quantity > 0);
    if (validItems.length === 0) { showToast('error', 'At least one item must have a product and quantity.'); return; }

    setSaving(true);
    try {
      const supplierName = suppliers.find((s) => s.id === supplier)?.name || '';

      for (const item of validItems) {
        const masterItem = items.find((i) => i.id === item.item_id);
        await receiveStock({
          store_id: store,
          master_inventory_item_id: item.item_id,
          quantity: item.quantity,
          unit_cost: item.unit_cost || undefined,
          batch_number: item.batch_number || undefined,
          expiry_date: item.expiry_date || undefined,
          reason: `Received from ${supplierName}${orderRef ? ` (PO: ${orderRef})` : ''}`,
          reference_type: orderRef ? 'purchase_order' : undefined,
        });
      }

      showToast('success', 'Stock received successfully!');
      setTimeout(() => router.push('/inventory'), 1500);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to receive stock');
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">Receive Stock</h2>
        <p className="text-sm text-muted-foreground">Record incoming stock from suppliers</p>
      </div>

      <div className="space-y-8 p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Select label="Store" value={store} onChange={(e) => setStore(e.target.value)}>
            <option value="">Select store</option>
            {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Input label="Date" type="date" value={date} readOnly className="bg-muted/50" />
          <Select label="Supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)}>
            <option value="">Select supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Input label="Order Reference (optional)" value={orderRef} onChange={(e) => setOrderRef(e.target.value)} placeholder="PO-2026-XXX" />
        </div>

        <div className="border-t border-border pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Items</h3>
            <button type="button" onClick={addItem} className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted">
              <Plus className="h-3.5 w-3.5" />
              Add Item
            </button>
          </div>

          {receiveItems.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border">
              <table className="min-w-full divide-y divide-border text-sm">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Product</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Batch Number</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Expiry Date</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Quantity</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Unit Cost</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {receiveItems.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <select value={item.item_id} onChange={(e) => updateItem(item.id, { item_id: e.target.value })} className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                          <option value="">Select product</option>
                          {items.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input type="text" value={item.batch_number} onChange={(e) => updateItem(item.id, { batch_number: e.target.value })} placeholder="B-2026-XXX" className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="date" value={item.expiry_date} onChange={(e) => updateItem(item.id, { expiry_date: e.target.value })} className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} value={item.quantity || ''} onChange={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })} placeholder="0" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} step={0.01} value={item.unit_cost || ''} onChange={(e) => updateItem(item.id, { unit_cost: parseFloat(e.target.value) || 0 })} placeholder="0.00" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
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
          <Textarea label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes about this delivery..." rows={3} />
        </div>

        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href="/inventory" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
            Back to Inventory
          </Link>
          <button onClick={handleSave} disabled={saving} className={cn('inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50')}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Received Stock'}
          </button>
        </div>
      </div>
    </div>
  );
}
