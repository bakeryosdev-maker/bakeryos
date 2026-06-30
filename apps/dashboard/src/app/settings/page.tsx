'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Shield, KeyRound, Palette, IndianRupee, Building2, Store,
  UserCog, ScrollText, HardDrive, ChevronRight, ArrowUpRight, Package,
} from 'lucide-react';

interface SettingsCard {
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  color: string;
  badge?: string;
}

const cards: SettingsCard[] = [
  { title: 'Roles', description: 'Create and manage user roles', icon: Shield, href: '/settings/roles', color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
  { title: 'Permissions', description: 'Assign granular permissions to roles', icon: KeyRound, href: '/settings/permissions', color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400' },
  { title: 'Theme', description: 'Customize dashboard appearance', icon: Palette, href: '/settings/theme', color: 'text-pink-600 bg-pink-100 dark:bg-pink-900/30 dark:text-pink-400' },
  { title: 'Tax Rates', description: 'Configure GST and other tax rates', icon: IndianRupee, href: '/settings/tax', color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400' },
  { title: 'Business Settings', description: 'Company info, currency, financial settings', icon: Building2, href: '/settings/business', color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400' },
  { title: 'Store Settings', description: 'Manage per-store configurations', icon: Store, href: '/settings/stores', color: 'text-teal-600 bg-teal-100 dark:bg-teal-900/30 dark:text-teal-400' },
  { title: 'Inventory Items', description: 'Master list of allowed ingredients and supplies', icon: Package, href: '/settings/inventory-items', color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400' },
  { title: 'User Settings', description: 'Profile, preferences, account security', icon: UserCog, href: '/settings/users', color: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400' },
  { title: 'Audit Log', description: 'Track all system activities', icon: ScrollText, href: '/settings/audit', color: 'text-rose-600 bg-rose-100 dark:bg-rose-900/30 dark:text-rose-400' },
  { title: 'Backup', description: 'Manage database and media backups', icon: HardDrive, href: '/settings/backup', color: 'text-cyan-600 bg-cyan-100 dark:bg-cyan-900/30 dark:text-cyan-400' },
];

import { SkeletonCard } from '@/components/ui/skeleton';

function SettingsHubContent() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 600);
    return () => clearTimeout(timer);
  }, []);

  if (!loaded) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-all hover:shadow-md hover:border-primary/30"
          >
            <div className="flex items-start justify-between">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-foreground">{card.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{card.description}</p>
          </Link>
        );
      })}
    </div>
  );
}

export default function SettingsHubPage() {
  return <SettingsHubContent />;
}
