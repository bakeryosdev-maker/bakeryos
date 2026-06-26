'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Plus, Trash2, ChevronLeft, Send } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface TransferItem {
  id: string;
  product: string;
  quantity: number;
}

const stores = [
  { value: 'downtown-bakery', label: 'Downtown Bakery' },
  { value: 'westside-wh', label: 'Westside Warehouse' },
  { value: 'central-cafe', label: 'Central Cafe' },
  { value: 'east-side-bakery', label: 'East Side Bakery' },
  { value: 'mall-outlet', label: 'Mall Outlet' },
  { value: 'airport-kiosk', label: 'Airport Kiosk' },
];

const productOptions = [
  { value: 'APF-001', label: 'All-Purpose Flour' },
  { value: 'BFL-002', label: 'Bread Flour' },
  { value: 'CFL-003', label: 'Cake Flour' },
  { value: 'WWF-004', label: 'Whole Wheat Flour' },
  { value: 'BUT-005', label: 'Unsalted Butter' },
  { value: 'MLK-006', label: 'Whole Milk' },
  { value: 'CRM-007', label: 'Heavy Cream' },
  { value: 'EGG-008', label: 'Fresh Eggs' },
  { value: 'SUG-009', label: 'Cane Sugar' },
  { value: 'BSU-010', label: 'Brown Sugar' },
  { value: 'BKP-011', label: 'Baking Powder' },
  { value: 'VAN-012', label: 'Vanilla Extract' },
  { value: 'CHC-013', label: 'Dark Chocolate Chips' },
  { value: 'COC-014', label: 'Cocoa Powder' },
  { value: 'PBX-015', label: 'Paper Boxes (Small)' },
  { value: 'PBX-016', label: 'Paper Boxes (Large)' },
  { value: 'BCP-017', label: 'Baking Cups' },
  { value: 'PPB-018', label: 'Piping Bags' },
];

const units: Record<string, string> = {
  'APF-001': 'kg', 'BFL-002': 'kg', 'CFL-003': 'kg', 'WWF-004': 'kg',
  'BUT-005': 'kg', 'MLK-006': 'l', 'CRM-007': 'l', 'EGG-008': 'pcs',
  'SUG-009': 'kg', 'BSU-010': 'kg', 'BKP-011': 'kg', 'VAN-012': 'l',
  'CHC-013': 'kg', 'COC-014': 'kg', 'PBX-015': 'pcs', 'PBX-016': 'pcs',
  'BCP-017': 'pcs', 'PPB-018': 'pcs',
};

function NewTransferForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fromStore, setFromStore] = useState('');
  const [toStore, setToStore] = useState('');
  const [transferDate, setTransferDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<TransferItem[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const toStoreOptions = stores.filter((s) => s.value !== fromStore);

  const addItem = () => {
    setItems((prev) => [...prev, { id: crypto.randomUUID(), product: '', quantity: 0 }]);
  };

  const updateItem = (id: string, updates: Partial<TransferItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = (action: 'draft' | 'submit') => {
    if (!fromStore) { showToast('error', 'Please select source store.'); return; }
    if (!toStore) { showToast('error', 'Please select destination store.'); return; }
    if (fromStore === toStore) { showToast('error', 'Source and destination must be different.'); return; }
    if (items.length === 0) { showToast('error', 'Please add at least one item.'); return; }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', `Transfer ${action === 'draft' ? 'saved as draft' : 'submitted'} successfully!`);
      setTimeout(() => router.push('/inventory'), 1500);
    }, 1000);
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-10 rounded-lg bg-muted" />)}
        </div>
        <div className="h-32 rounded-lg bg-muted" />
        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">New Transfer</h2>
        <p className="text-sm text-muted-foreground">Transfer stock between stores</p>
      </div>

      <div className="space-y-8 p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Select label="From Store" value={fromStore} onChange={(e) => setFromStore(e.target.value)}>
            <option value="">Select source store</option>
            {stores.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
          <Select label="To Store" value={toStore} onChange={(e) => setToStore(e.target.value)}>
            <option value="">Select destination store</option>
            {toStoreOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
          <Input label="Transfer Date" type="date" value={transferDate} onChange={(e) => setTransferDate(e.target.value)} />
        </div>

        <div className="border-t border-border pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Items to Transfer</h3>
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
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Quantity</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <select value={item.product} onChange={(e) => updateItem(item.id, { product: e.target.value })} className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                          <option value="">Select product</option>
                          {productOptions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-end gap-2">
                          <input type="number" min={0} value={item.quantity || ''} onChange={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })} placeholder="0" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                          {item.product && <span className="text-xs text-muted-foreground">{units[item.product]}</span>}
                        </div>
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

export default function NewTransferPage() {
  return <NewTransferForm />;
}
