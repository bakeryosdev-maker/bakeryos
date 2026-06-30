'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { adjustStock } from '@/lib/supabase/actions';

interface Store { id: string; name: string; }
interface InventoryItem {
  id: string;
  store_id: string;
  product_id: string;
  variant_id: string | null;
  product_name: string;
  master_item_name: string | null;
  batch_number: string | null;
  quantity: number;
  unit: string;
  store_name: string;
}

interface AdjustFormProps {
  stores: Store[];
  inventoryItems: InventoryItem[];
}

const adjustmentTypes = ['Add Stock', 'Remove Stock', 'Set Quantity'];

export function AdjustForm({ stores, inventoryItems }: AdjustFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [storeFilter, setStoreFilter] = useState('');
  const [selectedItem, setSelectedItem] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('Add Stock');
  const [quantity, setQuantity] = useState(0);
  const [reason, setReason] = useState('');
  const { showToast } = useToast();

  const filteredItems = storeFilter
    ? inventoryItems.filter((i) => i.store_id === storeFilter)
    : inventoryItems;

  const selectedItemData = inventoryItems.find((i) => i.id === selectedItem);

  const handleSave = async () => {
    if (!selectedItemData) { showToast('error', 'Please select an inventory item.'); return; }
    if (!reason.trim()) { showToast('error', 'Please provide a reason for the adjustment.'); return; }

    let newQuantity = selectedItemData.quantity;
    if (adjustmentType === 'Add Stock') {
      if (quantity <= 0) { showToast('error', 'Quantity must be greater than 0.'); return; }
      newQuantity = selectedItemData.quantity + quantity;
    } else if (adjustmentType === 'Remove Stock') {
      if (quantity <= 0 || quantity > selectedItemData.quantity) { showToast('error', 'Quantity must be between 1 and current stock.'); return; }
      newQuantity = selectedItemData.quantity - quantity;
    } else {
      if (quantity < 0) { showToast('error', 'Quantity cannot be negative.'); return; }
      newQuantity = quantity;
    }

    setSaving(true);
    try {
      await adjustStock({
        inventory_id: selectedItemData.id,
        store_id: selectedItemData.store_id,
        product_id: selectedItemData.product_id,
        variant_id: selectedItemData.variant_id ?? undefined,
        current_quantity: selectedItemData.quantity,
        new_quantity: newQuantity,
        reason,
      });
      showToast('success', 'Stock adjustment saved successfully!');
      setTimeout(() => router.push('/inventory'), 1500);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save adjustment');
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground">Stock Adjustment</h2>
        <p className="text-sm text-muted-foreground">Adjust stock quantities for discrepancies</p>
      </div>

      <div className="space-y-8 p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Select label="Store (filter)" value={storeFilter} onChange={(e) => { setStoreFilter(e.target.value); setSelectedItem(''); }}>
            <option value="">All stores</option>
            {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Select label="Inventory Item" value={selectedItem} onChange={(e) => setSelectedItem(e.target.value)}>
            <option value="">Select item</option>
            {filteredItems.map((i) => (
              <option key={i.id} value={i.id}>
                {i.master_item_name || i.product_name || 'Unknown'} — {i.store_name} ({i.quantity} {i.unit})
              </option>
            ))}
          </Select>
          {selectedItemData && (
            <>
              <Input label="Batch Number" value={selectedItemData.batch_number || '—'} readOnly className="bg-muted/50" />
              <Input label="Current Quantity" value={`${selectedItemData.quantity} ${selectedItemData.unit}`} readOnly className="bg-muted/50" />
            </>
          )}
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
