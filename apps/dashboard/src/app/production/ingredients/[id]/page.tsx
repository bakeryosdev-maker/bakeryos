'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Save, Loader2, ChevronLeft } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { updateIngredient } from '@/lib/supabase/production-actions';

interface IngredientData {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  cost_per_unit: number;
  stock_quantity: number;
  minimum_stock: number;
  is_active: boolean;
}

const categoryOptions = [
  { value: 'Raw Material', label: 'Raw Material' },
  { value: 'Packaging', label: 'Packaging' },
  { value: 'Other', label: 'Other' },
];

const unitOptions = [
  { value: 'kg', label: 'kg' },
  { value: 'l', label: 'l' },
  { value: 'pcs', label: 'pcs' },
  { value: 'g', label: 'g' },
  { value: 'ml', label: 'ml' },
  { value: 'dozen', label: 'dozen' },
];

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-20 rounded bg-muted" />
            <div className="h-10 w-full rounded-lg bg-muted" />
          </div>
        ))}
      </div>
      <div className="h-10 w-32 rounded-lg bg-muted" />
    </div>
  );
}

function EditIngredientForm({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<IngredientData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  useEffect(() => {
    const supabase = createClient();
    async function fetchIngredient() {
      const { data: ing, error } = await supabase
        .from('ingredients')
        .select('id, name, sku, category, unit, cost_per_unit, stock_quantity, minimum_stock, is_active')
        .eq('id', id)
        .is('deleted_at', null)
        .maybeSingle();

      if (!error && ing) {
        setData({
          id: ing.id as string,
          name: ing.name as string,
          sku: (ing.sku as string) ?? '',
          category: (ing.category as string) ?? '',
          unit: ing.unit as string,
          cost_per_unit: (ing.cost_per_unit as number) ?? 0,
          stock_quantity: (ing.stock_quantity as number) ?? 0,
          minimum_stock: (ing.minimum_stock as number) ?? 0,
          is_active: ing.is_active as boolean ?? true,
        });
      }
      setLoading(false);
    }
    fetchIngredient();
  }, [id]);

  const updateField = useCallback((updates: Partial<IngredientData>) => {
    setData((prev) => (prev ? { ...prev, ...updates } : prev));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data) return false;
    if (!data.name.trim()) errs.name = 'Ingredient name is required';
    if (!data.unit) errs.unit = 'Unit is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate() || !data) return;
    setSaving(true);
    try {
      await updateIngredient(data.id, {
        name: data.name,
        category: data.category || undefined,
        unit: data.unit,
        cost_per_unit: data.cost_per_unit,
        minimum_stock: data.minimum_stock,
        is_active: data.is_active,
      });
      showToast('success', 'Ingredient saved!');
      router.push('/production/ingredients');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save ingredient';
      showToast('error', message);
      setSaving(false);
    }
  }, [validate, data, showToast, router]);

  if (loading) return <Skeleton />;
  if (!data) return null;

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Ingredient Name"
            value={data.name}
            onChange={(e) => updateField({ name: e.target.value })}
            error={errors.name}
            placeholder="All-Purpose Flour"
            required
          />
          <Input
            label="SKU"
            value={data.sku}
            readOnly
            className="bg-muted/50"
          />
          <Select
            label="Category"
            value={data.category}
            onChange={(e) => updateField({ category: e.target.value })}
          >
            <option value="">Select category</option>
            {categoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </Select>
          <Select
            label="Unit"
            value={data.unit}
            onChange={(e) => updateField({ unit: e.target.value })}
            error={errors.unit}
          >
            <option value="">Select unit</option>
            {unitOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </Select>
          <Input
            label="Cost Per Unit"
            type="number"
            step="0.01"
            min={0}
            value={String(data.cost_per_unit)}
            onChange={(e) => updateField({ cost_per_unit: Number(e.target.value) || 0 })}
            placeholder="0.00"
          />
          <Input
            label="Stock Quantity"
            type="number"
            step="0.001"
            min={0}
            value={String(data.stock_quantity)}
            readOnly
            className="bg-muted/50"
          />
          <Input
            label="Minimum Stock"
            type="number"
            step="0.001"
            min={0}
            value={String(data.minimum_stock)}
            onChange={(e) => updateField({ minimum_stock: Number(e.target.value) || 0 })}
            placeholder="0"
          />
          <div className="flex items-start pt-6">
            <Toggle
              checked={data.is_active}
              onChange={(v) => updateField({ is_active: v })}
              label="Active"
            />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
          <Link
            href="/production/ingredients"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Ingredients
          </Link>
          <button
            onClick={handleSave}
            disabled={saving}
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
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EditIngredientPage({ params }: { params: { id: string } }) {
  return <EditIngredientForm id={params.id}  />;
}
