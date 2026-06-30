'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2 } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { createBankDeposit } from '@/lib/supabase/actions';

interface FormData {
  session: string;
  amount: string;
  bankName: string;
  accountNumber: string;
  depositSlipNumber: string;
  depositedBy: string;
  notes: string;
}

interface DbSession { id: string; session_number: string; register_name: string; }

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
  const [sessions, setSessions] = useState<DbSession[]>([]);

  useEffect(() => {
    const supabase = createClient();
    async function fetchSessions() {
      const { data } = await supabase
        .from('cash_sessions')
        .select('id, session_number, cash_registers(name)')
        .eq('status', 'open')
        .order('opened_at', { ascending: false });
      setSessions((data ?? []).map((s: any) => ({
        id: s.id,
        session_number: s.session_number,
        register_name: s.cash_registers?.name ?? '—',
      })));
    }
    fetchSessions();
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
    if (!data.bankName.trim()) errs.bankName = 'Bank name is required';
    if (!data.amount || parseFloat(data.amount) <= 0) errs.amount = 'Amount must be greater than 0';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await createBankDeposit({
        session_id: data.session,
        bank_name: data.bankName,
        account_number: data.accountNumber || undefined,
        deposit_slip_number: data.depositSlipNumber || undefined,
        deposited_by: data.depositedBy || undefined,
        notes: data.notes || undefined,
        amount: parseFloat(data.amount),
      });
      showToast('success', 'Bank deposit recorded successfully!');
      router.push('/cash/deposits');
    } catch (err: any) {
      showToast('error', err.message || 'Failed to save deposit');
      setSaving(false);
    }
  }, [validate, data, showToast, router]);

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
                <option key={s.id} value={s.id}>{s.session_number} - {s.register_name}</option>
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
