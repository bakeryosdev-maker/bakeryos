'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Plus, Trash2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface ReceiveItem {
  id: string;
  product: string;
  batch: string;
  expiryDate: string;
  quantity: number;
  unitCost: number;
}

const stores = [
  { value: 'downtown-bakery', label: 'Downtown Bakery' },
  { value: 'westside-wh', label: 'Westside Warehouse' },
  { value: 'central-cafe', label: 'Central Cafe' },
  { value: 'east-side-bakery', label: 'East Side Bakery' },
  { value: 'mall-outlet', label: 'Mall Outlet' },
  { value: 'airport-kiosk', label: 'Airport Kiosk' },
];

const suppliers = [
  { value: 'sup-1', label: 'Golden Fields Flour Mill' },
  { value: 'sup-2', label: 'Sweet Crystals Sugar Co.' },
  { value: 'sup-3', label: 'FreshCrate Packaging Pvt Ltd' },
  { value: 'sup-4', label: 'Green Valley Dairy' },
  { value: 'sup-5', label: 'BakePro Equipment Solutions' },
  { value: 'sup-6', label: 'Organic Harvest Suppliers' },
  { value: 'sup-7', label: 'BoxIt Corrugated & More' },
  { value: 'sup-8', label: 'SpiceRoute Trading Co.' },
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

function ReceiveForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [store, setStore] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [supplier, setSupplier] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [items, setItems] = useState<ReceiveItem[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), product: '', batch: '', expiryDate: '', quantity: 0, unitCost: 0 },
    ]);
  };

  const updateItem = (id: string, updates: Partial<ReceiveItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = () => {
    if (!store) { showToast('error', 'Please select a store.'); return; }
    if (!supplier) { showToast('error', 'Please select a supplier.'); return; }
    if (items.length === 0) { showToast('error', 'Please add at least one item.'); return; }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Stock received successfully!');
      setTimeout(() => router.push('/inventory'), 1500);
    }, 1000);
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-10 rounded-lg bg-muted" />)}
        </div>
        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>
    );
  }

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
            {stores.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Select label="Supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)}>
            <option value="">Select supplier</option>
            {suppliers.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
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

          {items.length > 0 ? (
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
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <select value={item.product} onChange={(e) => updateItem(item.id, { product: e.target.value })} className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                          <option value="">Select product</option>
                          {productOptions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input type="text" value={item.batch} onChange={(e) => updateItem(item.id, { batch: e.target.value })} placeholder="B-2026-XXX" className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="date" value={item.expiryDate} onChange={(e) => updateItem(item.id, { expiryDate: e.target.value })} className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} value={item.quantity || ''} onChange={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })} placeholder="0" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} step={0.01} value={item.unitCost || ''} onChange={(e) => updateItem(item.id, { unitCost: parseFloat(e.target.value) || 0 })} placeholder="0.00" className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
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
            {saving ? 'Saving...' : 'Save Received Stock'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReceivePage() {
  return <ReceiveForm />;
}
