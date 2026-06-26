'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Store, MapPin, Phone, User } from 'lucide-react';
import type { StoreData } from './types';

export default function StoresList({ stores }: { stores: StoreData[] }) {
  const [search, setSearch] = useState('');

  const filtered = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.city ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (s.store_type ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div />
        <Link
          href="/stores/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Store
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search stores..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((store) => (
          <div
            key={store.id}
            className="rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="p-5">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{store.name}</h3>
                    <p className="text-xs text-muted-foreground">{store.slug}</p>
                  </div>
                </div>
                {store.store_type && (
                  <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                    {store.store_type}
                  </span>
                )}
              </div>

              <div className="space-y-2 text-sm">
                {(store.city || store.state) && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{[store.city, store.state].filter(Boolean).join(', ')}</span>
                  </div>
                )}
                {store.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{store.phone}</span>
                  </div>
                )}
                {store.timezone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="h-3.5 w-3.5 shrink-0 text-center text-xs">🕐</span>
                    <span>{store.timezone}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      store.is_active ? 'bg-green-500' : 'bg-red-500'
                    }`}
                  />
                  <span className="text-xs font-medium text-foreground">
                    {store.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <Link
                  href={`/stores/${store.id}`}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                >
                  Edit
                </Link>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No stores found.
          </div>
        )}
      </div>
    </>
  );
}
