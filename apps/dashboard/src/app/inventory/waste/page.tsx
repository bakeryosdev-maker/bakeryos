'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Plus, Trash2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface WasteItem {
  id: string;
  product: string;
  batch: string;
  expiryDate: string;
  quantity: number;
  reasonDetail: string;
}

const stores = [
  { value: 'downtown-bakery', label: 'Downtown Bakery' },
  { value: 'westside-wh', label: 'Westside Warehouse' },
  { value: 'central-cafe', label: 'Central Cafe' },
  { value: 'east-side-bakery', label: 'East Side Bakery' },
  { value: 'mall-outlet', label: 'Mall Outlet' },
  { value: 'airport-kiosk', label: 'Airport Kiosk' },
];

const wasteReasons = ['Damaged', 'Expired', 'Spoiled', 'Other'];

const productOptions = [
  { value: 'APF-001', label: 'All-Purpose Flour', batch: 'B-2026-001', expiry: '2027-01-15' },
  { value: 'BFL-002', label: 'Bread Flour', batch: 'B-2026-002', expiry: '2026-12-20' },
  { value: 'CFL-003', label: 'Cake Flour', batch: 'B-2026-015', expiry: '2027-02-10' },
  { value: 'BUT-005', label: 'Unsalted Butter', batch: 'B-2026-010', expiry: '2026-07-10' },
  { value: 'MLK-006', label: 'Whole Milk', batch: 'B-2026-011', expiry: '2026-06-25' },
  { value: 'CRM-007', label: 'Heavy Cream', batch: 'B-2026-014', expiry: '2026-07-02' },
  { value: 'EGG-008', label: 'Fresh Eggs', batch: 'B-2026-013', expiry: '2026-07-05' },
  { value: 'SUG-009', label: 'Cane Sugar', batch: 'B-2026-003', expiry: '2027-06-01' },
  { value: 'BSU-010', label: 'Brown Sugar', batch: 'B-2026-004', expiry: '2027-05-15' },
  { value: 'BKP-011', label: 'Baking Powder', batch: 'B-2026-005', expiry: '2027-03-10' },
  { value: 'VAN-012', label: 'Vanilla Extract', batch: 'B-2026-012', expiry: '2028-01-20' },
  { value: 'CHC-013', label: 'Dark Chocolate Chips', batch: 'B-2026-006', expiry: '2026-11-20' },
  { value: 'COC-014', label: 'Cocoa Powder', batch: 'B-2026-009', expiry: '2026-07-22' },
  { value: 'PBX-015', label: 'Paper Boxes (Small)', batch: 'B-2026-007', expiry: '2027-12-31' },
  { value: 'PBX-016', label: 'Paper Boxes (Large)', batch: 'B-2026-008', expiry: '2027-12-31' },
];

function WasteForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [store, setStore] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('Damaged');
  const [items, setItems] = useState<WasteItem[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const getProductDefaults = (productValue: string) => {
    const found = productOptions.find((p) => p.value === productValue);
    return found ? { batch: found.batch, expiryDate: found.expiry } : { batch: '', expiryDate: '' };
  };

  const addItem = () => {
    setItems((prev) => [...prev, { id: crypto.randomUUID(), product: '', batch: '', expiryDate: '', quantity: 0, reasonDetail: '' }]);
  };

  const updateItem = (id: string, updates: Partial<WasteItem>) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      const next = { ...item, ...updates };
      if (updates.product && updates.product !== item.product) {
        const defaults = getProductDefaults(updates.product);
        next.batch = defaults.batch;
        next.expiryDate = defaults.expiryDate;
      }
      return next;
    }));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = () => {
    if (!store) { showToast('error', 'Please select a store.'); return; }
    if (items.length === 0) { showToast('error', 'Please add at least one item.'); return; }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Waste recorded successfully!');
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
        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">Record Waste</h2>
        <p className="text-sm text-muted-foreground">Record damaged, expired, or spoiled inventory</p>
      </div>

      <div className="space-y-8 p-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <Select label="Store" value={store} onChange={(e) => setStore(e.target.value)}>
            <option value="">Select store</option>
            {stores.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}>
            {wasteReasons.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
        </div>

        <div className="border-t border-border pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Items to Waste</h3>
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
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Expiry Date</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Qty to Waste</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Reason Detail</th>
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
                        <input type="text" value={item.batch} readOnly className="w-full rounded border border-input bg-muted/50 px-2 py-1 text-sm text-muted-foreground" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="date" value={item.expiryDate} readOnly className="w-full rounded border border-input bg-muted/50 px-2 py-1 text-sm text-muted-foreground" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} value={item.quantity || ''} onChange={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })} placeholder="0" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="text" value={item.reasonDetail} onChange={(e) => updateItem(item.id, { reasonDetail: e.target.value })} placeholder="Specific reason" className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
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

export default function WastePage() {
  return <WasteForm />;
}
