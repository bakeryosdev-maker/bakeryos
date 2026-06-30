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
  Image,
  Plus,
  Trash2,
  ChevronLeft,
  Star,
  GripVertical,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

interface Variant {
  id: string;
  name: string;
  sku: string;
  priceAdjustment: number;
  costAdjustment: number;
}

interface ProductImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
}

interface ProductData {
  id: string;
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
  variants: Variant[];
  images: ProductImage[];
  servingSize: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  sugar: string;
  sodium: string;
  cholesterol: string;
}

const gstRates = ['0%', '5%', '12%', '18%', '28%'];
const units = ['pcs', 'kg', 'g', 'l', 'ml', 'pack', 'box', 'dozen'];
const weightUnits = ['g', 'kg', 'lb', 'oz'];
const shelfLifeUnits = ['days', 'weeks', 'months'];
const dietaryOptions = ['Vegetarian', 'Vegan', 'Gluten Free', 'Eggless', 'Dairy Free', 'Nut Free'];

const tabs = [
  { value: 'basic', label: 'Basic', icon: Info },
  { value: 'pricing', label: 'Pricing', icon: DollarSign },
  { value: 'images', label: 'Images', icon: Image },
  { value: 'inventory', label: 'Inventory', icon: Package },
  { value: 'dietary', label: 'Dietary', icon: Apple },
];



async function fetchProduct(id: string): Promise<ProductData | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(id, name), store:stores(id, name, slug), variants:product_variants(*), images:product_images(*)')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error || !data) return null;

  const cat = Array.isArray(data.category) ? data.category[0] : data.category;
  const sto = Array.isArray(data.store) ? data.store[0] : data.store;

  return {
    id: data.id,
    name: data.name ?? '',
    description: data.description ?? '',
    category: cat?.name ?? '',
    tags: Array.isArray(data.tags) ? data.tags.join(', ') : (data.tags ?? ''),
    store: sto?.slug ?? '',
    featured: data.is_featured ?? false,
    sortOrder: data.sort_order ?? 0,
    sellingPrice: String(data.price ?? ''),
    costPrice: String(data.cost ?? ''),
    gstRate: data.gst_rate != null ? `${data.gst_rate}%` : '',
    hsnCode: data.hsn_code ?? '',
    taxInclusive: data.tax_inclusive ?? false,
    unit: data.unit ?? 'pcs',
    weight: data.weight != null ? String(data.weight) : '',
    weightUnit: data.weight_unit ?? 'g',
    sku: data.sku ?? '',
    barcode: data.barcode ?? '',
    shelfLife: data.shelf_life_days != null ? String(data.shelf_life_days) : '',
    shelfLifeUnit: 'days',
    minOrderQty: data.min_order_qty != null ? String(data.min_order_qty) : '1',
    maxOrderQty: data.max_order_qty != null ? String(data.max_order_qty) : '',
    preparationTime: data.preparation_time != null ? String(data.preparation_time) : '',
    calorieInfo: data.calorie_info ?? '',
    allergenInfo: data.allergen_info ?? '',
    dietaryInfo: Array.isArray(data.dietary_info) ? data.dietary_info : [],
    variants: (data.variants ?? []).map((v: Record<string, unknown>) => ({
      id: v.id as string,
      name: (v.name as string) ?? '',
      sku: (v.sku as string) ?? '',
      priceAdjustment: Number(v.price_adjustment ?? 0),
      costAdjustment: Number(v.cost_adjustment ?? 0),
    })),
    images: (data.images ?? []).map((img: Record<string, unknown>) => ({
      id: img.id as string,
      url: (img.url as string) ?? '',
      alt: (img.alt_text as string) ?? '',
      isPrimary: (img.is_primary as boolean) ?? false,
    })),
    servingSize: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    sugar: '',
    sodium: '',
    cholesterol: '',
  };
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <div key={t.value} className="h-10 w-20 rounded-t bg-muted" />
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
  data: ProductData;
  onChange: (updates: Partial<ProductData>) => void;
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
  data: ProductData;
  onChange: (updates: Partial<ProductData>) => void;
  errors: Record<string, string>;
}) {
  const addVariant = () => {
    const newVariant: Variant = {
      id: crypto.randomUUID(),
      name: '',
      sku: '',
      priceAdjustment: 0,
      costAdjustment: 0,
    };
    onChange({ variants: [...data.variants, newVariant] });
  };

  const removeVariant = (id: string) => {
    onChange({ variants: data.variants.filter((v) => v.id !== id) });
  };

  const updateVariant = (id: string, updates: Partial<Variant>) => {
    onChange({
      variants: data.variants.map((v) => (v.id === id ? { ...v, ...updates } : v)),
    });
  };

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
      </div>

      <div className="border-t border-border pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Variants</h3>
          <button
            type="button"
            onClick={addVariant}
            className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Variant
          </button>
        </div>
        {data.variants.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Name</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">SKU</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Price Adj.</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Cost Adj.</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.variants.map((variant) => (
                  <tr key={variant.id} className="hover:bg-muted/30">
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={variant.name}
                        onChange={(e) => updateVariant(variant.id, { name: e.target.value })}
                        placeholder="Variant name"
                        className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={variant.sku}
                        onChange={(e) => updateVariant(variant.id, { sku: e.target.value })}
                        placeholder="SKU"
                        className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        step={0.01}
                        value={variant.priceAdjustment}
                        onChange={(e) => updateVariant(variant.id, { priceAdjustment: parseFloat(e.target.value) || 0 })}
                        className="w-20 rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        step={0.01}
                        value={variant.costAdjustment}
                        onChange={(e) => updateVariant(variant.id, { costAdjustment: parseFloat(e.target.value) || 0 })}
                        className="w-20 rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeVariant(variant.id)}
                        className="inline-flex items-center gap-1 rounded p-1 text-muted-foreground transition-colors hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No variants added yet.</p>
        )}
      </div>
    </div>
  );
}

function ImagesTab({
  data,
  onChange,
}: {
  data: ProductData;
  onChange: (updates: Partial<ProductData>) => void;
}) {
  const setPrimary = (id: string) => {
    onChange({
      images: data.images.map((img) => ({
        ...img,
        isPrimary: img.id === id,
      })),
    });
  };

  const removeImage = (id: string) => {
    onChange({ images: data.images.filter((img) => img.id !== id) });
  };

  const addImage = () => {
    const newImage: ProductImage = {
      id: crypto.randomUUID(),
      url: '',
      alt: 'New image',
      isPrimary: data.images.length === 0,
    };
    onChange({ images: [...data.images, newImage] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Image Gallery</h3>
        <button
          type="button"
          onClick={addImage}
          className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Image
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {data.images.map((image) => (
          <div
            key={image.id}
            className={cn(
              'group relative rounded-lg border-2 p-2 transition-colors',
              image.isPrimary
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-muted-foreground/50',
            )}
          >
            <div className="flex aspect-square items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Image className="h-8 w-8" />
            </div>
            {image.isPrimary && (
              <div className="absolute left-3 top-3 rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
                Primary
              </div>
            )}
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPrimary(image.id)}
                className={cn(
                  'rounded p-1 transition-colors',
                  image.isPrimary
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary',
                )}
                title="Set as primary"
              >
                <Star className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => removeImage(image.id)}
                className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive"
                title="Remove image"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-1 flex items-center justify-center text-muted-foreground">
              <GripVertical className="h-4 w-4" />
              <span className="text-[10px]">Drag to reorder</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InventoryTab({
  data,
  onChange,
}: {
  data: ProductData;
  onChange: (updates: Partial<ProductData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="SKU"
          value={data.sku}
          onChange={(e) => onChange({ sku: e.target.value })}
          placeholder="BRD-001"
        />
        <Input
          label="Barcode"
          value={data.barcode}
          onChange={(e) => onChange({ barcode: e.target.value })}
          placeholder="890123456001"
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

      <div className="border-t border-border pt-6">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Nutrition Information</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Serving Size"
            value={data.servingSize}
            onChange={(e) => onChange({ servingSize: e.target.value })}
            placeholder="1 slice (60g)"
          />
          <Input
            label="Calories"
            value={data.calories}
            onChange={(e) => onChange({ calories: e.target.value })}
            placeholder="150"
          />
          <Input
            label="Protein"
            value={data.protein}
            onChange={(e) => onChange({ protein: e.target.value })}
            placeholder="5g"
          />
          <Input
            label="Carbs"
            value={data.carbs}
            onChange={(e) => onChange({ carbs: e.target.value })}
            placeholder="30g"
          />
          <Input
            label="Fat"
            value={data.fat}
            onChange={(e) => onChange({ fat: e.target.value })}
            placeholder="0.5g"
          />
          <Input
            label="Fiber"
            value={data.fiber}
            onChange={(e) => onChange({ fiber: e.target.value })}
            placeholder="2g"
          />
          <Input
            label="Sugar"
            value={data.sugar}
            onChange={(e) => onChange({ sugar: e.target.value })}
            placeholder="1g"
          />
          <Input
            label="Sodium"
            value={data.sodium}
            onChange={(e) => onChange({ sodium: e.target.value })}
            placeholder="300mg"
          />
          <Input
            label="Cholesterol"
            value={data.cholesterol}
            onChange={(e) => onChange({ cholesterol: e.target.value })}
            placeholder="0mg"
          />
        </div>
      </div>
    </div>
  );
}

function DietaryTab({
  data,
  onChange,
}: {
  data: ProductData;
  onChange: (updates: Partial<ProductData>) => void;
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

function EditProductForm({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dbCategories, setDbCategories] = useState<{ id: string; name: string }[]>([]);
  const [dbStores, setDbStores] = useState<{ slug: string; name: string }[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    Promise.all([
      fetchProduct(id),
      supabase.from('categories').select('id, name').is('deleted_at', null).order('name'),
      supabase.from('stores').select('id, name, slug').is('deleted_at', null).order('name'),
    ])
      .then(([product, catRes, storeRes]) => {
        if (!cancelled) {
          setData(product);
          setDbCategories(catRes.data ?? []);
          setDbStores(storeRes.data ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  const updateField = useCallback((updates: Partial<ProductData>) => {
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
    if (!data.name.trim()) errs.name = 'Product name is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate() || !data) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const categoryRow = data.category
        ? (await supabase.from('categories').select('id').eq('name', data.category).limit(1)).data?.[0]
        : null;

      const { error } = await supabase
        .from('products')
        .update({
          name: data.name,
          description: data.description,
          category_id: categoryRow?.id ?? null,
          price: parseFloat(data.sellingPrice) || 0,
          cost: parseFloat(data.costPrice) || 0,
          is_featured: data.featured,
          sort_order: data.sortOrder,
          sku: data.sku || null,
          barcode: data.barcode || null,
          gst_rate: parseFloat(data.gstRate) || 0,
          hsn_code: data.hsnCode || null,
          tax_inclusive: data.taxInclusive,
          unit: data.unit,
          weight: parseFloat(data.weight) || null,
          weight_unit: data.weightUnit,
          shelf_life_days: parseInt(data.shelfLife) || null,
          min_order_qty: parseInt(data.minOrderQty) || 1,
          max_order_qty: parseInt(data.maxOrderQty) || null,
          preparation_time: parseInt(data.preparationTime) || null,
          calorie_info: data.calorieInfo || null,
          allergen_info: data.allergenInfo || null,
          dietary_info: data.dietaryInfo.length > 0 ? data.dietaryInfo : null,
          tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : null,
        })
        .eq('id', data.id);

      if (error) throw error;

      // Upsert variants
      for (const v of data.variants) {
        await supabase.from('product_variants').upsert({
          id: v.id,
          product_id: data.id,
          name: v.name,
          sku: v.sku || null,
          price_adjustment: v.priceAdjustment,
          cost_adjustment: v.costAdjustment,
        });
      }

      showToast('success', 'Product saved successfully!');
      router.refresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  }, [validate, data, showToast, router]);

  if (loading) return <Skeleton />;
  if (!data) {
    return (
      <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
        <Package className="mx-auto h-10 w-10 text-muted-foreground" />
        <h3 className="mt-3 text-sm font-semibold text-foreground">Product not found</h3>
        <p className="mt-1 text-sm text-muted-foreground">This product may have been deleted or the link is invalid.</p>
        <Link href="/products" className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline">
          <ChevronLeft className="h-4 w-4" /> Back to Products
        </Link>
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
          <TabPanel value="images">
            <ImagesTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="inventory">
            <InventoryTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="dietary">
            <DietaryTab data={data} onChange={updateField} />
          </TabPanel>

          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Products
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

export default function EditProductPage({ params }: { params: { id: string } }) {
  return <EditProductForm id={params.id}  />;
}
