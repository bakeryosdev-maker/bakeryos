'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2 } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

const sessions = [
  { value: 'CSH-26-00001', label: 'CSH-26-00001 - Main Counter' },
  { value: 'CSH-26-00002', label: 'CSH-26-00002 - Register 2' },
];

const categories = ['Supplies', 'Maintenance', 'Utilities', 'Cleaning', 'Marketing', 'Ingredients', 'Other'];

interface FormData {
  session: string;
  expenseCategory: string;
  amount: string;
  vendorName: string;
  receiptNumber: string;
  description: string;
}

function NewExpenseForm() {
  const router = useRouter();
  const [data, setData] = useState<FormData>({
    session: '',
    expenseCategory: '',
    amount: '',
    vendorName: '',
    receiptNumber: '',
    description: '',
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  const updateField = useCallback((updates: Partial<FormData>) => {
    setData((prev) => ({ ...prev, ...updates }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data.session) errs.session = 'Session is required';
    if (!data.expenseCategory) errs.expenseCategory = 'Category is required';
    if (!data.amount || parseFloat(data.amount) <= 0) errs.amount = 'Amount must be greater than 0';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Expense added successfully! Balance updated.');
      router.push('/cash/expenses');
    }, 1000);
  }, [validate, showToast, router]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Add Expense</h2>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <Select
              label="Session"
              value={data.session}
              onChange={(e) => updateField({ session: e.target.value })}
              error={errors.session}
            >
              <option value="">Select an open session</option>
              {sessions.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>
            <Select
              label="Expense Category"
              value={data.expenseCategory}
              onChange={(e) => updateField({ expenseCategory: e.target.value })}
              error={errors.expenseCategory}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
            <Input
              label="Amount"
              type="number"
              step={0.01}
              min={0}
              value={data.amount}
              onChange={(e) => updateField({ amount: e.target.value })}
              error={errors.amount}
              placeholder="0.00"
              required
            />
            <Input
              label="Vendor Name"
              value={data.vendorName}
              onChange={(e) => updateField({ vendorName: e.target.value })}
              placeholder="Vendor name"
            />
            <Input
              label="Receipt Number"
              value={data.receiptNumber}
              onChange={(e) => updateField({ receiptNumber: e.target.value })}
              placeholder="RCP-001"
            />
            <div className="sm:col-span-2">
              <Textarea
                label="Description"
                value={data.description}
                onChange={(e) => updateField({ description: e.target.value })}
                placeholder="Expense description..."
                rows={3}
              />
            </div>
          </div>

          <div className="mt-8 flex items-center justify-end border-t border-border pt-6">
            <button
              onClick={handleSave}
              disabled={saving}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all',
                'hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? 'Saving...' : 'Save Expense'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewExpensePage() {
  return <NewExpenseForm />;
}
