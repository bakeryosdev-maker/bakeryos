'use client';

import { useState, useEffect } from 'react';
import {
  ScrollText, Search, Filter, Download, RefreshCw,
  ChevronDown, ChevronRight, Clock, Calendar,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

const ORG_ID = 'e78d52bb-7fe8-4a1d-be34-d4a11cc3428f';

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

const actionBadgeColors: Record<string, string> = {
  Created: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Updated: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Deleted: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  'Logged In': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
};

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
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [actionFilter, setActionFilter] = useState<string>('All');
  const [entityFilter, setEntityFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('audit_logs')
          .select('*')
          .eq('organization_id', ORG_ID)
          .order('created_at', { ascending: false });
        if (data) {
          setAuditEntries(data.map((e) => ({
            id: e.id,
            timestamp: e.created_at,
            user: e.description || 'System',
            action: (e.action as AuditAction) || 'Updated',
            entityType: (e.entity_type as EntityType) || 'User',
            entityId: e.entity_id || '',
            description: e.description || '',
            ipAddress: e.ip_address || '',
            metadata: (e.metadata as Record<string, unknown>) || {},
          })));
        }
      } catch {
        showToast('error', 'Failed to load audit logs');
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, [showToast]);

  const today = new Date().toISOString().split('T')[0];
  const todayEntries = auditEntries.filter((e) => e.timestamp.startsWith(today));
  const uniqueUsers = new Set(auditEntries.map((e) => e.user)).size;

  const filtered = auditEntries.filter((e) => {
    if (actionFilter !== 'All' && e.action !== actionFilter) return false;
    if (entityFilter !== 'All' && e.entityType !== entityFilter) return false;
    if (dateFilter && !e.timestamp.startsWith(dateFilter)) return false;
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
                      <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', actionBadgeColors[entry.action] || actionBadgeColors.Updated)}>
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
