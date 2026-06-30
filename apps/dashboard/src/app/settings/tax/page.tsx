'use client';

import { useState, useEffect } from 'react';
import {
  IndianRupee, Plus, ToggleLeft, Calendar, Percent, ChevronRight, X, Search,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';
import { upsertTaxRate, toggleTaxRateActive, setDefaultTaxRate } from '@/lib/supabase/actions';

const ORG_ID = 'e78d52bb-7fe8-4a1d-be34-d4a11cc3428f';

type TaxType = 'GST' | 'VAT' | 'Service Tax' | 'Customs';

interface TaxRate {
  id: string;
  name: string;
  code: string;
  rate: number;
  type: TaxType;
  isDefault: boolean;
  isActive: boolean;
  effectiveFrom: string;
  effectiveTo: string;
}

type FormMode = 'add' | 'edit';

interface FormData {
  name: string;
  code: string;
  rate: string;
  type: TaxType;
  isDefault: boolean;
  effectiveFrom: string;
  effectiveTo: string;
}

const emptyForm: FormData = {
  name: '',
  code: '',
  rate: '',
  type: 'GST',
  isDefault: false,
  effectiveFrom: '',
  effectiveTo: '',
};

const typeBadge: Record<TaxType, { bg: string; text: string }> = {
  GST: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400' },
  VAT: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400' },
  'Service Tax': { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400' },
  Customs: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400' },
};

function SkeletonTax() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="animate-pulse space-y-3">
        <div className="h-10 w-48 rounded bg-muted" />
        <div className="h-64 rounded-xl bg-muted" />
      </div>
    </div>
  );
}

function TaxContent() {
  const [loaded, setLoaded] = useState(false);
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('add');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const { showToast } = useToast();

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('tax_rates')
          .select('*')
          .eq('organization_id', ORG_ID)
          .order('created_at', { ascending: false });
        if (data) {
          setTaxRates(data.map((t) => ({
            id: t.id,
            name: t.name,
            code: t.code,
            rate: t.rate,
            type: (t.type as TaxType) || 'GST',
            isDefault: t.is_default,
            isActive: t.is_active,
            effectiveFrom: t.effective_from || '',
            effectiveTo: t.effective_to || '',
          })));
        }
      } catch {
        showToast('error', 'Failed to load tax rates');
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, [showToast]);

  const activeCount = taxRates.filter((t) => t.isActive).length;
  const defaultRate = taxRates.find((t) => t.isDefault);

  const openAddModal = () => {
    setFormMode('add');
    setEditingId(null);
    setFormData(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (tax: TaxRate) => {
    setFormMode('edit');
    setEditingId(tax.id);
    setFormData({
      name: tax.name,
      code: tax.code,
      rate: String(tax.rate),
      type: tax.type,
      isDefault: tax.isDefault,
      effectiveFrom: tax.effectiveFrom,
      effectiveTo: tax.effectiveTo,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.code || !formData.rate || !formData.effectiveFrom) {
      showToast('error', 'Please fill in all required fields');
      return;
    }
    try {
      if (formData.isDefault) {
        await setDefaultTaxRate(ORG_ID, editingId || '');
      }
      await upsertTaxRate({
        id: editingId || undefined,
        organization_id: ORG_ID,
        name: formData.name,
        code: formData.code,
        rate: Number(formData.rate),
        type: formData.type,
        is_default: formData.isDefault,
        effective_from: formData.effectiveFrom,
        effective_to: formData.effectiveTo || undefined,
      });
      const supabase = createClient();
      const { data } = await supabase
        .from('tax_rates')
        .select('*')
        .eq('organization_id', ORG_ID)
        .order('created_at', { ascending: false });
      if (data) {
        setTaxRates(data.map((t) => ({
          id: t.id,
          name: t.name,
          code: t.code,
          rate: t.rate,
          type: (t.type as TaxType) || 'GST',
          isDefault: t.is_default,
          isActive: t.is_active,
          effectiveFrom: t.effective_from || '',
          effectiveTo: t.effective_to || '',
        })));
      }
      showToast('success', formMode === 'add' ? 'Tax rate added successfully' : 'Tax rate updated successfully');
      setModalOpen(false);
    } catch {
      showToast('error', 'Failed to save tax rate');
    }
  };

  const toggleActive = async (id: string) => {
    const tax = taxRates.find((t) => t.id === id);
    if (!tax) return;
    try {
      await toggleTaxRateActive(id, !tax.isActive);
      setTaxRates((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t)),
      );
      showToast('info', 'Tax rate status updated');
    } catch {
      showToast('error', 'Failed to update tax rate status');
    }
  };

  if (!loaded) return <SkeletonTax />;

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">Tax</span>
      </nav>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <IndianRupee className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Tax Rates</p>
              <p className="text-2xl font-bold text-foreground">{taxRates.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <ToggleLeft className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Rates</p>
              <p className="text-2xl font-bold text-foreground">{activeCount}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <Percent className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Default Rate</p>
              <p className="text-2xl font-bold text-foreground">
                {defaultRate ? `${defaultRate.name} (${defaultRate.rate}%)` : 'None'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tax rates..."
            className="h-9 w-64 rounded-lg border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Tax Rate
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Code</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Rate %</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Default</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Active</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Effective From</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Effective To</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {taxRates.map((tax) => {
                const badge = typeBadge[tax.type];
                return (
                  <tr key={tax.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-foreground">{tax.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{tax.code}</td>
                    <td className="px-4 py-3 text-foreground">{tax.rate}%</td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', badge.bg, badge.text)}>
                        {tax.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {tax.isDefault ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                          <IndianRupee className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span className="text-muted-foreground/50">&mdash;</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleActive(tax.id)}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all',
                          tax.isActive
                            ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80',
                        )}
                      >
                        <ToggleLeft className="h-3.5 w-3.5" />
                        {tax.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{tax.effectiveFrom}</td>
                    <td className="px-4 py-3 text-muted-foreground">{tax.effectiveTo || <span className="text-muted-foreground/50">&mdash;</span>}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openEditModal(tax)}
                        className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {taxRates.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <IndianRupee className="mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No tax rates configured</p>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border bg-card p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">
                {formMode === 'add' ? 'Add Tax Rate' : 'Edit Tax Rate'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Name <span className="text-destructive">*</span></label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. CGST"
                    className="h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Code <span className="text-destructive">*</span></label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData((f) => ({ ...f, code: e.target.value }))}
                    placeholder="e.g. CGST"
                    className="h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Rate (%) <span className="text-destructive">*</span></label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rate}
                    onChange={(e) => setFormData((f) => ({ ...f, rate: e.target.value }))}
                    placeholder="9"
                    className="h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Type <span className="text-destructive">*</span></label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData((f) => ({ ...f, type: e.target.value as TaxType }))}
                    className="h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="GST">GST</option>
                    <option value="VAT">VAT</option>
                    <option value="Service Tax">Service Tax</option>
                    <option value="Customs">Customs</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Effective From <span className="text-destructive">*</span></label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="date"
                      value={formData.effectiveFrom}
                      onChange={(e) => setFormData((f) => ({ ...f, effectiveFrom: e.target.value }))}
                      className="h-9 w-full rounded-lg border bg-background pl-9 pr-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Effective To</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="date"
                      value={formData.effectiveTo}
                      onChange={(e) => setFormData((f) => ({ ...f, effectiveTo: e.target.value }))}
                      className="h-9 w-full rounded-lg border bg-background pl-9 pr-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData((f) => ({ ...f, isDefault: e.target.checked }))}
                  className="h-4 w-4 rounded border-muted-foreground text-primary focus:ring-primary"
                />
                <span className="text-sm text-foreground">Set as default tax rate</span>
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {formMode === 'add' ? 'Add Tax Rate' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TaxPage() {
  return <TaxContent />;
}
