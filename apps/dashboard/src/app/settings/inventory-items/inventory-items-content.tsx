'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  X,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Input, Select } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  addMasterInventoryItem,
  updateMasterInventoryItem,
  deleteMasterInventoryItem,
  type MasterInventoryItem,
} from '@/lib/supabase/actions';

const UNITS = ['kg', 'L', 'Nos', 'g', 'ml', 'unit'];

const MIGRATION_SQL = `CREATE TABLE IF NOT EXISTS master_inventory_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category    TEXT NOT NULL,
  code        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  unit        TEXT NOT NULL DEFAULT 'unit',
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_master_inventory_items_category ON master_inventory_items(category) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_master_inventory_items_code ON master_inventory_items(code) WHERE deleted_at IS NULL;

ALTER TABLE public.master_inventory_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY master_inventory_items_select ON public.master_inventory_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY master_inventory_items_insert ON public.master_inventory_items FOR INSERT
  WITH CHECK (authorize_role('manager'));

CREATE POLICY master_inventory_items_update ON public.master_inventory_items FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

CREATE POLICY master_inventory_items_delete ON public.master_inventory_items FOR DELETE
  USING (authorize_role('admin'));

CREATE TRIGGER trg_master_inventory_items_before_update
  BEFORE UPDATE ON master_inventory_items FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();`;

interface InventoryItemsContentProps {
  items: MasterInventoryItem[];
  needsMigration?: boolean;
}

export function InventoryItemsContent({ items: initialItems, needsMigration = false }: InventoryItemsContentProps) {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterInventoryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ category: '', code: '', name: '', unit: 'kg' });
  const [tableMissing, setTableMissing] = useState(needsMigration);
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const categories = useMemo(() => {
    const cats = [...new Set(items.map((i) => i.category))].sort();
    return ['All', ...cats];
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = search.toLowerCase();
      if (q && !item.name.toLowerCase().includes(q) && !item.code.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [items, search, categoryFilter]);

  const openAdd = () => {
    setEditingItem(null);
    setForm({ category: '', code: '', name: '', unit: 'kg' });
    setShowModal(true);
  };

  const openEdit = (item: MasterInventoryItem) => {
    setEditingItem(item);
    setForm({ category: item.category, code: item.code, name: item.name, unit: item.unit });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.category.trim()) { showToast('error', 'Category is required.'); return; }
    if (!form.code.trim()) { showToast('error', 'Code is required.'); return; }
    if (!form.name.trim()) { showToast('error', 'Name is required.'); return; }

    setSaving(true);
    try {
      if (editingItem) {
        await updateMasterInventoryItem(editingItem.id, form);
        setItems((prev) => prev.map((i) => (i.id === editingItem.id ? { ...i, ...form } : i)));
        showToast('success', 'Item updated.');
      } else {
        const id = await addMasterInventoryItem(form);
        setItems((prev) => [...prev, { id, ...form, is_active: true }]);
        showToast('success', 'Item added.');
      }
      setShowModal(false);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await deleteMasterInventoryItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      showToast('success', 'Item deleted.');
    } catch {
      showToast('error', 'Failed to delete.');
    }
  };

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(MIGRATION_SQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {tableMissing && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 dark:border-amber-700 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                Database table not found
              </h3>
              <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
                The <code className="rounded bg-amber-100 px-1 font-mono text-xs dark:bg-amber-900">master_inventory_items</code> table
                hasn&apos;t been created yet. Run the migration below in the Supabase SQL Editor.
              </p>
              <div className="mt-4 space-y-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-800 shadow-sm transition-colors hover:bg-amber-100 dark:border-amber-600 dark:bg-amber-900 dark:text-amber-200"
                  >
                    {copied ? 'Copied!' : 'Copy SQL'}
                  </button>
                  <a
                    href={`https://supabase.com/dashboard/project/zdozlpkpzvimiarcqcgh/sql/new`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-amber-700"
                  >
                    Open SQL Editor
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <pre className="max-h-48 overflow-auto rounded-lg border border-amber-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
                  {MIGRATION_SQL}
                </pre>
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  After running, refresh this page.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Master Inventory List</h2>
            <p className="text-sm text-muted-foreground">{items.length} items across {categories.length - 1} categories</p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add Item
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by name, code, or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Code</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Unit</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        {item.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-foreground">{item.code}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">{item.name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{item.unit}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.name)}
                          className="rounded-lg px-2 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground">
                      {items.length === 0 ? 'No items yet. Click "Add Item" to start.' : 'No items match your search.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl border bg-background p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">
                  {editingItem ? 'Edit Item' : 'Add Item'}
                </h3>
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg p-1 text-muted-foreground hover:text-foreground">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <Input
                  label="Category *"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  placeholder="e.g. Flour, Dairy, Sugar"
                />
                <Input
                  label="Code *"
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. ING001"
                  disabled={!!editingItem}
                />
                <Input
                  label="Name *"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Maida (Refined Flour)"
                />
                <Select
                  label="Unit *"
                  value={form.unit}
                  onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </Select>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                  )}
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {saving ? 'Saving...' : editingItem ? 'Update' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
