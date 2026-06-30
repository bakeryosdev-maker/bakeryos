'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  Info,
  DollarSign,
  Package,
  Apple,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

interface NewProductData {
  name: string;
  description: string;
  category: string;
  tags: string;
  store: string;
  featured: boolean;
  sortOrder: number;
  sellingPrice: string;
  costPrice: string;
  gstRate: string;
  hsnCode: string;
  taxInclusive: boolean;
  unit: string;
  weight: string;
  weightUnit: string;
  sku: string;
  barcode: string;
  shelfLife: string;
  shelfLifeUnit: string;
  minOrderQty: string;
  maxOrderQty: string;
  preparationTime: string;
  calorieInfo: string;
  allergenInfo: string;
  dietaryInfo: string[];
}

const gstRates = ['0%', '5%', '12%', '18%', '28%'];
const units = ['pcs', 'kg', 'g', 'l', 'ml', 'pack', 'box', 'dozen'];
const weightUnits = ['g', 'kg', 'lb', 'oz'];
const shelfLifeUnits = ['days', 'weeks', 'months'];
const dietaryOptions = ['Vegetarian', 'Vegan', 'Gluten Free', 'Eggless', 'Dairy Free', 'Nut Free'];

const tabs = [
  { value: 'basic', label: 'Basic Info', icon: Info },
  { value: 'pricing', label: 'Pricing', icon: DollarSign },
  { value: 'inventory', label: 'Inventory', icon: Package },
  { value: 'dietary', label: 'Dietary', icon: Apple },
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

function BasicTab({
  data,
  onChange,
  errors,
  dbCategories,
  dbStores,
}: {
  data: NewProductData;
  onChange: (updates: Partial<NewProductData>) => void;
  errors: Record<string, string>;
  dbCategories: { id: string; name: string }[];
  dbStores: { slug: string; name: string }[];
}) {
  const [tagInput, setTagInput] = useState('');
  const tags = data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      const newTags = [...tags, trimmed].join(', ');
      onChange({ tags: newTags });
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter((t) => t !== tagToRemove).join(', ');
    onChange({ tags: newTags });
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Product Name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          error={errors.name}
          placeholder="Sourdough Boule"
        />
        <Select
          label="Category"
          value={data.category}
          onChange={(e) => onChange({ category: e.target.value })}
        >
          <option value="">Select category</option>
          {dbCategories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </Select>
        <div className="sm:col-span-2">
          <Textarea
            label="Description"
            value={data.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Product description..."
            rows={3}
          />
        </div>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-foreground">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="text-primary/60 hover:text-primary"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Type a tag and press Enter..."
              className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="button"
              onClick={addTag}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
            >
              Add
            </button>
          </div>
        </div>
        <Select
          label="Store"
          value={data.store}
          onChange={(e) => onChange({ store: e.target.value })}
        >
          <option value="">All Stores</option>
          {dbStores.map((s) => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </Select>
        <Input
          label="Sort Order"
          type="number"
          min={0}
          value={data.sortOrder}
          onChange={(e) => onChange({ sortOrder: parseInt(e.target.value) || 0 })}
          placeholder="0"
        />
        <div className="flex items-center rounded-lg border border-border p-4">
          <Toggle
            checked={data.featured}
            onChange={(v) => onChange({ featured: v })}
            label="Featured Product"
          />
        </div>
      </div>
    </div>
  );
}

function PricingTab({
  data,
  onChange,
  errors,
}: {
  data: NewProductData;
  onChange: (updates: Partial<NewProductData>) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Selling Price"
          type="number"
          min={0}
          step={0.01}
          value={data.sellingPrice}
          onChange={(e) => onChange({ sellingPrice: e.target.value })}
          error={errors.sellingPrice}
          placeholder="9.99"
        />
        <Input
          label="Cost Price"
          type="number"
          min={0}
          step={0.01}
          value={data.costPrice}
          onChange={(e) => onChange({ costPrice: e.target.value })}
          placeholder="4.50"
        />
        <Select
          label="GST Rate"
          value={data.gstRate}
          onChange={(e) => onChange({ gstRate: e.target.value })}
        >
          <option value="">Select GST rate</option>
          {gstRates.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
        <Input
          label="HSN/SAC Code"
          value={data.hsnCode}
          onChange={(e) => onChange({ hsnCode: e.target.value })}
          placeholder="1905"
        />
        <div className="flex items-center rounded-lg border border-border p-4">
          <Toggle
            checked={data.taxInclusive}
            onChange={(v) => onChange({ taxInclusive: v })}
            label="Tax Inclusive"
          />
        </div>
        <Select
          label="Unit"
          value={data.unit}
          onChange={(e) => onChange({ unit: e.target.value })}
        >
          <option value="">Select unit</option>
          {units.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </Select>
        <Input
          label="Weight"
          type="number"
          min={0}
          step={0.01}
          value={data.weight}
          onChange={(e) => onChange({ weight: e.target.value })}
          placeholder="500"
        />
        <Select
          label="Weight Unit"
          value={data.weightUnit}
          onChange={(e) => onChange({ weightUnit: e.target.value })}
        >
          <option value="">Select unit</option>
          {weightUnits.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </Select>
      </div>
    </div>
  );
}

function InventoryTab({
  data,
  onChange,
}: {
  data: NewProductData;
  onChange: (updates: Partial<NewProductData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="SKU"
          value={data.sku}
          onChange={(e) => onChange({ sku: e.target.value })}
          placeholder="BRD-005"
        />
        <Input
          label="Barcode"
          value={data.barcode}
          onChange={(e) => onChange({ barcode: e.target.value })}
          placeholder="890123456013"
        />
        <Input
          label="Shelf Life"
          type="number"
          min={0}
          value={data.shelfLife}
          onChange={(e) => onChange({ shelfLife: e.target.value })}
          placeholder="7"
        />
        <Select
          label="Shelf Life Unit"
          value={data.shelfLifeUnit}
          onChange={(e) => onChange({ shelfLifeUnit: e.target.value })}
        >
          <option value="">Select unit</option>
          {shelfLifeUnits.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </Select>
        <Input
          label="Min Order Qty"
          type="number"
          min={0}
          value={data.minOrderQty}
          onChange={(e) => onChange({ minOrderQty: e.target.value })}
          placeholder="1"
        />
        <Input
          label="Max Order Qty"
          type="number"
          min={0}
          value={data.maxOrderQty}
          onChange={(e) => onChange({ maxOrderQty: e.target.value })}
          placeholder="100"
        />
        <Input
          label="Preparation Time (minutes)"
          type="number"
          min={0}
          value={data.preparationTime}
          onChange={(e) => onChange({ preparationTime: e.target.value })}
          placeholder="30"
        />
      </div>
    </div>
  );
}

function DietaryTab({
  data,
  onChange,
}: {
  data: NewProductData;
  onChange: (updates: Partial<NewProductData>) => void;
}) {
  const toggleDietary = (option: string) => {
    const current = data.dietaryInfo;
    const updated = current.includes(option)
      ? current.filter((d) => d !== option)
      : [...current, option];
    onChange({ dietaryInfo: updated });
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Calorie Info"
          value={data.calorieInfo}
          onChange={(e) => onChange({ calorieInfo: e.target.value })}
          placeholder="250 kcal per serving"
        />
        <div className="sm:col-span-2">
          <Textarea
            label="Allergen Info"
            value={data.allergenInfo}
            onChange={(e) => onChange({ allergenInfo: e.target.value })}
            placeholder="Contains: Wheat, Milk, Eggs, Soy, Tree Nuts"
            rows={3}
          />
        </div>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-foreground">Dietary Info</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {dietaryOptions.map((option) => (
              <label
                key={option}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors',
                  data.dietaryInfo.includes(option)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/50',
                )}
              >
                <div
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded border transition-colors',
                    data.dietaryInfo.includes(option)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input',
                  )}
                >
                  {data.dietaryInfo.includes(option) && (
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-foreground">{option}</span>
                <input
                  type="checkbox"
                  checked={data.dietaryInfo.includes(option)}
                  onChange={() => toggleDietary(option)}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function NewProductForm() {
  const router = useRouter();
  const [data, setData] = useState<NewProductData>({
    name: '',
    description: '',
    category: '',
    tags: '',
    store: '',
    featured: false,
    sortOrder: 0,
    sellingPrice: '',
    costPrice: '',
    gstRate: '',
    hsnCode: '',
    taxInclusive: false,
    unit: '',
    weight: '',
    weightUnit: '',
    sku: '',
    barcode: '',
    shelfLife: '',
    shelfLifeUnit: '',
    minOrderQty: '1',
    maxOrderQty: '',
    preparationTime: '',
    calorieInfo: '',
    allergenInfo: '',
    dietaryInfo: [],
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dbCategories, setDbCategories] = useState<{ id: string; name: string }[]>([]);
  const [dbStores, setDbStores] = useState<{ slug: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase.from('categories').select('id, name').is('deleted_at', null).order('name'),
      supabase.from('stores').select('id, name, slug').is('deleted_at', null).order('name'),
    ]).then(([catRes, storeRes]) => {
      setDbCategories(catRes.data ?? []);
      setDbStores(storeRes.data ?? []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const updateField = useCallback((updates: Partial<NewProductData>) => {
    setData((prev) => ({ ...prev, ...updates }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data.name.trim()) errs.name = 'Product name is required';
    if (!data.sellingPrice || parseFloat(data.sellingPrice) <= 0) errs.sellingPrice = 'Selling price is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

      // Look up category_id by name
      let categoryId: string | null = null;
      if (data.category) {
        const { data: catRow } = await supabase
          .from('categories')
          .select('id')
          .eq('name', data.category)
          .limit(1)
          .single();
        categoryId = catRow?.id ?? null;
      }

      // Look up store_id by slug
      let storeId: string | null = null;
      if (data.store) {
        const { data: storeRow } = await supabase
          .from('stores')
          .select('id')
          .eq('slug', data.store)
          .limit(1)
          .single();
        storeId = storeRow?.id ?? null;
      }

      if (!storeId) {
        showToast('error', 'Please select a valid store');
        setSaving(false);
        return;
      }

      const tagsArray = data.tags
        ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

      const { data: product, error } = await supabase
        .from('products')
        .insert({
          name: data.name,
          slug,
          description: data.description || null,
          store_id: storeId,
          category_id: categoryId,
          price: parseFloat(data.sellingPrice) || 0,
          cost: parseFloat(data.costPrice) || null,
          is_featured: data.featured,
          sort_order: data.sortOrder,
          sku: data.sku || null,
          barcode: data.barcode || null,
          gst_rate: parseFloat(data.gstRate) || 0,
          hsn_code: data.hsnCode || null,
          tax_inclusive: data.taxInclusive,
          unit: data.unit || 'pcs',
          weight: parseFloat(data.weight) || null,
          weight_unit: data.weightUnit || 'g',
          shelf_life_days: parseInt(data.shelfLife) || null,
          min_order_qty: parseInt(data.minOrderQty) || 1,
          max_order_qty: parseInt(data.maxOrderQty) || null,
          preparation_time: parseInt(data.preparationTime) || null,
          calorie_info: data.calorieInfo || null,
          allergen_info: data.allergenInfo || null,
          dietary_info: data.dietaryInfo.length > 0 ? data.dietaryInfo : null,
          tags: tagsArray.length > 0 ? tagsArray : null,
          is_active: true,
        })
        .select('id')
        .single();

      if (error) throw error;

      showToast('success', 'Product created successfully!');
      router.push('/products');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to create product');
    } finally {
      setSaving(false);
    }
  }, [validate, data, showToast, router]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-20 rounded bg-muted" />
              <div className="h-10 w-full rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <Tabs defaultValue="basic">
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
          <TabPanel value="basic">
            <BasicTab data={data} onChange={updateField} errors={errors} dbCategories={dbCategories} dbStores={dbStores} />
          </TabPanel>
          <TabPanel value="pricing">
            <PricingTab data={data} onChange={updateField} errors={errors} />
          </TabPanel>
          <TabPanel value="inventory">
            <InventoryTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="dietary">
            <DietaryTab data={data} onChange={updateField} />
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
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default function NewProductPage() {
  return <NewProductForm />;
}
