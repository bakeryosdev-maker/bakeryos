'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

const stores = [
  { value: 'downtown-bakery', label: 'Downtown Bakery' },
  { value: 'westside-wh', label: 'Westside Warehouse' },
  { value: 'central-cafe', label: 'Central Cafe' },
  { value: 'east-side-bakery', label: 'East Side Bakery' },
  { value: 'mall-outlet', label: 'Mall Outlet' },
  { value: 'airport-kiosk', label: 'Airport Kiosk' },
];

const productOptions = [
  { value: 'APF-001', label: 'All-Purpose Flour', batch: 'B-2026-001', stock: 250, unit: 'kg' },
  { value: 'BFL-002', label: 'Bread Flour', batch: 'B-2026-002', stock: 180, unit: 'kg' },
  { value: 'CFL-003', label: 'Cake Flour', batch: 'B-2026-015', stock: 0, unit: 'kg' },
  { value: 'BUT-005', label: 'Unsalted Butter', batch: 'B-2026-010', stock: 45, unit: 'kg' },
  { value: 'MLK-006', label: 'Whole Milk', batch: 'B-2026-011', stock: 0, unit: 'l' },
  { value: 'SUG-009', label: 'Cane Sugar', batch: 'B-2026-003', stock: 500, unit: 'kg' },
  { value: 'BKP-011', label: 'Baking Powder', batch: 'B-2026-005', stock: 15, unit: 'kg' },
  { value: 'CHC-013', label: 'Dark Chocolate Chips', batch: 'B-2026-006', stock: 60, unit: 'kg' },
  { value: 'COC-014', label: 'Cocoa Powder', batch: 'B-2026-009', stock: 8, unit: 'kg' },
  { value: 'PBX-015', label: 'Paper Boxes (Small)', batch: 'B-2026-007', stock: 1000, unit: 'pcs' },
  { value: 'PBX-016', label: 'Paper Boxes (Large)', batch: 'B-2026-008', stock: 500, unit: 'pcs' },
];

const adjustmentTypes = ['Add Stock', 'Remove Stock', 'Set Quantity'];

function AdjustForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [store, setStore] = useState('');
  const [product, setProduct] = useState('');
  const [batch, setBatch] = useState('');
  const [currentQty, setCurrentQty] = useState(0);
  const [currentUnit, setCurrentUnit] = useState('kg');
  const [adjustmentType, setAdjustmentType] = useState('Add Stock');
  const [quantity, setQuantity] = useState(0);
  const [reason, setReason] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!product) { setBatch(''); setCurrentQty(0); setCurrentUnit('kg'); return; }
    const found = productOptions.find((p) => p.value === product);
    if (found) {
      setBatch(found.batch);
      setCurrentQty(found.stock);
      setCurrentUnit(found.unit);
    }
  }, [product]);

  const handleSave = () => {
    if (!store) { showToast('error', 'Please select a store.'); return; }
    if (!product) { showToast('error', 'Please select a product.'); return; }
    if (!reason.trim()) { showToast('error', 'Please provide a reason for the adjustment.'); return; }
    if (adjustmentType === 'Add Stock' && quantity <= 0) { showToast('error', 'Quantity must be greater than 0.'); return; }
    if (adjustmentType === 'Remove Stock' && (quantity <= 0 || quantity > currentQty)) { showToast('error', 'Quantity must be between 1 and current stock.'); return; }
    if (adjustmentType === 'Set Quantity' && quantity < 0) { showToast('error', 'Quantity cannot be negative.'); return; }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Stock adjustment saved successfully!');
      setTimeout(() => router.push('/inventory'), 1500);
    }, 1000);
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2">
          {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-10 rounded-lg bg-muted" />)}
        </div>
        <div className="h-32 rounded-lg bg-muted" />
        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">Stock Adjustment</h2>
        <p className="text-sm text-muted-foreground">Adjust stock quantities for discrepancies</p>
      </div>

      <div className="space-y-8 p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Select label="Store" value={store} onChange={(e) => setStore(e.target.value)}>
            <option value="">Select store</option>
            {stores.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
          <Select label="Product" value={product} onChange={(e) => setProduct(e.target.value)}>
            <option value="">Search or select product</option>
            {productOptions.map((p) => <option key={p.value} value={p.value}>{p.label} ({p.value})</option>)}
          </Select>
          <Input label="Batch Number" value={batch} readOnly className="bg-muted/50" />
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Input label="Current Quantity" value={currentQty > 0 ? `${currentQty} ${currentUnit}` : '0'} readOnly className="bg-muted/50" />
            </div>
          </div>
          <Select label="Adjustment Type" value={adjustmentType} onChange={(e) => setAdjustmentType(e.target.value)}>
            {adjustmentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <Input label={adjustmentType === 'Set Quantity' ? 'New Quantity' : 'Quantity'} type="number" min={0} value={quantity || ''} onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)} placeholder="0" />
        </div>

        <div className="sm:col-span-2">
          <Textarea label="Reason (required)" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe the reason for this adjustment..." rows={3} required />
        </div>

        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href="/inventory" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
            Back to Inventory
          </Link>
          <button onClick={handleSave} disabled={saving} className={cn('inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50')}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Adjustment'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdjustPage() {
  return <AdjustForm />;
}
