'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Edit,
  ChefHat,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface RecipeData {
  id: string;
  name: string;
  recipe_code: string;
  product_name: string | null;
  yield_quantity: number;
  yield_unit: string;
  prep_time: number;
  cook_time: number;
  is_active: boolean;
  ingredient_count: number;
}

const statuses = ['All', 'Active', 'Inactive'];

function formatMinutes(minutes: number): string {
  if (!minutes) return '—';
  if (minutes >= 1440) return `${minutes / 1440}d ${(minutes % 1440) / 60}h`;
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return `${minutes}m`;
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-muted" />
        <div className="flex gap-2">
          <div className="h-10 w-36 animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="animate-pulse space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function RecipesPage() {
  const [loading, setLoading] = useState(true);
  const [recipes, setRecipes] = useState<RecipeData[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const supabase = createClient();
    async function load() {
      const { data: recipeRows } = await supabase
        .from('recipes')
        .select('id, name, recipe_code, product_id, yield_quantity, yield_unit, prep_time, cook_time, is_active')
        .is('deleted_at', null)
        .order('name');

      if (!recipeRows || recipeRows.length === 0) {
        setRecipes([]);
        setLoading(false);
        return;
      }

      const productIds = [...new Set(recipeRows.map((r) => r.product_id).filter(Boolean))];
      const productNameMap = new Map<string, string>();
      if (productIds.length > 0) {
        const { data: prods } = await supabase.from('products').select('id, name').in('id', productIds);
        for (const p of prods ?? []) productNameMap.set(p.id, p.name);
      }

      const recipeIds = recipeRows.map((r) => r.id);
      const ingredientCountMap = new Map<string, number>();
      if (recipeIds.length > 0) {
        const { data: riRows } = await supabase.from('recipe_ingredients').select('recipe_id').in('recipe_id', recipeIds);
        for (const ri of riRows ?? []) {
          ingredientCountMap.set(ri.recipe_id, (ingredientCountMap.get(ri.recipe_id) ?? 0) + 1);
        }
      }

      setRecipes(
        recipeRows.map((r) => ({
          ...r,
          product_name: r.product_id ? productNameMap.get(r.product_id) ?? null : null,
          ingredient_count: ingredientCountMap.get(r.id) ?? 0,
        })),
      );
      setLoading(false);
    }
    load();
  }, []);

  const filtered = recipes.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch = !search || r.name.toLowerCase().includes(q) || (r.recipe_code ?? '').toLowerCase().includes(q);
    const matchStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && r.is_active) ||
      (statusFilter === 'Inactive' && !r.is_active);
    return matchSearch && matchStatus;
  });

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-bold text-foreground">Recipes</h2>
          <Link
            href="/production/recipes/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add Recipe
          </Link>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name or recipe code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="min-w-full divide-y divide-border">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Recipe Code</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Yield</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Prep Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Cook Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Ingredients</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paged.map((recipe) => (
                <tr key={recipe.id} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="text-sm font-mono text-muted-foreground">{recipe.recipe_code ?? '—'}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <ChefHat className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{recipe.name}</p>
                        <p className="text-xs text-muted-foreground">{recipe.ingredient_count} ingredients</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                    {recipe.product_name || '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">
                    {recipe.yield_quantity} {recipe.yield_unit}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                    {formatMinutes(recipe.prep_time)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                    {formatMinutes(recipe.cook_time)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">
                    {recipe.ingredient_count}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={cn(
                      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                      recipe.is_active
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
                    )}>
                      {recipe.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link
                      href={`/production/recipes/${recipe.id}`}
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
                    No recipes found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <p>Showing {paged.length} of {filtered.length} recipes</p>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-sm transition-colors',
                  page === currentPage
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input bg-background text-foreground hover:bg-muted',
                )}
              >
                {page}
              </button>
            ))}
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
    </div>
  );
}
