'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  Info,
  ListOrdered,
  Plus,
  Trash2,
  Package,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

interface Product {
  id: string;
  name: string;
  description: string | null;
  weight: number | null;
  weight_unit: string | null;
  unit: string | null;
  preparation_time: number | null;
}

interface MasterIngredient {
  id: string;
  name: string;
  category: string;
  unit: string;
  code: string;
}

interface Ingredient {
  ingredient_id: string;
  ingredient_name: string;
  quantity: string;
  unit: string;
  wastage: string;
}

interface NewRecipeData {
  name: string;
  product_id: string;
  description: string;
  yield_quantity: string;
  yield_unit: string;
  prep_time: string;
  cook_time: string;
  is_active: boolean;
  ingredients: Ingredient[];
}

const yieldUnitOptions = [
  { value: 'unit', label: 'Unit' },
  { value: 'kg', label: 'kg' },
  { value: 'g', label: 'g' },
  { value: 'l', label: 'L' },
  { value: 'pcs', label: 'Pieces' },
  { value: 'dozen', label: 'Dozen' },
  { value: 'loaf', label: 'Loaf' },
  { value: 'tray', label: 'Tray' },
];

const ingredientUnitOptions = [
  { value: 'g', label: 'g' },
  { value: 'kg', label: 'kg' },
  { value: 'ml', label: 'ml' },
  { value: 'l', label: 'L' },
  { value: 'pcs', label: 'Pieces' },
  { value: 'dozen', label: 'Dozen' },
  { value: 'tsp', label: 'tsp' },
  { value: 'tbsp', label: 'tbsp' },
  { value: 'cup', label: 'Cup' },
];

const tabs = [
  { value: 'details', label: 'Details', icon: Info },
  { value: 'ingredients', label: 'Ingredients', icon: ListOrdered },
];

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <div key={t.value} className="h-10 w-24 rounded-t bg-muted" />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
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

function DetailsTab({
  data,
  onChange,
  errors,
  products,
  onSelectProduct,
}: {
  data: NewRecipeData;
  onChange: (updates: Partial<NewRecipeData>) => void;
  errors: Record<string, string>;
  products: Product[];
  onSelectProduct: (productId: string) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Recipe Name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          error={errors.name}
          placeholder="Honey Cake Recipe"
        />
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Product</label>
          <select
            value={data.product_id}
            onChange={(e) => {
              onChange({ product_id: e.target.value });
              onSelectProduct(e.target.value);
            }}
            className={cn(
              'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground',
              'placeholder:text-muted-foreground transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
            )}
          >
            <option value="">Select product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {errors.product_id && <p className="text-xs text-destructive">{errors.product_id}</p>}
        </div>
        <div className="sm:col-span-2">
          <Textarea
            label="Description"
            value={data.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Describe the recipe..."
            rows={3}
          />
        </div>
        <Input
          label="Yield Quantity"
          type="number"
          min={0}
          value={data.yield_quantity}
          onChange={(e) => onChange({ yield_quantity: e.target.value })}
          placeholder="1"
        />
        <Select
          label="Yield Unit"
          value={data.yield_unit}
          onChange={(e) => onChange({ yield_unit: e.target.value })}
        >
          <option value="">Select unit</option>
          {yieldUnitOptions.map((u) => (
            <option key={u.value} value={u.value}>{u.label}</option>
          ))}
        </Select>
        <div className="w-full">
          <label className="mb-1.5 block text-sm font-medium text-foreground">Prep Time</label>
          <div className="flex items-center gap-0">
            <input
              type="number"
              min={0}
              value={data.prep_time}
              onChange={(e) => onChange({ prep_time: e.target.value })}
              placeholder="30"
              className={cn(
                'flex h-10 w-full rounded-l-lg border border-input bg-background px-3 py-2 text-sm text-foreground',
                'placeholder:text-muted-foreground transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
              )}
            />
            <span className="inline-flex h-10 items-center rounded-r-lg border border-l-0 border-input bg-muted px-3 text-sm text-muted-foreground">
              min
            </span>
          </div>
        </div>
        <div className="w-full">
          <label className="mb-1.5 block text-sm font-medium text-foreground">Cook Time</label>
          <div className="flex items-center gap-0">
            <input
              type="number"
              min={0}
              value={data.cook_time}
              onChange={(e) => onChange({ cook_time: e.target.value })}
              placeholder="45"
              className={cn(
                'flex h-10 w-full rounded-l-lg border border-input bg-background px-3 py-2 text-sm text-foreground',
                'placeholder:text-muted-foreground transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
              )}
            />
            <span className="inline-flex h-10 items-center rounded-r-lg border border-l-0 border-input bg-muted px-3 text-sm text-muted-foreground">
              min
            </span>
          </div>
        </div>
        <div className="flex items-start pt-6">
          <Toggle
            checked={data.is_active}
            onChange={(v) => onChange({ is_active: v })}
            label="Active"
          />
        </div>
      </div>
    </div>
  );
}

function IngredientsTab({
  data,
  onChange,
  masterIngredients,
}: {
  data: NewRecipeData;
  onChange: (updates: Partial<NewRecipeData>) => void;
  masterIngredients: MasterIngredient[];
}) {
  const categories = [...new Set(masterIngredients.map((i) => i.category))].sort();

  const addIngredient = () => {
    onChange({
      ingredients: [
        ...data.ingredients,
        { ingredient_id: '', ingredient_name: '', quantity: '', unit: 'g', wastage: '0' },
      ],
    });
  };

  const updateIngredient = (index: number, updates: Partial<Ingredient>) => {
    const updated = data.ingredients.map((ing, i) =>
      i === index ? { ...ing, ...updates } : ing,
    );
    onChange({ ingredients: updated });
  };

  const removeIngredient = (index: number) => {
    onChange({
      ingredients: data.ingredients.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Recipe Ingredients</h3>
        <button
          type="button"
          onClick={addIngredient}
          className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Ingredient
        </button>
      </div>

      {data.ingredients.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Ingredient</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Qty</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Unit</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Wastage %</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.ingredients.map((ingredient, index) => (
                <tr key={index} className="hover:bg-muted/30">
                  <td className="px-3 py-2">
                    <select
                      value={ingredient.ingredient_id}
                      onChange={(e) => {
                        const selected = masterIngredients.find((m) => m.id === e.target.value);
                        if (selected) {
                          updateIngredient(index, {
                            ingredient_id: selected.id,
                            ingredient_name: selected.name,
                            unit: selected.unit?.toLowerCase() || 'g',
                          });
                        }
                      }}
                      className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Select ingredient</option>
                      {categories.map((cat) => (
                        <optgroup key={cat} label={cat}>
                          {masterIngredients
                            .filter((m) => m.category === cat)
                            .map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.name} ({opt.code})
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
                      step="any"
                      value={ingredient.quantity}
                      onChange={(e) => updateIngredient(index, { quantity: e.target.value })}
                      placeholder="0"
                      className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={ingredient.unit}
                      onChange={(e) => updateIngredient(index, { unit: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {ingredientUnitOptions.map((u) => (
                        <option key={u.value} value={u.value}>{u.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="any"
                      value={ingredient.wastage}
                      onChange={(e) => updateIngredient(index, { wastage: e.target.value })}
                      placeholder="0"
                      className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeIngredient(index)}
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border py-10 text-center">
          <Package className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">No ingredients added yet.</p>
          <p className="text-xs text-muted-foreground">Click &quot;Add Ingredient&quot; or select a product above to auto-fill.</p>
        </div>
      )}
    </div>
  );
}

async function ensureIngredients(supabase: ReturnType<typeof createClient>, orgId: string, masterIngs: MasterIngredient[]) {
  const { data: existing } = await supabase
    .from('ingredients')
    .select('id, name')
    .eq('organization_id', orgId);

  const existingMap = new Map<string, string>();
  for (const ing of existing ?? []) existingMap.set(ing.name, ing.id);

  const toInsert = masterIngs
    .filter((m) => !existingMap.has(m.name))
    .map((m) => ({
      organization_id: orgId,
      name: m.name,
      sku: m.code,
      category: m.category,
      unit: m.unit,
      cost_per_unit: 0,
      is_active: true,
    }));

  if (toInsert.length > 0) {
    const { data: inserted } = await supabase
      .from('ingredients')
      .insert(toInsert)
      .select('id, name');
    for (const ing of inserted ?? []) existingMap.set(ing.name, ing.id);
  }

  return existingMap;
}

function NewRecipeForm() {
  const router = useRouter();
  const [data, setData] = useState<NewRecipeData>({
    name: '',
    product_id: '',
    description: '',
    yield_quantity: '',
    yield_unit: '',
    prep_time: '',
    cook_time: '',
    is_active: true,
    ingredients: [],
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [masterIngredients, setMasterIngredients] = useState<MasterIngredient[]>([]);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  useEffect(() => {
    const supabase = createClient();
    async function load() {
      let { data: org } = await supabase
        .from('organizations')
        .select('id')
        .limit(1)
        .single();

      if (!org) {
        const { data: newOrg } = await supabase
          .from('organizations')
          .insert({ name: 'Sweet Delights Bakery', slug: 'sweet-delights-bakery', is_active: true })
          .select('id')
          .single();
        org = newOrg;
      }

      if (org) setOrgId(org.id);

      const [{ data: prods }, { data: masterIngs }] = await Promise.all([
        supabase
          .from('products')
          .select('id, name, description, weight, weight_unit, unit, preparation_time')
          .is('deleted_at', null)
          .order('name'),
        supabase
          .from('master_inventory_items')
          .select('id, name, category, unit, code')
          .is('deleted_at', null)
          .order('category'),
      ]);
      setProducts(prods ?? []);
      setMasterIngredients(masterIngs ?? []);
      setLoading(false);
    }
    load();
  }, []);

  const updateField = useCallback((updates: Partial<NewRecipeData>) => {
    setData((prev) => ({ ...prev, ...updates }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const handleSelectProduct = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;

      setData((prev) => ({
        ...prev,
        name: prev.name || product.name + ' Recipe',
        description: prev.description || product.description || '',
        yield_quantity: prev.yield_quantity || (product.weight ? String(product.weight) : '1'),
        yield_unit: prev.yield_unit || (product.unit?.toLowerCase() === 'pcs' ? 'pcs' : 'unit'),
        prep_time: prev.prep_time || (product.preparation_time ? String(product.preparation_time) : ''),
      }));
    },
    [products],
  );

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data.name.trim()) errs.name = 'Recipe name is required';
    if (!data.product_id) errs.product_id = 'Please select a product';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const supabase = createClient();
      if (!orgId) throw new Error('Organization not found');

      const { data: recipe, error: recipeError } = await supabase
        .from('recipes')
        .insert({
          organization_id: orgId,
          name: data.name,
          product_id: data.product_id,
          description: data.description || null,
          yield_quantity: parseFloat(data.yield_quantity) || 1,
          yield_unit: data.yield_unit || 'unit',
          prep_time: parseInt(data.prep_time) || null,
          cook_time: parseInt(data.cook_time) || null,
          is_active: data.is_active,
        })
        .select('id')
        .single();

      if (recipeError) throw recipeError;

      if (data.ingredients.length > 0) {
        const ingredientNameMap = await ensureIngredients(supabase, orgId, masterIngredients);

        const recipeIngredientRows = data.ingredients
          .filter((ing) => ing.ingredient_id && ing.quantity)
          .map((ing, idx) => ({
            recipe_id: recipe.id,
            ingredient_id: ingredientNameMap.get(ing.ingredient_name) || ing.ingredient_id,
            quantity: parseFloat(ing.quantity) || 0,
            unit: ing.unit,
            wastage_percentage: parseFloat(ing.wastage) || 0,
            sort_order: idx,
          }));

        if (recipeIngredientRows.length > 0) {
          const { error: riError } = await supabase
            .from('recipe_ingredients')
            .insert(recipeIngredientRows);
          if (riError) throw riError;
        }
      }

      showToast('success', 'Recipe created successfully!');
      router.push('/production/recipes');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to create recipe');
    } finally {
      setSaving(false);
    }
  }, [validate, data, orgId, masterIngredients, showToast, router]);

  if (loading) return <Skeleton />;

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <Tabs defaultValue="details">
        <div className="border-b border-border px-6 pt-4">
          <TabList>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Tab key={tab.value} value={tab.value}>
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </span>
                </Tab>
              );
            })}
          </TabList>
        </div>

        <div className="p-6">
          <TabPanel value="details">
            <DetailsTab
              data={data}
              onChange={updateField}
              errors={errors}
              products={products}
              onSelectProduct={handleSelectProduct}
            />
          </TabPanel>
          <TabPanel value="ingredients">
            <IngredientsTab
              data={data}
              onChange={updateField}
              masterIngredients={masterIngredients}
            />
          </TabPanel>

          <div className="mt-8 flex items-center justify-end border-t border-border pt-6">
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
              {saving ? 'Saving...' : 'Save Recipe'}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default function NewRecipePage() {
  return <NewRecipeForm />;
}
