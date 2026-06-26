'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import Link from 'next/link';

const storeOptions = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'mall-kiosk', label: 'Mall Kiosk' },
  { value: 'warehouse', label: 'Warehouse' },
];

const recipeOptions = [
  { value: 'sourdough', label: 'Sourdough Bread' },
  { value: 'croissants', label: 'Butter Croissants' },
  { value: 'chocolate-cake', label: 'Chocolate Cake' },
];

const yieldUnitOptions = [
  { value: 'unit', label: 'unit' },
  { value: 'kg', label: 'kg' },
  { value: 'l', label: 'l' },
  { value: 'pcs', label: 'pcs' },
  { value: 'dozen', label: 'dozen' },
];

function todayString(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function NewBatchForm() {
  const router = useRouter();
  const [store, setStore] = useState('');
  const [recipe, setRecipe] = useState('');
  const [productionDate, setProductionDate] = useState(todayString());
  const [quantity, setQuantity] = useState('');
  const [yieldUnit, setYieldUnit] = useState('unit');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSave = useCallback(() => {
    if (!store || !recipe || !quantity) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Batch created!');
      setTimeout(() => router.push('/production/batches'), 1000);
    }, 1000);
  }, [store, recipe, quantity, showToast, router]);

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/production/batches"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Batches
        </Link>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">New Production Batch</h2>
        </div>
        <div className="p-6">
          <div className="mb-6 rounded-lg bg-muted/50 px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Batch Number</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-foreground">BCH-26-{String(Math.floor(Math.random() * 90000) + 10000)}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Select
              label="Store"
              value={store}
              onChange={(e) => setStore(e.target.value)}
            >
              <option value="">Select store</option>
              {storeOptions.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>

            <Select
              label="Recipe"
              value={recipe}
              onChange={(e) => setRecipe(e.target.value)}
            >
              <option value="">Select recipe</option>
              {recipeOptions.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </Select>

            <Input
              label="Production Date"
              type="date"
              value={productionDate}
              onChange={(e) => setProductionDate(e.target.value)}
            />

            <Input
              label="Planned Quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 50"
            />

            <Select
              label="Yield Unit"
              value={yieldUnit}
              onChange={(e) => setYieldUnit(e.target.value)}
            >
              {yieldUnitOptions.map((u) => (
                <option key={u.value} value={u.value}>{u.label}</option>
              ))}
            </Select>

            <div className="sm:col-span-2">
              <Textarea
                label="Notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional notes or instructions..."
                rows={3}
              />
            </div>
          </div>

          <div className="mt-8 flex items-center justify-end border-t border-border pt-6">
            <button
              onClick={handleSave}
              disabled={saving || !store || !recipe || !quantity}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all',
                'hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? 'Saving...' : 'Create Batch'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewBatchPage() {
  return <NewBatchForm />;
}
