'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, ArrowUpFromLine } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface FormData {
  session: string;
  amount: string;
  reason: string;
  description: string;
}

const sessions = [
  { value: 'CSH-26-00001', label: 'CSH-26-00001 - Main Counter' },
  { value: 'CSH-26-00002', label: 'CSH-26-00002 - Register 2' },
];

const reasonOptions = [
  'Owner Pickup',
  'Manager Withdrawal',
  'Transfer to Other Register',
  'Cash Deposit Prep',
  'Other',
];

const currentBalance = 45280;

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-20 rounded bg-muted" />
            <div className="h-10 w-full rounded-lg bg-muted" />
          </div>
        ))}
      </div>
      <div className="h-24 w-full rounded-lg bg-muted" />
      <div className="h-10 w-32 rounded-lg bg-muted" />
    </div>
  );
}

function NewWithdrawalForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<FormData>({
    session: '',
    amount: '',
    reason: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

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
    if (!data.amount || parseFloat(data.amount) <= 0) errs.amount = 'Amount must be greater than 0';
    if (!data.reason) errs.reason = 'Reason is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', `Withdrawal of ₹${parseFloat(data.amount).toLocaleString('en-IN')} created. New balance: ₹${(currentBalance - parseFloat(data.amount)).toLocaleString('en-IN')}`);
      router.push('/cash/sessions');
    }, 1000);
  }, [validate, data, showToast, router]);

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ArrowUpFromLine className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">New Withdrawal</h2>
              <p className="text-sm text-muted-foreground">Process a cash withdrawal from a register session</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6 rounded-lg bg-muted/50 px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Current Register Balance:{' '}
              <span className="font-semibold text-foreground">
                ₹{currentBalance.toLocaleString('en-IN')}
              </span>
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Select
              label="Session"
              value={data.session}
              onChange={(e) => updateField({ session: e.target.value })}
              error={errors.session}
            >
              <option value="">Select open session</option>
              {sessions.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>

            <Input
              label="Amount (₹)"
              type="number"
              step="0.01"
              required
              value={data.amount}
              onChange={(e) => updateField({ amount: e.target.value })}
              error={errors.amount}
              placeholder="0.00"
            />

            <Select
              label="Reason"
              value={data.reason}
              onChange={(e) => updateField({ reason: e.target.value })}
              error={errors.reason}
            >
              <option value="">Select reason</option>
              {reasonOptions.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </Select>

            <div className="sm:col-span-2">
              <Textarea
                label="Description"
                value={data.description}
                onChange={(e) => updateField({ description: e.target.value })}
                placeholder="Optional description for this withdrawal..."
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
              {saving ? 'Processing...' : 'Save Withdrawal'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewWithdrawalPage() {
  return <NewWithdrawalForm />;
}
