'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search, Edit, Package } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface Ingredient {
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

const categoryColors: Record<string, string> = {
  'Raw Material': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'Packaging': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'Other': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 w-36 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="animate-pulse space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-10 w-32 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-12 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-12 flex-1 rounded bg-muted" />
              <div className="h-10 w-12 flex-1 rounded bg-muted" />
              <div className="h-10 w-14 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function IngredientsList() {
  const [loading, setLoading] = useState(true);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    const supabase = createClient();
    async function fetchIngredients() {
      const { data, error } = await supabase
        .from('ingredients')
        .select('id, name, sku, category, unit, cost_per_unit, stock_quantity, minimum_stock, is_active')
        .is('deleted_at', null)
        .order('name');

      if (!error && data) {
        setIngredients(data.map((i: Record<string, unknown>) => ({
          id: i.id as string,
          name: i.name as string,
          sku: i.sku as string ?? '',
          category: i.category as string ?? 'Other',
          unit: i.unit as string,
          cost_per_unit: i.cost_per_unit as number ?? 0,
          stock_quantity: i.stock_quantity as number ?? 0,
          minimum_stock: i.minimum_stock as number ?? 0,
          is_active: i.is_active as boolean ?? true,
        })));
      }
      setLoading(false);
    }
    fetchIngredients();
  }, []);

  const categories = ['All', ...new Set(ingredients.map((i) => i.category).filter(Boolean))];

  const filtered = ingredients.filter((ing) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search || ing.name.toLowerCase().includes(q) || ing.sku.toLowerCase().includes(q);
    const matchCategory = categoryFilter === 'All' || ing.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search ingredients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <Link
            href="/production/ingredients/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add Ingredient
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">SKU</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Unit</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Cost/Unit</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Stock</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Min Stock</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((ing) => (
              <tr key={ing.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Package className="h-4 w-4" />
                    </div>
                    <Link
                      href={`/production/ingredients/${ing.id}`}
                      className="text-sm font-medium text-foreground transition-colors hover:text-primary"
                    >
                      {ing.name}
                    </Link>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{ing.sku}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    categoryColors[ing.category] || 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
                  )}>
                    {ing.category}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{ing.unit}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                  {'\u20B9'}{ing.cost_per_unit.toFixed(2)}
                </td>
                <td className={cn(
                  'whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums',
                  ing.stock_quantity < ing.minimum_stock ? 'text-destructive font-medium' : 'text-foreground',
                )}>
                  {ing.stock_quantity}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-muted-foreground">{ing.minimum_stock}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    ing.is_active
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
                  )}>
                    {ing.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link
                    href={`/production/ingredients/${ing.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="py-12 text-center text-muted-foreground">
                  No ingredients found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function IngredientsPage() {
  return <IngredientsList />;
}
