'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Save,
  Loader2,
  Info,
  ListOrdered,
  ChevronLeft,
  Plus,
  Trash2,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';

interface Ingredient {
  ingredientName: string;
  quantity: string;
  unit: string;
  wastage: string;
}

interface RecipeData {
  id: string;
  recipeCode: string;
  name: string;
  productName: string;
  description: string;
  yieldQuantity: string;
  yieldUnit: string;
  prepTime: string;
  cookTime: string;
  isActive: boolean;
  ingredients: Ingredient[];
}

const productOptions = [
  'Sourdough Loaf',
  'Butter Croissant',
  'Chocolate Cake',
  'Baguette',
  'Whole Wheat Bread',
  'Focaccia',
  'Cinnamon Roll',
  'Brioche Bun',
];

const yieldUnitOptions = [
  { value: 'unit', label: 'Unit' },
  { value: 'kg', label: 'kg' },
  { value: 'l', label: 'L' },
  { value: 'pcs', label: 'Pieces' },
  { value: 'dozen', label: 'Dozen' },
];

const ingredientOptions = [
  'All-Purpose Flour',
  'Bread Flour',
  'Sugar',
  'Butter',
  'Eggs',
  'Milk',
  'Baking Powder',
  'Salt',
  'Yeast',
  'Vanilla Extract',
];

const ingredientUnitOptions = [
  { value: 'g', label: 'g' },
  { value: 'kg', label: 'kg' },
  { value: 'ml', label: 'ml' },
  { value: 'l', label: 'L' },
  { value: 'pcs', label: 'Pieces' },
  { value: 'dozen', label: 'Dozen' },
];

const tabs = [
  { value: 'details', label: 'Details', icon: Info },
  { value: 'ingredients', label: 'Ingredients', icon: ListOrdered },
];

const mockRecipes: Record<string, RecipeData> = {
  '1': {
    id: '1',
    recipeCode: 'RCP-26-00001',
    name: 'Sourdough Bread',
    productName: 'Sourdough Loaf',
    yieldQuantity: '1',
    yieldUnit: 'unit',
    prepTime: '120',
    cookTime: '45',
    isActive: true,
    description: 'Classic artisan sourdough bread recipe with a crispy crust and soft crumb.',
    ingredients: [
      { ingredientName: 'All-Purpose Flour', quantity: '500', unit: 'g', wastage: '2' },
      { ingredientName: 'Salt', quantity: '10', unit: 'g', wastage: '1' },
      { ingredientName: 'Yeast', quantity: '5', unit: 'g', wastage: '2' },
      { ingredientName: 'Milk', quantity: '300', unit: 'ml', wastage: '5' },
    ],
  },
  '2': {
    id: '2',
    recipeCode: 'RCP-26-00002',
    name: 'Butter Croissants',
    productName: 'Butter Croissant',
    yieldQuantity: '12',
    yieldUnit: 'pcs',
    prepTime: '180',
    cookTime: '20',
    isActive: true,
    description: 'Flaky, buttery French-style croissants with multiple layers.',
    ingredients: [
      { ingredientName: 'Bread Flour', quantity: '500', unit: 'g', wastage: '2' },
      { ingredientName: 'Butter', quantity: '250', unit: 'g', wastage: '3' },
      { ingredientName: 'Milk', quantity: '200', unit: 'ml', wastage: '2' },
      { ingredientName: 'Yeast', quantity: '10', unit: 'g', wastage: '2' },
      { ingredientName: 'Salt', quantity: '5', unit: 'g', wastage: '1' },
      { ingredientName: 'Sugar', quantity: '50', unit: 'g', wastage: '2' },
    ],
  },
  '3': {
    id: '3',
    recipeCode: 'RCP-26-00003',
    name: 'Chocolate Cake',
    productName: 'Chocolate Cake',
    yieldQuantity: '1',
    yieldUnit: 'unit',
    prepTime: '30',
    cookTime: '45',
    isActive: true,
    description: 'Rich and moist chocolate cake with a smooth buttercream frosting.',
    ingredients: [
      { ingredientName: 'All-Purpose Flour', quantity: '250', unit: 'g', wastage: '2' },
      { ingredientName: 'Sugar', quantity: '200', unit: 'g', wastage: '2' },
      { ingredientName: 'Butter', quantity: '100', unit: 'g', wastage: '3' },
      { ingredientName: 'Eggs', quantity: '4', unit: 'pcs', wastage: '5' },
      { ingredientName: 'Baking Powder', quantity: '10', unit: 'g', wastage: '2' },
      { ingredientName: 'Vanilla Extract', quantity: '5', unit: 'ml', wastage: '1' },
      { ingredientName: 'Milk', quantity: '120', unit: 'ml', wastage: '2' },
    ],
  },
};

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
}: {
  data: RecipeData;
  onChange: (updates: Partial<RecipeData>) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Recipe Code"
          value={data.recipeCode}
          readOnly
          className="bg-muted/50"
        />
        <div className="flex items-start pt-6">
          <Toggle
            checked={data.isActive}
            onChange={(v) => onChange({ isActive: v })}
            label="Active"
          />
        </div>
        <Input
          label="Recipe Name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          error={errors.name}
          placeholder="Sourdough Bread"
        />
        <Select
          label="Product"
          value={data.productName}
          onChange={(e) => onChange({ productName: e.target.value })}
        >
          <option value="">Select product</option>
          {productOptions.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </Select>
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
          value={data.yieldQuantity}
          onChange={(e) => onChange({ yieldQuantity: e.target.value })}
          placeholder="1"
        />
        <Select
          label="Yield Unit"
          value={data.yieldUnit}
          onChange={(e) => onChange({ yieldUnit: e.target.value })}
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
              value={data.prepTime}
              onChange={(e) => onChange({ prepTime: e.target.value })}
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
              value={data.cookTime}
              onChange={(e) => onChange({ cookTime: e.target.value })}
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
      </div>
    </div>
  );
}

function IngredientsTab({
  data,
  onChange,
}: {
  data: RecipeData;
  onChange: (updates: Partial<RecipeData>) => void;
}) {
  const addIngredient = () => {
    onChange({
      ingredients: [
        ...data.ingredients,
        { ingredientName: '', quantity: '', unit: 'g', wastage: '0' },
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
                <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Quantity</th>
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
                      value={ingredient.ingredientName}
                      onChange={(e) => updateIngredient(index, { ingredientName: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Select ingredient</option>
                      {ingredientOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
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
          <p className="text-sm text-muted-foreground">No ingredients added yet. Click &quot;Add Ingredient&quot; to start.</p>
        </div>
      )}
    </div>
  );
}

function EditRecipeForm({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<RecipeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(mockRecipes[id] || null);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [id]);

  const updateField = useCallback((updates: Partial<RecipeData>) => {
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
    if (!data.name.trim()) errs.name = 'Recipe name is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Recipe saved!');
    }, 1000);
  }, [validate, showToast]);

  if (loading) return <Skeleton />;
  if (!data) return null;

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
            <DetailsTab data={data} onChange={updateField} errors={errors} />
          </TabPanel>
          <TabPanel value="ingredients">
            <IngredientsTab data={data} onChange={updateField} />
          </TabPanel>

          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <Link
              href="/production/recipes"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Recipes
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
      </Tabs>
    </div>
  );
}

export default function EditRecipePage({ params }: { params: { id: string } }) {
  return <EditRecipeForm id={params.id}  />;
}
