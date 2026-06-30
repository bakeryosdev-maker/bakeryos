'use client';

import { useState, useEffect } from 'react';
import {
  KeyRound, Search, ChevronRight, ChevronDown, Filter, Users, Shield,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

const ORG_ID = 'e78d52bb-7fe8-4a1d-be34-d4a11cc3428f';

interface PermissionData {
  code: string;
  name: string;
  description: string;
  module: string;
  isSystem: boolean;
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

interface ModuleGroup {
  key: string;
  label: string;
  color: string;
  permissions: PermissionData[];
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
  const [permissions, setPermissions] = useState<PermissionData[]>([]);
  const [assignedRoles, setAssignedRoles] = useState<Record<string, string[]>>({});
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const { showToast } = useToast();

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: permsData } = await supabase
          .from('permissions')
          .select('*')
          .order('module');
        if (permsData) {
          setPermissions(permsData.map((p) => ({
            code: p.code,
            name: p.name,
            description: p.description || '',
            module: p.module || 'settings',
            isSystem: p.is_system || false,
          })));
        }

        const { data: rolesData } = await supabase
          .from('roles')
          .select('id, name')
          .eq('organization_id', ORG_ID);
        const { data: permLinks } = await supabase
          .from('role_permissions')
          .select('role_id, permission_id');
        const { data: allPerms } = await supabase
          .from('permissions')
          .select('id, code');

        const permIdToCode = new Map<string, string>();
        allPerms?.forEach((p) => permIdToCode.set(p.id, p.code));
        const roleIdToName = new Map<string, string>();
        rolesData?.forEach((r) => roleIdToName.set(r.id, r.name));

        const roleMap: Record<string, string[]> = {};
        permLinks?.forEach((rp) => {
          const code = permIdToCode.get(rp.permission_id);
          const roleName = roleIdToName.get(rp.role_id);
          if (code && roleName) {
            if (!roleMap[code]) roleMap[code] = [];
            roleMap[code].push(roleName);
          }
        });
        setAssignedRoles(roleMap);
      } catch {
        showToast('error', 'Failed to load permissions');
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, [showToast]);

  const toggleCollapse = (key: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const groups: ModuleGroup[] = [];
  const map: Record<string, ModuleGroup> = {};
  for (const p of permissions) {
    if (!map[p.module]) {
      const cfg = moduleConfig[p.module] || { label: p.module, color: '' };
      map[p.module] = { key: p.module, label: cfg.label, color: cfg.color, permissions: [] };
      groups.push(map[p.module]);
    }
    map[p.module].permissions.push(p);
  }
  const sortedGroups = moduleOrder.filter((k) => map[k]).map((k) => map[k]);

  const filtered = sortedGroups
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
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/settings" className="transition-colors hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">Permissions</span>
      </nav>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-foreground">
            <KeyRound className="h-8 w-8 text-primary" />
            Permissions
          </h1>
          <p className="mt-1 text-muted-foreground">
            {totalPermissions} system permissions across {sortedGroups.length} modules
          </p>
        </div>
      </div>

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
