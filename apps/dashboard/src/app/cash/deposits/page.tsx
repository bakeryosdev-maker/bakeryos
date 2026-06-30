'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { createClient } from '@/lib/supabase/client';

interface DepositData {
  id: string;
  session_number: string;
  bank_name: string;
  account_number: string | null;
  deposit_slip_number: string | null;
  amount: number;
  deposited_by: string | null;
  created_at: string;
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 w-36 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="animate-pulse space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-10 w-24 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DepositListPage() {
  const [loading, setLoading] = useState(true);
  const [deposits, setDeposits] = useState<DepositData[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    async function fetchDeposits() {
      const { data, error } = await supabase
        .from('bank_deposits')
        .select('id, bank_name, account_number, deposit_slip_number, deposited_by, created_at, amount:cash_transactions(amount), session_number:cash_transactions!inner(cash_sessions(session_number))')
        .order('created_at', { ascending: false });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      const mapped: DepositData[] = (data ?? []).map((d: any) => ({
        id: d.id,
        session_number: d.cash_transactions?.cash_sessions?.session_number ?? '—',
        bank_name: d.bank_name,
        account_number: d.account_number,
        deposit_slip_number: d.deposit_slip_number,
        amount: d.cash_transactions?.amount ?? 0,
        deposited_by: d.deposited_by,
        created_at: d.created_at,
      }));
      setDeposits(mapped);
      setLoading(false);
    }
    fetchDeposits();
  }, []);

  if (loading) return <Skeleton />;

  if (error) {
    return <div className="py-12 text-center text-destructive">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-foreground">Bank Deposits</h2>
        <Link
          href="/cash/deposits/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Deposit
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Session</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Bank</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Account</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Slip #</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Amount (₹)</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Deposited By</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {deposits.map((deposit) => (
              <tr key={deposit.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{deposit.session_number}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{deposit.bank_name}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{deposit.account_number ?? '—'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{deposit.deposit_slip_number ?? '—'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium tabular-nums text-foreground">
                  ₹{Math.abs(deposit.amount).toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{deposit.deposited_by ?? '—'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {new Date(deposit.created_at).toLocaleString('en-IN', { dateStyle: 'medium' })}
                </td>
              </tr>
            ))}
            {deposits.length === 0 && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-muted-foreground">
                  No deposits found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p>Showing {deposits.length} deposit{deposits.length !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
}

export default function DepositsPage() {
  return <DepositListPage />;
}
