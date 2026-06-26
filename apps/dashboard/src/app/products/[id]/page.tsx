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

const categories = ['Bread', 'Pastry', 'Cake', 'Cookie', 'Beverage', 'Other'];
const stores = [
  { value: 'downtown-bakery', label: 'Downtown Bakery' },
  { value: 'westside-wh', label: 'Westside Warehouse' },
  { value: 'airport-kiosk', label: 'Airport Kiosk' },
  { value: 'central-cafe', label: 'Central Cafe' },
  { value: 'east-side-bakery', label: 'East Side Bakery' },
  { value: 'mall-outlet', label: 'Mall Outlet' },
];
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

const mockProducts: Record<string, ProductData> = {
  '1': {
    id: '1', name: 'Sourdough Boule', description: 'Classic artisan sourdough bread made with natural starter.', category: 'Bread',
    tags: 'artisan, sourdough, organic', store: 'downtown-bakery', featured: true, sortOrder: 1,
    sellingPrice: '6.50', costPrice: '2.80', gstRate: '0%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '900', weightUnit: 'g', sku: 'BRD-001', barcode: '890123456001',
    shelfLife: '5', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '50', preparationTime: '1440',
    calorieInfo: '250 kcal per slice', allergenInfo: 'Contains: Wheat Gluten', dietaryInfo: ['Vegetarian', 'Vegan', 'Dairy Free', 'Nut Free'],
    variants: [{ id: 'v1', name: 'Whole Wheat', sku: 'BRD-001-WW', priceAdjustment: 1.00, costAdjustment: 0.50 }],
    images: [{ id: 'img1', url: '', alt: 'Sourdough Boule', isPrimary: true }],
    servingSize: '1 slice (60g)', calories: '150', protein: '5g', carbs: '30g', fat: '0.5g', fiber: '2g', sugar: '1g', sodium: '300mg', cholesterol: '0mg',
  },
  '2': {
    id: '2', name: 'Croissant', description: 'Buttery, flaky French croissant.', category: 'Pastry',
    tags: 'butter, french, flaky', store: 'central-cafe', featured: true, sortOrder: 2,
    sellingPrice: '4.00', costPrice: '1.50', gstRate: '5%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '100', weightUnit: 'g', sku: 'PST-001', barcode: '890123456002',
    shelfLife: '3', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '100', preparationTime: '360',
    calorieInfo: '230 kcal per piece', allergenInfo: 'Contains: Wheat, Milk, Butter, Eggs', dietaryInfo: ['Vegetarian'],
    variants: [{ id: 'v2', name: 'Chocolate Croissant', sku: 'PST-001-CHOC', priceAdjustment: 1.50, costAdjustment: 0.60 }],
    images: [{ id: 'img2', url: '', alt: 'Croissant', isPrimary: true }],
    servingSize: '1 piece (80g)', calories: '230', protein: '5g', carbs: '26g', fat: '12g', fiber: '1g', sugar: '6g', sodium: '250mg', cholesterol: '35mg',
  },
  '3': {
    id: '3', name: 'Chocolate Chip Cookie', description: 'Soft-baked cookie with premium chocolate chips.', category: 'Cookie',
    tags: 'chocolate, soft-baked', store: '', featured: false, sortOrder: 3,
    sellingPrice: '3.50', costPrice: '1.20', gstRate: '5%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '60', weightUnit: 'g', sku: 'COK-001', barcode: '890123456003',
    shelfLife: '14', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '200', preparationTime: '45',
    calorieInfo: '180 kcal per cookie', allergenInfo: 'Contains: Wheat, Milk, Eggs, Soy', dietaryInfo: ['Vegetarian'],
    variants: [], images: [{ id: 'img3', url: '', alt: 'Chocolate Chip Cookie', isPrimary: true }],
    servingSize: '1 cookie (60g)', calories: '180', protein: '3g', carbs: '24g', fat: '9g', fiber: '1g', sugar: '14g', sodium: '120mg', cholesterol: '15mg',
  },
  '4': {
    id: '4', name: 'Blueberry Muffin', description: 'Moist muffin loaded with fresh blueberries.', category: 'Pastry',
    tags: 'blueberry, muffin', store: 'central-cafe', featured: false, sortOrder: 4,
    sellingPrice: '4.50', costPrice: '1.80', gstRate: '5%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '120', weightUnit: 'g', sku: 'PST-002', barcode: '890123456004',
    shelfLife: '4', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '60', preparationTime: '50',
    calorieInfo: '320 kcal per muffin', allergenInfo: 'Contains: Wheat, Milk, Eggs', dietaryInfo: ['Vegetarian'],
    variants: [], images: [{ id: 'img4', url: '', alt: 'Blueberry Muffin', isPrimary: true }],
    servingSize: '1 muffin (120g)', calories: '320', protein: '5g', carbs: '45g', fat: '14g', fiber: '2g', sugar: '22g', sodium: '280mg', cholesterol: '40mg',
  },
  '5': {
    id: '5', name: 'Cinnamon Roll', description: 'Soft dough rolled with cinnamon sugar and cream cheese icing.', category: 'Pastry',
    tags: 'cinnamon, cream cheese', store: 'central-cafe', featured: true, sortOrder: 5,
    sellingPrice: '5.00', costPrice: '2.00', gstRate: '5%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '150', weightUnit: 'g', sku: 'PST-003', barcode: '890123456005',
    shelfLife: '3', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '40', preparationTime: '180',
    calorieInfo: '380 kcal per roll', allergenInfo: 'Contains: Wheat, Milk, Eggs', dietaryInfo: ['Vegetarian'],
    variants: [], images: [{ id: 'img5', url: '', alt: 'Cinnamon Roll', isPrimary: true }],
    servingSize: '1 roll (150g)', calories: '380', protein: '6g', carbs: '52g', fat: '17g', fiber: '1g', sugar: '28g', sodium: '350mg', cholesterol: '45mg',
  },
  '6': {
    id: '6', name: 'Bagel - Plain', description: 'Classic boiled bagel with chewy texture.', category: 'Bread',
    tags: 'bagel, plain', store: '', featured: false, sortOrder: 6,
    sellingPrice: '2.50', costPrice: '0.90', gstRate: '0%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '110', weightUnit: 'g', sku: 'BRD-002', barcode: '890123456006',
    shelfLife: '7', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '100', preparationTime: '120',
    calorieInfo: '280 kcal per bagel', allergenInfo: 'Contains: Wheat, Gluten', dietaryInfo: ['Vegetarian', 'Vegan', 'Dairy Free', 'Nut Free'],
    variants: [{ id: 'v6', name: 'Everything Bagel', sku: 'BRD-002-EV', priceAdjustment: 0.50, costAdjustment: 0.20 }],
    images: [{ id: 'img6', url: '', alt: 'Plain Bagel', isPrimary: true }],
    servingSize: '1 bagel (110g)', calories: '280', protein: '10g', carbs: '54g', fat: '1.5g', fiber: '2g', sugar: '4g', sodium: '450mg', cholesterol: '0mg',
  },
  '7': {
    id: '7', name: 'Banana Bread Loaf', description: 'Moist banana bread made with ripe bananas.', category: 'Bread',
    tags: 'banana, loaf', store: 'downtown-bakery', featured: false, sortOrder: 7,
    sellingPrice: '7.00', costPrice: '3.20', gstRate: '0%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '500', weightUnit: 'g', sku: 'BRD-003', barcode: '890123456007',
    shelfLife: '5', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '30', preparationTime: '90',
    calorieInfo: '200 kcal per slice', allergenInfo: 'Contains: Wheat, Milk, Eggs', dietaryInfo: ['Vegetarian', 'Nut Free'],
    variants: [], images: [{ id: 'img7', url: '', alt: 'Banana Bread Loaf', isPrimary: true }],
    servingSize: '1 slice (80g)', calories: '200', protein: '4g', carbs: '35g', fat: '6g', fiber: '1g', sugar: '18g', sodium: '180mg', cholesterol: '30mg',
  },
  '8': {
    id: '8', name: 'Apple Pie (Whole)', description: 'Whole apple pie with lattice crust.', category: 'Cake',
    tags: 'apple, pie, whole', store: 'downtown-bakery', featured: true, sortOrder: 8,
    sellingPrice: '18.00', costPrice: '7.50', gstRate: '12%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '900', weightUnit: 'g', sku: 'CAK-001', barcode: '890123456008',
    shelfLife: '4', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '10', preparationTime: '180',
    calorieInfo: '350 kcal per slice', allergenInfo: 'Contains: Wheat, Milk, Butter', dietaryInfo: ['Vegetarian'],
    variants: [], images: [{ id: 'img8', url: '', alt: 'Apple Pie (Whole)', isPrimary: true }],
    servingSize: '1 slice (120g)', calories: '350', protein: '3g', carbs: '50g', fat: '16g', fiber: '3g', sugar: '30g', sodium: '200mg', cholesterol: '20mg',
  },
  '9': {
    id: '9', name: 'Brownie', description: 'Rich fudge brownie with cocoa.', category: 'Cookie',
    tags: 'chocolate, fudge', store: '', featured: false, sortOrder: 9,
    sellingPrice: '4.00', costPrice: '1.60', gstRate: '5%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '80', weightUnit: 'g', sku: 'COK-002', barcode: '890123456009',
    shelfLife: '10', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '100', preparationTime: '60',
    calorieInfo: '290 kcal per brownie', allergenInfo: 'Contains: Wheat, Milk, Eggs', dietaryInfo: ['Vegetarian', 'Nut Free'],
    variants: [{ id: 'v9', name: 'Walnut Brownie', sku: 'COK-002-WN', priceAdjustment: 1.00, costAdjustment: 0.40 }],
    images: [{ id: 'img9', url: '', alt: 'Brownie', isPrimary: true }],
    servingSize: '1 brownie (80g)', calories: '290', protein: '4g', carbs: '36g', fat: '16g', fiber: '2g', sugar: '24g', sodium: '100mg', cholesterol: '35mg',
  },
  '10': {
    id: '10', name: 'Focaccia', description: 'Italian flatbread with olive oil and rosemary.', category: 'Bread',
    tags: 'italian, flatbread, rosemary', store: 'downtown-bakery', featured: false, sortOrder: 10,
    sellingPrice: '5.50', costPrice: '2.20', gstRate: '0%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '400', weightUnit: 'g', sku: 'BRD-004', barcode: '890123456010',
    shelfLife: '4', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '30', preparationTime: '240',
    calorieInfo: '180 kcal per slice', allergenInfo: 'Contains: Wheat Gluten', dietaryInfo: ['Vegetarian', 'Vegan', 'Dairy Free', 'Nut Free'],
    variants: [], images: [{ id: 'img10', url: '', alt: 'Focaccia', isPrimary: true }],
    servingSize: '1 slice (80g)', calories: '180', protein: '5g', carbs: '28g', fat: '5g', fiber: '1g', sugar: '1g', sodium: '380mg', cholesterol: '0mg',
  },
  '11': {
    id: '11', name: 'Cold Brew Coffee', description: 'Smooth cold-brewed coffee concentrate.', category: 'Beverage',
    tags: 'coffee, cold brew', store: 'central-cafe', featured: false, sortOrder: 11,
    sellingPrice: '4.50', costPrice: '1.75', gstRate: '18%', hsnCode: '2202', taxInclusive: false,
    unit: 'l', weight: '1', weightUnit: 'kg', sku: 'BEV-001', barcode: '890123456011',
    shelfLife: '30', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '50', preparationTime: '1440',
    calorieInfo: '5 kcal per serving', allergenInfo: 'None', dietaryInfo: ['Vegan', 'Gluten Free', 'Dairy Free', 'Nut Free'],
    variants: [{ id: 'v11', name: 'Vanilla Cold Brew', sku: 'BEV-001-VN', priceAdjustment: 1.00, costAdjustment: 0.30 }],
    images: [{ id: 'img11', url: '', alt: 'Cold Brew Coffee', isPrimary: true }],
    servingSize: '1 cup (240ml)', calories: '5', protein: '0g', carbs: '0g', fat: '0g', fiber: '0g', sugar: '0g', sodium: '10mg', cholesterol: '0mg',
  },
  '12': {
    id: '12', name: 'Chocolate Cake (Slice)', description: 'Rich chocolate layer cake slice.', category: 'Cake',
    tags: 'chocolate, layer cake', store: 'downtown-bakery', featured: true, sortOrder: 12,
    sellingPrice: '5.50', costPrice: '2.40', gstRate: '12%', hsnCode: '1905', taxInclusive: false,
    unit: 'pcs', weight: '150', weightUnit: 'g', sku: 'CAK-002', barcode: '890123456012',
    shelfLife: '3', shelfLifeUnit: 'days', minOrderQty: '1', maxOrderQty: '30', preparationTime: '120',
    calorieInfo: '420 kcal per slice', allergenInfo: 'Contains: Wheat, Milk, Eggs, Soy', dietaryInfo: ['Vegetarian', 'Nut Free'],
    variants: [], images: [{ id: 'img12', url: '', alt: 'Chocolate Cake (Slice)', isPrimary: true }],
    servingSize: '1 slice (150g)', calories: '420', protein: '6g', carbs: '52g', fat: '22g', fiber: '2g', sugar: '38g', sodium: '320mg', cholesterol: '55mg',
  },
};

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
}: {
  data: ProductData;
  onChange: (updates: Partial<ProductData>) => void;
  errors: Record<string, string>;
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
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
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
          {stores.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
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
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(mockProducts[id] || null);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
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

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Product saved successfully!');
    }, 1000);
  }, [validate, showToast]);

  if (loading) return <Skeleton />;
  if (!data) return null;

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
            <BasicTab data={data} onChange={updateField} errors={errors} />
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
