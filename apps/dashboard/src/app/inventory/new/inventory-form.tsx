'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, ChevronLeft, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Input, Select } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { addInventoryItem, type AddInventoryItemParams } from '@/lib/supabase/actions';

interface MasterInventoryItem {
  id: string;
  code: string;
  name: string;
  unit: string;
  category: string;
}

interface Store {
  id: string;
  name: string;
}

interface InventoryFormProps {
  items: MasterInventoryItem[];
  stores: Store[];
}

interface InventoryRow {
  id: string;
  master_item_id: string;
  quantity: number;
  unit: string;
  batch_number: string;
  expiry_date: string;
  unit_cost: number;
  location: string;
  low_stock_threshold: number;
}

export function InventoryForm({ items, stores }: InventoryFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [store_id, setStoreId] = useState('');
  const [received_date, setReceivedDate] = useState(new Date().toISOString().split('T')[0]);
  const [rows, setRows] = useState<InventoryRow[]>([
    {
      id: crypto.randomUUID(),
      master_item_id: '',
      quantity: 0,
      unit: 'unit',
      batch_number: '',
      expiry_date: '',
      unit_cost: 0,
      location: '',
      low_stock_threshold: 10,
    },
  ]);
  const { showToast } = useToast();

  const categories = useMemo(() => {
    const cats = [...new Set(items.map((i) => i.category))].sort();
    return cats;
  }, [items]);

  const groupedItems = useMemo(() => {
    const grouped: Record<string, MasterInventoryItem[]> = {};
    for (const item of items) {
      if (!grouped[item.category]) grouped[item.category] = [];
      grouped[item.category].push(item);
    }
    return grouped;
  }, [items]);

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        master_item_id: '',
        quantity: 0,
        unit: 'unit',
        batch_number: '',
        expiry_date: '',
        unit_cost: 0,
        location: '',
        low_stock_threshold: 10,
      },
    ]);
  };

  const updateRow = (id: string, updates: Partial<InventoryRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const handleItemChange = (rowId: string, itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (item) {
      updateRow(rowId, { master_item_id: itemId, unit: item.unit });
    } else {
      updateRow(rowId, { master_item_id: itemId });
    }
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSave = async () => {
    if (!store_id) {
      showToast('error', 'Please select a store.');
      return;
    }
    const invalid = rows.find((r) => !r.master_item_id || r.quantity <= 0);
    if (invalid) {
      showToast('error', 'Each row needs an item and quantity greater than 0.');
      return;
    }

    setSaving(true);
    try {
      for (const row of rows) {
        const params: AddInventoryItemParams = {
          store_id,
          master_inventory_item_id: row.master_item_id,
          quantity: row.quantity,
          unit: row.unit,
          batch_number: row.batch_number || undefined,
          expiry_date: row.expiry_date || undefined,
          received_date,
          unit_cost: row.unit_cost || undefined,
          location: row.location || undefined,
          low_stock_threshold: row.low_stock_threshold,
        };
        await addInventoryItem(params);
      }
      showToast('success', `${rows.length} inventory item(s) added successfully!`);
      setTimeout(() => router.push('/inventory'), 1000);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to add inventory.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/inventory" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ChevronLeft className="h-4 w-4" />
          Back to Inventory
        </Link>
        <h1 className="text-3xl font-bold text-foreground">Add Inventory</h1>
        <p className="mt-1 text-muted-foreground">Add new stock items from your master inventory list.</p>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Stock Details</h2>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <Select label="Store *" value={store_id} onChange={(e) => setStoreId(e.target.value)}>
              <option value="">Select store</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
            <Input
              label="Received Date"
              type="date"
              value={received_date}
              onChange={(e) => setReceivedDate(e.target.value)}
            />
          </div>

          <div className="border-t border-border pt-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Items</h3>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Row
              </button>
            </div>

            {rows.length > 0 ? (
              <div className="overflow-x-auto rounded-lg border">
                <table className="min-w-full divide-y divide-border text-sm">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Item *</th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Qty *</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Unit</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Batch</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Expiry</th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Unit Cost</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Location</th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Low Stock</th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rows.map((row) => (
                      <tr key={row.id} className="hover:bg-muted/30">
                        <td className="px-3 py-2">
                          <select
                            value={row.master_item_id}
                            onChange={(e) => handleItemChange(row.id, e.target.value)}
                            className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                          >
                            <option value="">Select item</option>
                            {categories.map((cat) => (
                              <optgroup key={cat} label={cat}>
                                {groupedItems[cat]?.map((item) => (
                                  <option key={item.id} value={item.id}>
                                    {item.code} — {item.name}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            value={row.quantity || ''}
                            onChange={(e) => updateRow(row.id, { quantity: parseFloat(e.target.value) || 0 })}
                            placeholder="0"
                            className="w-20 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={row.unit}
                            readOnly
                            className="w-20 rounded border border-input bg-muted px-2 py-1 text-sm text-muted-foreground cursor-not-allowed"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={row.batch_number}
                            onChange={(e) => updateRow(row.id, { batch_number: e.target.value })}
                            placeholder="B-2026-XXX"
                            className="w-28 rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="date"
                            value={row.expiry_date}
                            onChange={(e) => updateRow(row.id, { expiry_date: e.target.value })}
                            className="w-32 rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            step={0.01}
                            value={row.unit_cost || ''}
                            onChange={(e) => updateRow(row.id, { unit_cost: parseFloat(e.target.value) || 0 })}
                            placeholder="0.00"
                            className="w-24 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={row.location}
                            onChange={(e) => updateRow(row.id, { location: e.target.value })}
                            placeholder="Shelf A-3"
                            className="w-24 rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            value={row.low_stock_threshold}
                            onChange={(e) => updateRow(row.id, { low_stock_threshold: parseInt(e.target.value) || 10 })}
                            className="w-16 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          {rows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeRow(row.id)}
                              className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No items added yet. Click &ldquo;Add Row&rdquo; to start.</p>
            )}
          </div>

          <div className="flex items-center justify-end border-t border-border pt-6">
            <button
              onClick={handleSave}
              disabled={saving}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Saving...' : 'Save Inventory'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
