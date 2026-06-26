'use client';

import { useState, useEffect } from 'react';
import {
  KeyRound, Search, ChevronRight, ChevronDown, Filter, Users, Shield,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';

interface PermissionData {
  code: string;
  name: string;
  description: string;
  module: string;
  isSystem: boolean;
}

const permissions: PermissionData[] = [
  { code: 'products.view', name: 'View Products', description: 'View product catalog', module: 'products', isSystem: true },
  { code: 'products.create', name: 'Create Products', description: 'Add new products', module: 'products', isSystem: true },
  { code: 'products.edit', name: 'Edit Products', description: 'Modify existing products', module: 'products', isSystem: true },
  { code: 'products.delete', name: 'Delete Products', description: 'Remove products', module: 'products', isSystem: true },
  { code: 'orders.view', name: 'View Orders', description: 'View order list', module: 'orders', isSystem: true },
  { code: 'orders.create', name: 'Create Orders', description: 'Place new orders', module: 'orders', isSystem: true },
  { code: 'orders.edit', name: 'Edit Orders', description: 'Modify orders', module: 'orders', isSystem: true },
  { code: 'orders.cancel', name: 'Cancel Orders', description: 'Cancel existing orders', module: 'orders', isSystem: true },
  { code: 'inventory.view', name: 'View Inventory', description: 'View inventory levels', module: 'inventory', isSystem: true },
  { code: 'inventory.edit', name: 'Edit Inventory', description: 'Adjust inventory', module: 'inventory', isSystem: true },
  { code: 'inventory.transfer', name: 'Transfer Stock', description: 'Transfer stock between stores', module: 'inventory', isSystem: true },
  { code: 'employees.view', name: 'View Employees', description: 'View employee list', module: 'employees', isSystem: true },
  { code: 'employees.create', name: 'Create Employees', description: 'Add new employees', module: 'employees', isSystem: true },
  { code: 'employees.edit', name: 'Edit Employees', description: 'Modify employee details', module: 'employees', isSystem: true },
  { code: 'employees.delete', name: 'Delete Employees', description: 'Remove employees', module: 'employees', isSystem: true },
  { code: 'stores.view', name: 'View Stores', description: 'View store list', module: 'stores', isSystem: true },
  { code: 'stores.edit', name: 'Edit Stores', description: 'Modify store settings', module: 'stores', isSystem: true },
  { code: 'suppliers.view', name: 'View Suppliers', description: 'View supplier list', module: 'suppliers', isSystem: true },
  { code: 'suppliers.create', name: 'Create Suppliers', description: 'Add new suppliers', module: 'suppliers', isSystem: true },
  { code: 'suppliers.edit', name: 'Edit Suppliers', description: 'Modify supplier details', module: 'suppliers', isSystem: true },
  { code: 'cash.view', name: 'View Cash', description: 'View cash register data', module: 'cash', isSystem: true },
  { code: 'cash.edit', name: 'Manage Cash', description: 'Manage cash sessions and expenses', module: 'cash', isSystem: true },
  { code: 'production.view', name: 'View Production', description: 'View production batches', module: 'production', isSystem: true },
  { code: 'production.edit', name: 'Manage Production', description: 'Manage production batches and recipes', module: 'production', isSystem: true },
  { code: 'reports.view', name: 'View Reports', description: 'View reports and analytics', module: 'reports', isSystem: true },
  { code: 'reports.export', name: 'Export Reports', description: 'Export reports as CSV/PDF', module: 'reports', isSystem: true },
  { code: 'reconciliation.view', name: 'View Reconciliation', description: 'View reconciliation data', module: 'reconciliation', isSystem: true },
  { code: 'reconciliation.edit', name: 'Do Reconciliation', description: 'Perform daily reconciliation', module: 'reconciliation', isSystem: true },
  { code: 'settings.view', name: 'View Settings', description: 'View system settings', module: 'settings', isSystem: true },
  { code: 'settings.edit', name: 'Edit Settings', description: 'Modify system settings', module: 'settings', isSystem: true },
  { code: 'roles.manage', name: 'Manage Roles', description: 'Create and edit roles', module: 'settings', isSystem: true },
  { code: 'permissions.manage', name: 'Manage Permissions', description: 'Assign permissions to roles', module: 'settings', isSystem: true },
  { code: 'audit.view', name: 'View Audit Log', description: 'View audit trail', module: 'settings', isSystem: true },
  { code: 'backup.manage', name: 'Manage Backups', description: 'Create and restore backups', module: 'settings', isSystem: true },
  { code: 'users.manage', name: 'Manage Users', description: 'Manage user accounts', module: 'settings', isSystem: true },
];

const assignedRoles: Record<string, string[]> = {
  'products.view': ['Admin', 'Manager', 'Staff', 'Store Manager', 'Accountant'],
  'products.create': ['Admin', 'Manager', 'Store Manager'],
  'products.edit': ['Admin', 'Manager', 'Store Manager'],
  'products.delete': ['Admin'],
  'orders.view': ['Admin', 'Manager', 'Staff', 'Store Manager', 'Accountant'],
  'orders.create': ['Admin', 'Manager', 'Staff', 'Store Manager'],
  'orders.edit': ['Admin', 'Manager', 'Store Manager'],
  'orders.cancel': ['Admin', 'Manager', 'Store Manager'],
  'inventory.view': ['Admin', 'Manager', 'Staff', 'Store Manager', 'Accountant'],
  'inventory.edit': ['Admin', 'Manager', 'Store Manager'],
  'inventory.transfer': ['Admin', 'Manager', 'Store Manager'],
  'employees.view': ['Admin', 'Manager', 'Store Manager'],
  'employees.create': ['Admin'],
  'employees.edit': ['Admin'],
  'employees.delete': ['Admin'],
  'stores.view': ['Admin', 'Manager', 'Store Manager'],
  'stores.edit': ['Admin', 'Store Manager'],
  'suppliers.view': ['Admin', 'Manager'],
  'suppliers.create': ['Admin'],
  'suppliers.edit': ['Admin'],
  'cash.view': ['Admin', 'Manager', 'Staff', 'Store Manager', 'Accountant'],
  'cash.edit': ['Admin', 'Manager', 'Store Manager', 'Accountant'],
  'production.view': ['Admin', 'Manager', 'Staff', 'Store Manager'],
  'production.edit': ['Admin', 'Manager', 'Store Manager'],
  'reports.view': ['Admin', 'Manager', 'Store Manager', 'Accountant'],
  'reports.export': ['Admin', 'Manager', 'Accountant'],
  'reconciliation.view': ['Admin', 'Manager', 'Accountant'],
  'reconciliation.edit': ['Admin', 'Manager', 'Accountant'],
  'settings.view': ['Admin', 'Manager', 'Accountant'],
  'settings.edit': ['Admin'],
  'roles.manage': ['Admin'],
  'permissions.manage': ['Admin'],
  'audit.view': ['Admin'],
  'backup.manage': ['Admin'],
  'users.manage': ['Admin'],
};

interface ModuleGroup {
  key: string;
  label: string;
  color: string;
  permissions: PermissionData[];
}

const moduleConfig: Record<string, { label: string; color: string }> = {
  products: { label: 'Products', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800' },
  orders: { label: 'Orders', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800' },
  inventory: { label: 'Inventory', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800' },
  employees: { label: 'Employees', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800' },
  stores: { label: 'Stores', color: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 border-teal-200 dark:border-teal-800' },
  suppliers: { label: 'Suppliers', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800' },
  cash: { label: 'Cash', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800' },
  production: { label: 'Production', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800' },
  reports: { label: 'Reports', color: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200 dark:border-rose-800' },
  reconciliation: { label: 'Reconciliation', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800' },
  settings: { label: 'Settings', color: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400 border-slate-200 dark:border-slate-800' },
};

const moduleOrder = ['products', 'orders', 'inventory', 'employees', 'stores', 'suppliers', 'cash', 'production', 'reports', 'reconciliation', 'settings'];

function groupByModule(): ModuleGroup[] {
  const map: Record<string, ModuleGroup> = {};
  for (const p of permissions) {
    if (!map[p.module]) {
      const cfg = moduleConfig[p.module] || { label: p.module, color: '' };
      map[p.module] = { key: p.module, label: cfg.label, color: cfg.color, permissions: [] };
    }
    map[p.module].permissions.push(p);
  }
  return moduleOrder.filter((k) => map[k]).map((k) => map[k]);
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border">
      {Array.from({ length: 4 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
        </td>
      ))}
    </tr>
  );
}

function PageContent() {
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const toggleCollapse = (key: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const groups = groupByModule();
  const filtered = groups
    .map((g) => ({
      ...g,
      permissions: g.permissions.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.code.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase()),
      ),
    }))
    .filter((g) => g.permissions.length > 0);

  const totalPermissions = permissions.length;

  if (!loaded) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-96 animate-pulse rounded-lg bg-muted" />
        <div className="h-5 w-64 animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr>
                {['Permission', 'Code', 'Description', 'Assigned Roles'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/settings" className="transition-colors hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">Permissions</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-foreground">
            <KeyRound className="h-8 w-8 text-primary" />
            Permissions
          </h1>
          <p className="mt-1 text-muted-foreground">
            {totalPermissions} system permissions across {groups.length} modules
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by permission name, code, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Module Groups */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border bg-card py-16 text-center text-muted-foreground">
          <KeyRound className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
          <p className="text-lg font-medium text-foreground">No permissions found</p>
          <p className="mt-1 text-sm">Try adjusting your search query.</p>
        </div>
      ) : (
        filtered.map((group) => {
          const isCollapsed = collapsed.has(group.key);
          return (
            <div key={group.key} className="overflow-hidden rounded-xl border bg-card shadow-sm">
              {/* Module Header */}
              <button
                onClick={() => toggleCollapse(group.key)}
                className={`flex w-full items-center justify-between border-b px-5 py-3 text-left text-sm font-semibold transition-colors hover:brightness-95 ${group.color}`}
              >
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  <span>{group.label}</span>
                  <span className="ml-1.5 rounded-full bg-black/10 px-2 py-0.5 text-[11px] font-medium dark:bg-white/10">
                    {group.permissions.length}
                  </span>
                </div>
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {/* Permission Table */}
              {!isCollapsed && (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-border">
                    <thead>
                      <tr className="bg-muted/30">
                        <th className="px-4 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Permission</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Code</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Description</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Assigned Roles</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {group.permissions.map((perm) => {
                        const roles = assignedRoles[perm.code] || [];
                        return (
                          <tr key={perm.code} className="transition-colors hover:bg-muted/20">
                            <td className="whitespace-nowrap px-4 py-3">
                              <div className="flex items-center gap-2">
                                <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="text-sm font-medium text-foreground">{perm.name}</span>
                                {perm.isSystem && (
                                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                                    System
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{perm.code}</code>
                            </td>
                            <td className="px-4 py-3 text-sm text-muted-foreground max-w-[240px] truncate">
                              {perm.description}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1">
                                {roles.length === 0 ? (
                                  <span className="text-xs text-muted-foreground">—</span>
                                ) : (
                                  roles.map((role) => (
                                    <span
                                      key={role}
                                      className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-foreground"
                                    >
                                      <Users className="h-2.5 w-2.5" />
                                      {role}
                                    </span>
                                  ))
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Showing {filtered.reduce((acc, g) => acc + g.permissions.length, 0)} of {totalPermissions} permissions</span>
        <span className="inline-flex items-center gap-1.5">
          <Filter className="h-3.5 w-3.5" />
          Filtered by module
        </span>
      </div>
    </div>
  );
}

export default function Page() {
  return <PageContent />;
}
