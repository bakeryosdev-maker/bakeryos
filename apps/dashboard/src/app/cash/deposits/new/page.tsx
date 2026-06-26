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

interface FormData {
  session: string;
  amount: string;
  bankName: string;
  accountNumber: string;
  depositSlipNumber: string;
  depositedBy: string;
  notes: string;
}

function NewDepositForm() {
  const router = useRouter();
  const [data, setData] = useState<FormData>({
    session: '',
    amount: '',
    bankName: '',
    accountNumber: '',
    depositSlipNumber: '',
    depositedBy: '',
    notes: '',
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
    if (!data.bankName.trim()) errs.bankName = 'Bank name is required';
    if (!data.amount || parseFloat(data.amount) <= 0) errs.amount = 'Amount must be greater than 0';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Bank deposit recorded successfully!');
      router.push('/cash/deposits');
    }, 1000);
  }, [validate, showToast, router]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">New Bank Deposit</h2>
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
              label="Bank Name"
              value={data.bankName}
              onChange={(e) => updateField({ bankName: e.target.value })}
              error={errors.bankName}
              placeholder="State Bank of India"
              required
            />
            <Input
              label="Account Number"
              value={data.accountNumber}
              onChange={(e) => updateField({ accountNumber: e.target.value })}
              placeholder="XXXXXXXXXX1234"
            />
            <Input
              label="Deposit Slip Number"
              value={data.depositSlipNumber}
              onChange={(e) => updateField({ depositSlipNumber: e.target.value })}
              placeholder="SLP-001"
            />
            <Input
              label="Deposited By"
              value={data.depositedBy}
              onChange={(e) => updateField({ depositedBy: e.target.value })}
              placeholder="Employee name"
            />
            <div className="sm:col-span-2">
              <Textarea
                label="Notes"
                value={data.notes}
                onChange={(e) => updateField({ notes: e.target.value })}
                placeholder="Additional notes..."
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
              {saving ? 'Saving...' : 'Save Deposit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewDepositPage() {
  return <NewDepositForm />;
}
