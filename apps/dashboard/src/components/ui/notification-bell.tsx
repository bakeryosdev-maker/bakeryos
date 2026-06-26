'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell, BellRing, X, CheckCheck, Package, IndianRupee, Warehouse, Timer, Factory } from 'lucide-react';
import Link from 'next/link';
import type { NotificationType } from '@bakeryos/types';

const typeConfig: Record<NotificationType, { icon: React.ElementType; color: string }> = {
  low_stock: { icon: Package, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30' },
  cash_difference: { icon: IndianRupee, color: 'text-red-600 bg-red-100 dark:bg-red-900/30' },
  stock_difference: { icon: Warehouse, color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30' },
  expiry: { icon: Timer, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' },
  production_delay: { icon: Factory, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
};

const recentNotifications = [
  { id: 'N-001', type: 'low_stock' as const, title: 'Low Stock: All-Purpose Flour', store: 'Downtown Bakery', time: '5 min ago' },
  { id: 'N-002', type: 'cash_difference' as const, title: 'Cash Difference at Mall Kiosk', store: 'Mall Kiosk', time: '12 min ago' },
  { id: 'N-003', type: 'production_delay' as const, title: 'Delay: BCH-0042 (Croissant)', store: 'Warehouse', time: '28 min ago' },
  { id: 'N-004', type: 'stock_difference' as const, title: 'Stock Variance: Butter', store: 'Downtown Bakery', time: '1 hr ago' },
];

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unreadCount] = useState(3);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative flex h-10 w-10 items-center justify-center rounded-lg border bg-card text-card-foreground shadow-sm transition-colors hover:bg-accent"
        aria-label="Notifications"
      >
        {unreadCount > 0 ? (
          <>
            <BellRing className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          </>
        ) : (
          <Bell className="h-5 w-5" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border bg-card shadow-lg">
          <div className="flex items-center justify-between border-b p-3">
            <span className="text-sm font-semibold text-foreground">Notifications</span>
            <Link
              href="/notifications"
              className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
              onClick={() => setOpen(false)}
            >
              View All
            </Link>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {recentNotifications.map((n) => {
              const config = typeConfig[n.type];
              const Icon = config.icon;
              return (
                <div
                  key={n.id}
                  className="flex items-start gap-3 border-b p-3 transition-colors last:border-0 hover:bg-muted/30"
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${config.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-foreground">{n.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {n.store} &middot; {n.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t p-2">
            <Link
              href="/notifications/settings"
              className="flex items-center justify-center rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              onClick={() => setOpen(false)}
            >
              Notification Settings
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
