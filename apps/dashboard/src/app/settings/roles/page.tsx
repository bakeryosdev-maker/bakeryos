'use client';

import { useState, useEffect } from 'react';
import {
  Shield, Plus, Edit3, Trash2, Users, KeyRound, ChevronRight,
  X, Save, FolderClosed,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { createRole, deleteRole } from '@/lib/supabase/actions';

const ORG_ID = 'e78d52bb-7fe8-4a1d-be34-d4a11cc3428f';

interface RoleData {
  id: string;
  name: string;
  slug: string;
  description: string;
  priority: number;
  users: number;
  permissions: string[];
  isSystem: boolean;
}

interface NewRoleForm {
  name: string;
  slug: string;
  description: string;
}

const permissionModules = [
  { key: 'products', label: 'Products', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  { key: 'orders', label: 'Orders', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { key: 'inventory', label: 'Inventory', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  { key: 'employees', label: 'Employees', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  { key: 'stores', label: 'Stores', color: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400' },
  { key: 'suppliers', label: 'Suppliers', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
  { key: 'cash', label: 'Cash', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  { key: 'production', label: 'Production', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' },
  { key: 'reports', label: 'Reports', color: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' },
  { key: 'reconciliation', label: 'Reconciliation', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400' },
  { key: 'settings', label: 'Settings', color: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400' },
];

function getModuleColor(moduleKey: string): string {
  const m = permissionModules.find((pm) => pm.key === moduleKey);
  return m ? m.color : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
}

function getModuleLabel(moduleKey: string): string {
  const m = permissionModules.find((pm) => pm.key === moduleKey);
  return m ? m.label : moduleKey;
}

function groupPermissionsByModule(perms: string[]): Record<string, string[]> {
  const grouped: Record<string, string[]> = {};
  for (const p of perms) {
    const mod = p.split('.')[0];
    if (!grouped[mod]) grouped[mod] = [];
    grouped[mod].push(p);
  }
  return grouped;
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border">
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
        </td>
      ))}
    </tr>
  );
}

function PageContent() {
  const [loaded, setLoaded] = useState(false);
  const [roles, setRoles] = useState<RoleData[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<NewRoleForm>({ name: '', slug: '', description: '' });
  const { showToast } = useToast();

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: rolesData } = await supabase
          .from('roles')
          .select('*')
          .eq('organization_id', ORG_ID)
          .order('priority', { ascending: false });
        if (!rolesData) { setLoaded(true); return; }

        const { data: permLinks } = await supabase
          .from('role_permissions')
          .select('role_id, permission_id');
        const { data: allPerms } = await supabase
          .from('permissions')
          .select('id, code');
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, role');

        const permMap = new Map<string, string>();
        allPerms?.forEach((p) => permMap.set(p.id, p.code));

        const rolePermMap = new Map<string, string[]>();
        permLinks?.forEach((rp) => {
          const code = permMap.get(rp.permission_id);
          if (code) {
            const arr = rolePermMap.get(rp.role_id) || [];
            arr.push(code);
            rolePermMap.set(rp.role_id, arr);
          }
        });

        setRoles(rolesData.map((r) => {
          const perms = rolePermMap.get(r.id) || [];
          const userCount = profilesData?.filter((p) => p.role === r.slug).length || 0;
          return {
            id: r.id,
            name: r.name,
            slug: r.slug,
            description: r.description || '',
            priority: r.priority || 0,
            users: userCount,
            permissions: perms,
            isSystem: r.is_system || false,
          };
        }));
      } catch {
        showToast('error', 'Failed to load roles');
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, [showToast]);

  const handleCreate = async () => {
    if (!form.name.trim()) {
      showToast('error', 'Role name is required');
      return;
    }
    try {
      await createRole({
        organization_id: ORG_ID,
        name: form.name,
        slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
        description: form.description,
      });
      showToast('success', `Role "${form.name}" created successfully`);
      setShowModal(false);
      setForm({ name: '', slug: '', description: '' });
      const supabase = createClient();
      const { data: rolesData } = await supabase
        .from('roles')
        .select('*')
        .eq('organization_id', ORG_ID)
        .order('priority', { ascending: false });
      if (rolesData) {
        setRoles(rolesData.map((r) => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          description: r.description || '',
          priority: r.priority || 0,
          users: 0,
          permissions: [],
          isSystem: r.is_system || false,
        })));
      }
    } catch {
      showToast('error', 'Failed to create role');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await deleteRole(id);
      setRoles((prev) => prev.filter((r) => r.id !== id));
      showToast('info', `"${name}" deleted`);
    } catch {
      showToast('error', 'Failed to delete role');
    }
  };

  if (!loaded) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-96 animate-pulse rounded-lg bg-muted" />
        <div className="flex items-center justify-between">
          <div className="h-5 w-48 animate-pulse rounded bg-muted" />
          <div className="h-10 w-32 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr>
                {['Name', 'Slug', 'Description', 'Priority', 'Users', 'Permissions', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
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
        <span className="text-foreground">Roles</span>
      </nav>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-foreground">
            <Shield className="h-8 w-8 text-primary" />
            Roles
          </h1>
          <p className="mt-1 text-muted-foreground">Create and manage user roles with granular permissions</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Create Role
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Slug</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Description</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Priority</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Users</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Permissions</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {roles.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center text-muted-foreground">
                  <Shield className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
                  <p className="text-lg font-medium text-foreground">No roles yet</p>
                  <p className="mt-1 text-sm">Create your first role to get started.</p>
                </td>
              </tr>
            ) : (
              roles.map((role) => {
                const grouped = groupPermissionsByModule(role.permissions);
                const moduleKeys = Object.keys(grouped);
                return (
                  <tr key={role.id} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Shield className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{role.name}</p>
                          {role.isSystem && (
                            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">System</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{role.slug}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground max-w-[200px] truncate">{role.description}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                        {role.priority}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        {role.users}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {moduleKeys.map((mod) => (
                          <span
                            key={mod}
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${getModuleColor(mod)}`}
                            title={`${getModuleLabel(mod)}: ${grouped[mod].length} permissions`}
                          >
                            <FolderClosed className="h-2.5 w-2.5" />
                            {getModuleLabel(mod)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => showToast('info', `Edit "${role.name}" — form would open`)}
                          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          title="Edit role"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(role.id, role.name)}
                          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-red-600"
                          title="Delete role"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Permission Summary</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {roles.map((role) => {
            const grouped = groupPermissionsByModule(role.permissions);
            const totalPerms = role.permissions.length;
            return (
              <div key={role.id} className="rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">{role.name}</h3>
                  <KeyRound className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="mb-3 text-xs text-muted-foreground">{totalPerms} permission{totalPerms !== 1 ? 's' : ''}</p>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(grouped).map(([mod, perms]) => (
                    <span
                      key={mod}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${getModuleColor(mod)}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {getModuleLabel(mod)} ({perms.length})
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Create Role</h2>
              <button
                onClick={() => { setShowModal(false); setForm({ name: '', slug: '', description: '' }); }}
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Role Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  placeholder="e.g. Inventory Manager"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="inventory-manager"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <p className="mt-1 text-xs text-muted-foreground">Auto-generated from name, can be edited</p>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the role's responsibilities..."
                  rows={3}
                  className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => { setShowModal(false); setForm({ name: '', slug: '', description: '' }); }}
                  className="rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  <Save className="h-4 w-4" />
                  Create Role
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return <PageContent />;
}
