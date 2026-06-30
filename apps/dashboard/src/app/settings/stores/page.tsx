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
import { SkeletonCard } from '@/components/ui/skeleton';
import { createClient } from '@/lib/supabase/client';

interface StoreSettings {
  id: string;
  name: string;
  slug: string;
  type: string;
  city: string;
  state: string;
  status: string;
  manager: string;
  taxRate: number;
  markup: number;
  lowStockThreshold: number;
  currency: string;
  openingHours: string;
}

const typeColors: Record<string, string> = {
  Retail: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Warehouse: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Kiosk: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  'Food Truck': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Popup: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
};

const typeOptions = ['All', 'Retail', 'Warehouse', 'Kiosk', 'Food Truck', 'Popup'];

function StoresSettingsContent() {
  const [loaded, setLoaded] = useState(false);
  const [stores, setStores] = useState<StoreSettings[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: storesData } = await supabase
          .from('stores')
          .select('*')
          .order('name');
        if (storesData) {
          setStores(storesData.map((s) => ({
            id: s.id,
            name: s.name,
            slug: s.slug || '',
            type: s.store_type || 'Retail',
            city: s.city || '',
            state: s.state || '',
            status: s.is_active ? 'Active' : 'Inactive',
            manager: s.manager_id || '',
            taxRate: 0,
            markup: 0,
            lowStockThreshold: 20,
            currency: 'INR',
            openingHours: '',
          })));
        }
      } catch {
        // silent
      } finally {
        setLoaded(true);
      }
    }
    load();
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
          <p className="mt-1 text-3xl font-bold text-foreground">₹84,250</p>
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
