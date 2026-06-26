'use client';

import { useState, useEffect } from 'react';
import {
  Bell, BellOff, BellRing, CheckCheck, Trash2, Filter, X,
  Package, IndianRupee, Warehouse, Timer, Factory, AlertTriangle,
  Info, AlertCircle, ChevronRight, ArrowUpDown,
} from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import type { NotificationType, NotificationSeverity } from '@bakeryos/types';

const notifications = [
  { id: 'N-001', type: 'low_stock' as const, severity: 'critical' as const, title: 'Low Stock Alert: All-Purpose Flour', message: 'All-Purpose Flour is running low (8 bags remaining). Minimum stock level is 25 bags.', store: 'Downtown Bakery', link: '/inventory', read: false, time: '5 min ago' },
  { id: 'N-002', type: 'cash_difference' as const, severity: 'critical' as const, title: 'Cash Difference at Mall Kiosk', message: 'Cash variance of ₹1,200 detected at Mall Kiosk during morning session.', store: 'Mall Kiosk', link: '/cash/differences', read: false, time: '12 min ago' },
  { id: 'N-003', type: 'production_delay' as const, severity: 'critical' as const, title: 'Production Delay: BCH-0042', message: 'Batch BCH-0042 (Croissant) is 25 minutes behind schedule. Expected: 10:30 AM.', store: 'Warehouse', link: '/production/batches/BCH-0042', read: false, time: '28 min ago' },
  { id: 'N-004', type: 'stock_difference' as const, severity: 'warning' as const, title: 'Stock Variance: Butter Unsalted', message: 'Expected 27 units, found 25. Variance of -2 units detected during reconciliation.', store: 'Downtown Bakery', link: '/reconciliation', read: false, time: '1 hr ago' },
  { id: 'N-005', type: 'expiry' as const, severity: 'warning' as const, title: 'Expiry Alert: Fresh Cream', message: 'Fresh Cream (batch INV-023) expires on 25 Jun 2026. 12 litres at risk.', store: 'Downtown Bakery', link: '/inventory', read: true, time: '3 hr ago' },
  { id: 'N-006', type: 'low_stock' as const, severity: 'warning' as const, title: 'Low Stock Alert: Eggs', message: 'Eggs running low (6 trays left). Minimum stock level is 15 trays.', store: 'Mall Kiosk', link: '/inventory', read: true, time: '4 hr ago' },
  { id: 'N-007', type: 'cash_difference' as const, severity: 'warning' as const, title: 'Cash Difference at Food Truck', message: 'Cash variance of ₹350 detected at Food Truck during closing session.', store: 'Food Truck', link: '/cash/differences', read: true, time: '5 hr ago' },
  { id: 'N-008', type: 'production_delay' as const, severity: 'info' as const, title: 'Production Update: BCH-0043', message: 'Batch BCH-0043 (Sourdough) is running 10 minutes ahead of schedule.', store: 'Downtown Bakery', link: '/production/batches/BCH-0043', read: true, time: '6 hr ago' },
  { id: 'N-009', type: 'stock_difference' as const, severity: 'info' as const, title: 'Stock Count Completed', message: 'Weekly stock count completed at Downtown Bakery. All items verified.', store: 'Downtown Bakery', link: '/inventory', read: true, time: '8 hr ago' },
  { id: 'N-010', type: 'expiry' as const, severity: 'warning' as const, title: 'Expiry Alert: Yogurt Culture', message: 'Yogurt Culture (batch INV-018) expires on 22 Jun 2026. 5 units at risk.', store: 'Warehouse', link: '/inventory', read: true, time: '10 hr ago' },
  { id: 'N-011', type: 'low_stock' as const, severity: 'info' as const, title: 'Low Stock Resolved: Caster Sugar', message: 'Caster Sugar has been restocked. Current level: 45 bags.', store: 'Downtown Bakery', link: '/inventory', read: true, time: '1 day ago' },
  { id: 'N-012', type: 'production_delay' as const, severity: 'info' as const, title: 'Batch BCH-0044 Completed', message: 'Batch BCH-0044 (Chocolate Muffin) completed on time. 240 units produced.', store: 'Mall Kiosk', link: '/production/batches/BCH-0044', read: true, time: '1 day ago' },
];

const typeConfig: Record<NotificationType, { label: string; icon: React.ElementType; color: string }> = {
  low_stock: { label: 'Low Stock', icon: Package, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400' },
  cash_difference: { label: 'Cash Difference', icon: IndianRupee, color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400' },
  stock_difference: { label: 'Stock Variance', icon: Warehouse, color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400' },
  expiry: { label: 'Expiry', icon: Timer, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400' },
  production_delay: { label: 'Production Delay', icon: Factory, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
};

const severityStyles: Record<NotificationSeverity, string> = {
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
};

const typeLabels: NotificationType[] = ['low_stock', 'cash_difference', 'stock_difference', 'expiry', 'production_delay'];
const severityFilters = ['all', 'critical', 'warning', 'info'] as const;

function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 border-b p-4 last:border-0">
      <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

function NotificationsContent() {
  const [loaded, setLoaded] = useState(false);
  const [selectedType, setSelectedType] = useState<NotificationType | 'all'>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = notifications.filter((n) => {
    if (showUnreadOnly && n.read) return false;
    if (selectedType !== 'all' && n.type !== selectedType) return false;
    if (selectedSeverity !== 'all' && n.severity !== selectedSeverity) return false;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    showToast('success', 'All notifications marked as read');
  };

  const clearAll = () => {
    showToast('info', 'All notifications dismissed');
  };

  if (!loaded) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-5 w-80 animate-pulse rounded bg-muted" />
        <div className="flex gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-8 w-24 animate-pulse rounded-full bg-muted" />
          ))}
        </div>
        <div className="rounded-xl border bg-card">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-foreground">
            <Bell className="h-8 w-8 text-primary" />
            Notifications
          </h1>
          <p className="mt-1 text-muted-foreground">
            Stay informed about stock, cash, production, and expiry alerts
          </p>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">
              <BellRing className="h-4 w-4" />
              {unreadCount} unread
            </span>
          )}
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
          <button
            onClick={clearAll}
            className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType('all')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              selectedType === 'all'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            All Types
          </button>
          {typeLabels.map((type) => {
            const Icon = typeConfig[type].icon;
            return (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  selectedType === type
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {typeConfig[type].label}
              </button>
            );
          })}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setShowUnreadOnly(!showUnreadOnly)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              showUnreadOnly
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            <BellRing className="h-3.5 w-3.5" />
            Unread Only
          </button>
          <div className="flex rounded-lg border border-input bg-background">
            {severityFilters.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSeverity(s)}
                className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors first:rounded-l-lg last:rounded-r-lg ${
                  selectedSeverity === s
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notification List */}
      <div className="rounded-xl border bg-card shadow-sm">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <BellOff className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-lg font-medium text-foreground">All caught up!</p>
            <p className="text-sm text-muted-foreground">No notifications match your filters.</p>
          </div>
        ) : (
          <div>
            {filtered.map((n) => {
              const config = typeConfig[n.type];
              const Icon = config.icon;
              return (
                <div
                  key={n.id}
                  className={`group flex items-start gap-4 border-b p-4 transition-colors last:border-0 hover:bg-muted/30 ${
                    !n.read ? 'bg-primary/5' : ''
                  }`}
                >
                  {/* Icon */}
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${config.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={`text-sm font-medium ${!n.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{n.message}</p>
                      </div>
                      {!n.read && (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 font-medium">
                        {n.store}
                      </span>
                      <span className={`inline-flex rounded-full px-2 py-0.5 font-medium ${severityStyles[n.severity]}`}>
                        {n.severity}
                      </span>
                      <span>{n.time}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => showToast('success', 'Marked as read')}
                      className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      title="Mark as read"
                    >
                      <CheckCheck className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => showToast('info', 'Notification dismissed')}
                      className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      title="Dismiss"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Summary Footer */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Showing {filtered.length} of {notifications.length} notifications</span>
        <span>Auto-cleanup: Notifications older than 90 days are archived</span>
      </div>
    </div>
  );
}

export default function NotificationsPage() {
  return <NotificationsContent />;
}
