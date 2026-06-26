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
interface RecipeData {
  id: string;
  name: string;
  recipeCode: string;
  productName: string | null;
  yieldQuantity: number;
  yieldUnit: string;
  prepTime: number;
  cookTime: number;
  isActive: boolean;
  ingredientCount: number;
  totalCost: number;
}

const recipes: RecipeData[] = [
  { id: '1', name: 'Classic Sourdough', recipeCode: 'RCP-26-00001', productName: 'Sourdough Boule', yieldQuantity: 2, yieldUnit: 'loaves', prepTime: 1440, cookTime: 45, isActive: true, ingredientCount: 5, totalCost: 2.80 },
  { id: '2', name: 'Butter Croissant', recipeCode: 'RCP-26-00002', productName: 'Croissant', yieldQuantity: 12, yieldUnit: 'pieces', prepTime: 180, cookTime: 20, isActive: true, ingredientCount: 7, totalCost: 1.50 },
  { id: '3', name: 'Chocolate Chip Cookies', recipeCode: 'RCP-26-00003', productName: 'Chocolate Chip Cookie', yieldQuantity: 24, yieldUnit: 'pieces', prepTime: 15, cookTime: 12, isActive: true, ingredientCount: 9, totalCost: 1.20 },
  { id: '4', name: 'Blueberry Muffins', recipeCode: 'RCP-26-00004', productName: 'Blueberry Muffin', yieldQuantity: 12, yieldUnit: 'pieces', prepTime: 20, cookTime: 22, isActive: true, ingredientCount: 8, totalCost: 1.80 },
  { id: '5', name: 'Cinnamon Roll Dough', recipeCode: 'RCP-26-00005', productName: 'Cinnamon Roll', yieldQuantity: 12, yieldUnit: 'pieces', prepTime: 120, cookTime: 25, isActive: true, ingredientCount: 6, totalCost: 2.00 },
  { id: '6', name: 'Plain Bagel', recipeCode: 'RCP-26-00006', productName: null, yieldQuantity: 8, yieldUnit: 'pieces', prepTime: 60, cookTime: 18, isActive: false, ingredientCount: 5, totalCost: 0.90 },
  { id: '7', name: 'Banana Bread', recipeCode: 'RCP-26-00007', productName: 'Banana Bread Loaf', yieldQuantity: 2, yieldUnit: 'loaves', prepTime: 15, cookTime: 55, isActive: true, ingredientCount: 7, totalCost: 3.20 },
  { id: '8', name: 'Apple Pie Filling', recipeCode: 'RCP-26-00008', productName: 'Apple Pie (Whole)', yieldQuantity: 1, yieldUnit: 'pie', prepTime: 30, cookTime: 50, isActive: true, ingredientCount: 6, totalCost: 7.50 },
  { id: '9', name: 'Fudgy Brownies', recipeCode: 'RCP-26-00009', productName: null, yieldQuantity: 16, yieldUnit: 'pieces', prepTime: 10, cookTime: 30, isActive: true, ingredientCount: 8, totalCost: 1.60 },
  { id: '10', name: 'Focaccia', recipeCode: 'RCP-26-00010', productName: null, yieldQuantity: 1, yieldUnit: 'sheet', prepTime: 120, cookTime: 25, isActive: false, ingredientCount: 5, totalCost: 2.20 },
];

const statuses = ['All', 'Active', 'Inactive'];

function formatMinutes(minutes: number): string {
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
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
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
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = recipes.filter((r) => {
    const matchSearch =
      !search ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.recipeCode.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && r.isActive) ||
      (statusFilter === 'Inactive' && !r.isActive);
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
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Cost</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paged.map((recipe) => (
                <tr key={recipe.id} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="text-sm font-mono text-muted-foreground">{recipe.recipeCode}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <ChefHat className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{recipe.name}</p>
                        <p className="text-xs text-muted-foreground">{recipe.ingredientCount} ingredients</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                    {recipe.productName || '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">
                    {recipe.yieldQuantity} {recipe.yieldUnit}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                    {formatMinutes(recipe.prepTime)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                    {formatMinutes(recipe.cookTime)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-foreground">
                    ${recipe.totalCost.toFixed(2)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={cn(
                      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                      recipe.isActive
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
                    )}>
                      {recipe.isActive ? 'Active' : 'Inactive'}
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
          <p>Showing 1-{Math.min(pageSize, filtered.length)} of {filtered.length} recipes</p>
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
