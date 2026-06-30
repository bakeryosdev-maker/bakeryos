'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2 } from 'lucide-react';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createIngredient } from '@/lib/supabase/production-actions';

interface NewIngredientData {
  name: string;
  sku: string;
  category: string;
  unit: string;
  costPerUnit: string;
  stockQuantity: string;
  minimumStock: string;
  description: string;
  isActive: boolean;
}

const categories = ['Raw Material', 'Packaging', 'Other'];
const units = ['kg', 'l', 'pcs', 'g', 'ml', 'dozen'];

function NewIngredientForm() {
  const router = useRouter();
  const [data, setData] = useState<NewIngredientData>({
    name: '',
    sku: '',
    category: '',
    unit: '',
    costPerUnit: '',
    stockQuantity: '',
    minimumStock: '',
    description: '',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  const updateField = useCallback((updates: Partial<NewIngredientData>) => {
    setData((prev) => ({ ...prev, ...updates }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data.name.trim()) errs.name = 'Ingredient name is required';
    if (!data.unit) errs.unit = 'Unit is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await createIngredient({
        name: data.name,
        sku: data.sku || undefined,
        category: data.category || undefined,
        unit: data.unit,
        cost_per_unit: data.costPerUnit ? Number(data.costPerUnit) : undefined,
        stock_quantity: data.stockQuantity ? Number(data.stockQuantity) : undefined,
        minimum_stock: data.minimumStock ? Number(data.minimumStock) : undefined,
        is_active: data.isActive,
      });
      showToast('success', 'Ingredient saved!');
      setTimeout(() => router.push('/production/ingredients'), 1000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save ingredient';
      showToast('error', message);
      setSaving(false);
    }
  }, [validate, data, showToast, router]);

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
            onChange={(e) => updateField({ sku: e.target.value })}
            placeholder="Auto-generated on save"
          />
          <Select
            label="Category"
            value={data.category}
            onChange={(e) => updateField({ category: e.target.value })}
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Select
            label="Unit"
            value={data.unit}
            onChange={(e) => updateField({ unit: e.target.value })}
            error={errors.unit}
          >
            <option value="">Select unit</option>
            {units.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </Select>
          <Input
            label="Cost Per Unit"
            type="number"
            step={0.01}
            min={0}
            value={data.costPerUnit}
            onChange={(e) => updateField({ costPerUnit: e.target.value })}
            placeholder="0.00"
          />
          <Input
            label="Stock Quantity"
            type="number"
            step={0.001}
            min={0}
            value={data.stockQuantity}
            onChange={(e) => updateField({ stockQuantity: e.target.value })}
            placeholder="0"
          />
          <Input
            label="Minimum Stock"
            type="number"
            step={0.001}
            min={0}
            value={data.minimumStock}
            onChange={(e) => updateField({ minimumStock: e.target.value })}
            placeholder="0"
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Description"
              value={data.description}
              onChange={(e) => updateField({ description: e.target.value })}
              placeholder="Optional description..."
              rows={3}
            />
          </div>
          <div className="sm:col-span-2">
            <Toggle
              checked={data.isActive}
              onChange={(checked) => updateField({ isActive: checked })}
              label="Active"
            />
          </div>
        </div>
        <div className="mt-8 flex items-center justify-end border-t border-border pt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? 'Saving...' : 'Save Ingredient'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NewIngredientPage() {
  return <NewIngredientForm />;
}
