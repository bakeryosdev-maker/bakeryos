'use client';

import { useState, useEffect } from 'react';
import {
  ScrollText, Search, Filter, Download, RefreshCw,
  ChevronDown, ChevronRight, Clock, Calendar,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';

type AuditAction = 'Created' | 'Updated' | 'Deleted' | 'Logged In';
type EntityType = 'User' | 'Store' | 'Product' | 'Order' | 'Role' | 'Inventory';

interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  action: AuditAction;
  entityType: EntityType;
  entityId: string;
  description: string;
  ipAddress: string;
  metadata: Record<string, unknown>;
}

const actions: AuditAction[] = ['Created', 'Updated', 'Deleted', 'Logged In'];
const entityTypes: EntityType[] = ['User', 'Store', 'Product', 'Order', 'Role', 'Inventory'];

const actionBadgeColors: Record<AuditAction, string> = {
  Created: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Updated: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Deleted: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  'Logged In': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
};

const auditEntries: AuditEntry[] = [
  { id: '1', timestamp: '2026-06-21 09:15:32', user: 'Alice Johnson', action: 'Created', entityType: 'Product', entityId: 'PRD-042', description: 'Created new product "Sourdough Loaf"', ipAddress: '192.168.1.42', metadata: { productName: 'Sourdough Loaf', category: 'Bread', price: 6.99, store: 'Downtown Bakery' } },
  { id: '2', timestamp: '2026-06-21 09:10:15', user: 'Bob Martinez', action: 'Updated', entityType: 'Store', entityId: 'STR-003', description: 'Updated store hours for Westside Warehouse', ipAddress: '10.0.0.22', metadata: { store: 'Westside Warehouse', changes: { hours: '6:00 AM - 8:00 PM' } } },
  { id: '3', timestamp: '2026-06-21 08:55:00', user: 'Carol Chen', action: 'Logged In', entityType: 'User', entityId: 'USR-005', description: 'User logged in from new device', ipAddress: '203.0.113.45', metadata: { device: 'iPhone 15 Pro', browser: 'Safari 18', location: 'New York, NY' } },
  { id: '4', timestamp: '2026-06-21 08:30:44', user: 'David Kim', action: 'Deleted', entityType: 'Inventory', entityId: 'INV-089', description: 'Removed expired inventory batch', ipAddress: '192.168.1.15', metadata: { product: 'Whole Milk', batch: 'B-2026-011', quantity: 12, reason: 'Expired' } },
  { id: '5', timestamp: '2026-06-21 08:00:00', user: 'Henry Patel', action: 'Created', entityType: 'Role', entityId: 'ROL-007', description: 'Created new role "Store Manager"', ipAddress: '192.168.1.100', metadata: { roleName: 'Store Manager', permissions: ['inventory.view', 'inventory.edit', 'orders.view'] } },
  { id: '6', timestamp: '2026-06-20 23:45:12', user: 'Eva Torres', action: 'Updated', entityType: 'Order', entityId: 'ORD-1154', description: 'Updated order status to Shipped', ipAddress: '10.0.0.8', metadata: { orderId: 'ORD-1154', from: 'Processing', to: 'Shipped', carrier: 'FedEx' } },
  { id: '7', timestamp: '2026-06-20 22:30:00', user: 'Alice Johnson', action: 'Deleted', entityType: 'Product', entityId: 'PRD-038', description: 'Deleted discontinued product "Rye Bread"', ipAddress: '192.168.1.42', metadata: { productName: 'Rye Bread', reason: 'Discontinued' } },
  { id: '8', timestamp: '2026-06-20 21:15:33', user: 'Frank Wilson', action: 'Logged In', entityType: 'User', entityId: 'USR-012', description: 'User logged in after password reset', ipAddress: '198.51.100.67', metadata: { method: 'Password Reset', resetBy: 'Admin' } },
  { id: '9', timestamp: '2026-06-20 20:00:00', user: 'Grace Lee', action: 'Created', entityType: 'Store', entityId: 'STR-008', description: 'Created new store "Airport Kiosk"', ipAddress: '192.168.1.200', metadata: { storeName: 'Airport Kiosk', location: 'Terminal 3', manager: 'Grace Lee' } },
  { id: '10', timestamp: '2026-06-20 18:45:22', user: 'Bob Martinez', action: 'Updated', entityType: 'User', entityId: 'USR-015', description: 'Updated user permissions for Sarah Connor', ipAddress: '10.0.0.22', metadata: { targetUser: 'Sarah Connor', role: 'Staff', stores: ['Central Cafe'] } },
  { id: '11', timestamp: '2026-06-20 17:30:00', user: 'Carol Chen', action: 'Deleted', entityType: 'Order', entityId: 'ORD-1123', description: 'Cancelled and deleted order', ipAddress: '203.0.113.45', metadata: { orderId: 'ORD-1123', total: 45.99, reason: 'Customer request' } },
  { id: '12', timestamp: '2026-06-20 16:15:45', user: 'David Kim', action: 'Created', entityType: 'Inventory', entityId: 'INV-102', description: 'Added new inventory batch for Flour', ipAddress: '192.168.1.15', metadata: { product: 'All-Purpose Flour', batch: 'B-2026-050', quantity: 500, unit: 'kg', cost: 38 } },
  { id: '13', timestamp: '2026-06-20 15:00:00', user: 'Henry Patel', action: 'Updated', entityType: 'Role', entityId: 'ROL-003', description: 'Modified Manager role permissions', ipAddress: '192.168.1.100', metadata: { role: 'Manager', added: ['reports.view'], removed: ['settings.edit'] } },
  { id: '14', timestamp: '2026-06-20 14:20:10', user: 'Eva Torres', action: 'Logged In', entityType: 'User', entityId: 'USR-008', description: 'User logged in from mobile device', ipAddress: '67.89.12.34', metadata: { device: 'Samsung Galaxy S24', browser: 'Chrome Mobile' } },
  { id: '15', timestamp: '2026-06-20 13:00:00', user: 'Alice Johnson', action: 'Created', entityType: 'Order', entityId: 'ORD-1160', description: 'Created new order for wholesale customer', ipAddress: '192.168.1.42', metadata: { customer: 'NYC Bakeries Inc', items: 24, total: 589.76 } },
  { id: '16', timestamp: '2026-06-20 11:45:30', user: 'Frank Wilson', action: 'Updated', entityType: 'Product', entityId: 'PRD-015', description: 'Updated product price for Croissant', ipAddress: '198.51.100.67', metadata: { product: 'Croissant', oldPrice: 3.50, newPrice: 3.75 } },
  { id: '17', timestamp: '2026-06-20 10:30:00', user: 'Grace Lee', action: 'Deleted', entityType: 'Store', entityId: 'STR-002', description: 'Removed closed store location', ipAddress: '192.168.1.200', metadata: { store: 'Times Square Kiosk', closedDate: '2026-06-19' } },
  { id: '18', timestamp: '2026-06-20 09:00:00', user: 'Bob Martinez', action: 'Created', entityType: 'User', entityId: 'USR-020', description: 'Created new user account for John Doe', ipAddress: '10.0.0.22', metadata: { userName: 'John Doe', role: 'Staff', store: 'East Side Bakery' } },
  { id: '19', timestamp: '2026-06-20 08:15:00', user: 'Carol Chen', action: 'Updated', entityType: 'Inventory', entityId: 'INV-055', description: 'Adjusted inventory count for Sugar', ipAddress: '203.0.113.45', metadata: { product: 'Cane Sugar', before: 450, after: 420, reason: 'Physical count variance' } },
  { id: '20', timestamp: '2026-06-20 07:00:00', user: 'David Kim', action: 'Logged In', entityType: 'User', entityId: 'USR-004', description: 'User logged in from office workstation', ipAddress: '192.168.1.15', metadata: { device: 'iMac 27"', browser: 'Chrome 125' } },
  { id: '21', timestamp: '2026-06-19 22:00:00', user: 'Henry Patel', action: 'Updated', entityType: 'Order', entityId: 'ORD-1140', description: 'Updated shipping address for order', ipAddress: '192.168.1.100', metadata: { orderId: 'ORD-1140', oldAddress: '123 Main St', newAddress: '456 Oak Ave' } },
  { id: '22', timestamp: '2026-06-19 20:30:00', user: 'Eva Torres', action: 'Created', entityType: 'Product', entityId: 'PRD-043', description: 'Created new product "Chocolate Muffin"', ipAddress: '10.0.0.8', metadata: { productName: 'Chocolate Muffin', category: 'Pastry', price: 4.50 } },
  { id: '23', timestamp: '2026-06-19 18:00:00', user: 'Alice Johnson', action: 'Deleted', entityType: 'User', entityId: 'USR-018', description: 'Deactivated user account', ipAddress: '192.168.1.42', metadata: { user: 'Jane Smith', reason: 'Resigned', deactivatedBy: 'Alice Johnson' } },
  { id: '24', timestamp: '2026-06-19 16:00:00', user: 'Frank Wilson', action: 'Updated', entityType: 'Store', entityId: 'STR-001', description: 'Updated contact information for Downtown Bakery', ipAddress: '198.51.100.67', metadata: { store: 'Downtown Bakery', changes: { phone: '+1 (212) 555-9999', email: 'downtown@bakeryos.com' } } },
  { id: '25', timestamp: '2026-06-19 14:00:00', user: 'Grace Lee', action: 'Logged In', entityType: 'User', entityId: 'USR-011', description: 'First login after account activation', ipAddress: '172.16.0.50', metadata: { firstLogin: true, accountAge: '2 days' } },
];

const PAGE_SIZE = 20;

function SkeletonElement({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded bg-muted', className)} />;
}

function SkeletonAudit() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <SkeletonElement className="h-4 w-20" />
        <SkeletonElement className="h-4 w-4" />
        <SkeletonElement className="h-4 w-16" />
        <SkeletonElement className="h-4 w-4" />
        <SkeletonElement className="h-4 w-24" />
      </div>
      <SkeletonElement className="h-10 w-full" />
      <div className="grid grid-cols-3 gap-4">
        <SkeletonElement className="h-24 rounded-xl" />
        <SkeletonElement className="h-24 rounded-xl" />
        <SkeletonElement className="h-24 rounded-xl" />
      </div>
      <SkeletonElement className="h-10 w-full" />
      <SkeletonElement className="h-96 w-full rounded-xl" />
    </div>
  );
}

function AuditContent() {
  const [loaded, setLoaded] = useState(false);
  const { showToast } = useToast();
  const [actionFilter, setActionFilter] = useState<string>('All');
  const [entityFilter, setEntityFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const today = '2026-06-21';
  const todayEntries = auditEntries.filter((e) => e.timestamp.startsWith(today));
  const uniqueUsers = new Set(auditEntries.map((e) => e.user)).size;

  const filtered = auditEntries.filter((e) => {
    if (actionFilter !== 'All' && e.action !== actionFilter) return false;
    if (entityFilter !== 'All' && e.entityType !== entityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        e.user.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.entityId.toLowerCase().includes(q) ||
        e.ipAddress.includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  if (!loaded) return <SkeletonAudit />;

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">Audit</span>
      </nav>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
          <ScrollText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Audit Log</h1>
          <p className="text-sm text-muted-foreground">Track and review all system activities</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Events</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{auditEntries.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Today&apos;s Events</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{todayEntries.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Unique Users</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{uniqueUsers}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', ...actions].map((a) => (
            <button
              key={a}
              onClick={() => { setActionFilter(a); setPage(1); }}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                actionFilter === a
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground',
              )}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setAutoRefresh(!autoRefresh); }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
              autoRefresh
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground',
            )}
          >
            <RefreshCw className={cn('h-3.5 w-3.5', autoRefresh && 'animate-spin')} />
            Auto-refresh
          </button>
          <button
            onClick={() => showToast('success', 'Audit log exported successfully')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by user, description, entity ID, or IP..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <select
              value={entityFilter}
              onChange={(e) => { setEntityFilter(e.target.value); setPage(1); }}
              className="h-10 appearance-none rounded-lg border border-input bg-background py-2 pl-10 pr-8 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="All">All Entities</option>
              {entityTypes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
              className="h-10 rounded-lg border border-input bg-background py-2 pl-10 pr-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Entity Type</th>
              <th className="px-4 py-3 font-medium">Entity ID</th>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 font-medium">IP Address</th>
              <th className="w-10 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  No audit entries found matching your filters.
                </td>
              </tr>
            ) : (
              paginated.map((entry) => (
                <>
                  <tr
                    key={entry.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-muted/30 cursor-pointer"
                    onClick={() => setExpandedRow(expandedRow === entry.id ? null : entry.id)}
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        {entry.timestamp}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">{entry.user}</td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', actionBadgeColors[entry.action])}>
                        {entry.action}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-foreground">{entry.entityType}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-foreground">{entry.entityId}</td>
                    <td className="max-w-[240px] truncate px-4 py-3 text-foreground">{entry.description}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">{entry.ipAddress}</td>
                    <td className="px-4 py-3">
                      {expandedRow === entry.id
                        ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        : <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      }
                    </td>
                  </tr>
                  {expandedRow === entry.id && (
                    <tr key={`${entry.id}-meta`} className="bg-muted/20">
                      <td colSpan={8} className="px-4 py-3">
                        <div className="rounded-lg bg-muted/50 p-3">
                          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Metadata</p>
                          <pre className="overflow-x-auto text-xs text-foreground">
                            {JSON.stringify(entry.metadata, null, 2)}
                          </pre>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {Math.min(1, filtered.length) > 0 ? (safePage - 1) * PAGE_SIZE + 1 : 0} to{' '}
          {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} entries
        </p>
        <div className="flex gap-1">
          <button
            onClick={() => setPage(Math.max(1, safePage - 1))}
            disabled={safePage <= 1}
            className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const start = Math.max(1, safePage - 2);
            const p = start + i;
            if (p > totalPages) return null;
            return (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-sm transition-colors',
                  safePage === p
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-input bg-background text-foreground hover:bg-muted',
                )}
              >
                {p}
              </button>
            );
          })}
          <button
            onClick={() => setPage(Math.min(totalPages, safePage + 1))}
            disabled={safePage >= totalPages}
            className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AuditPage() {
  return <AuditContent />;
}
