'use client';

import { useState, useEffect } from 'react';
import {
  Store,
  MapPin,
  Search,
  Settings,
  Edit3,
  Power,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';

interface StoreSettings {
  id: string;
  name: string;
  slug: string;
  type: 'Retail' | 'Warehouse' | 'Kiosk' | 'Food Truck' | 'Popup';
  city: string;
  state: string;
  status: 'Active' | 'Inactive';
  manager: string;
  taxRate: number;
  markup: number;
  lowStockThreshold: number;
  currency: string;
  openingHours: string;
}

const stores: StoreSettings[] = [
  {
    id: '1',
    name: 'Downtown Bakery',
    slug: 'downtown-bakery',
    type: 'Retail',
    city: 'New York',
    state: 'NY',
    status: 'Active',
    manager: 'Alice Johnson',
    taxRate: 8.5,
    markup: 40,
    lowStockThreshold: 20,
    currency: 'USD',
    openingHours: 'Mon-Sat 7AM-9PM, Sun 8AM-6PM',
  },
  {
    id: '2',
    name: 'Mall Kiosk',
    slug: 'mall-kiosk',
    type: 'Kiosk',
    city: 'Los Angeles',
    state: 'CA',
    status: 'Active',
    manager: 'Bob Martinez',
    taxRate: 9.25,
    markup: 55,
    lowStockThreshold: 15,
    currency: 'USD',
    openingHours: 'Mon-Sun 10AM-9PM',
  },
  {
    id: '3',
    name: 'Central Warehouse',
    slug: 'central-warehouse',
    type: 'Warehouse',
    city: 'Chicago',
    state: 'IL',
    status: 'Active',
    manager: 'Carol Chen',
    taxRate: 0,
    markup: 25,
    lowStockThreshold: 50,
    currency: 'USD',
    openingHours: 'Mon-Fri 6AM-8PM',
  },
  {
    id: '4',
    name: 'Food Truck #1',
    slug: 'food-truck-1',
    type: 'Food Truck',
    city: 'Austin',
    state: 'TX',
    status: 'Inactive',
    manager: 'David Kim',
    taxRate: 6.75,
    markup: 60,
    lowStockThreshold: 10,
    currency: 'USD',
    openingHours: 'Wed-Sun 11AM-8PM',
  },
];

const typeColors: Record<string, string> = {
  Retail: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Warehouse: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Kiosk: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  'Food Truck': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Popup: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
};

const typeOptions = ['All', 'Retail', 'Warehouse', 'Kiosk', 'Food Truck', 'Popup'];

import { SkeletonCard } from '@/components/ui/skeleton';

function StoresSettingsContent() {
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = stores.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      s.name.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q) ||
      s.manager.toLowerCase().includes(q);
    const matchType = typeFilter === 'All' || s.type === typeFilter;
    return matchSearch && matchType;
  });

  const totalStores = stores.length;
  const activeStores = stores.filter((s) => s.status === 'Active').length;

  const Breadcrumb = () => (
    <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link href="/" className="transition-colors hover:text-foreground">Dashboard</Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="text-foreground">Stores</span>
    </nav>
  );

  if (!loaded) {
    return (
      <div className="space-y-6">
        <Breadcrumb />
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Store Settings</h1>
            <p className="text-sm text-muted-foreground">Manage per-store configurations</p>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb />

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400">
          <Store className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Store Settings</h1>
          <p className="text-sm text-muted-foreground">Manage per-store configurations</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted-foreground">Total Stores</p>
          <p className="mt-1 text-3xl font-bold text-foreground">{totalStores}</p>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted-foreground">Active Stores</p>
          <p className="mt-1 text-3xl font-bold text-green-600 dark:text-green-400">{activeStores}</p>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted-foreground">Combined Revenue (MTD)</p>
          <p className="mt-1 text-3xl font-bold text-foreground">$84,250</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search stores by name, city, or manager..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {typeOptions.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {filtered.map((store) => (
          <div
            key={store.id}
            className="rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="p-5">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{store.name}</h3>
                    <p className="text-xs text-muted-foreground">{store.slug}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    typeColors[store.type] || 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                  }`}
                >
                  {store.type}
                </span>
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{store.city}, {store.state}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Store className="h-3.5 w-3.5 shrink-0" />
                  <span>Manager: {store.manager}</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg bg-muted/50 p-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Tax Rate</p>
                  <p className="font-medium text-foreground">{store.taxRate}%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Markup</p>
                  <p className="font-medium text-foreground">{store.markup}%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Low Stock</p>
                  <p className="font-medium text-foreground">&lt;{store.lowStockThreshold}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <div className="flex items-center gap-1.5">
                  <Power className={`h-3.5 w-3.5 ${store.status === 'Active' ? 'text-green-500' : 'text-red-500'}`} />
                  <span className={`text-xs font-medium ${store.status === 'Active' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {store.status}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/stores/${store.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <Link
                    href={`/stores/${store.id}/settings`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Settings
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No stores found matching your filters.
          </div>
        )}
      </div>
    </div>
  );
}

export default function StoresSettingsPage() {
  return <StoresSettingsContent />;
}
