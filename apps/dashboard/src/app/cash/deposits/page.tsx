'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { cn } from '@bakeryos/ui';
interface DepositData {
  id: string;
  sessionNumber: string;
  bankName: string;
  accountNumber: string;
  depositSlipNumber: string;
  amount: number;
  depositedBy: string;
  createdAt: string;
  status: 'Cleared' | 'Pending' | 'Failed';
}

const deposits: DepositData[] = [
  { id: '1', sessionNumber: 'CSH-26-00001', bankName: 'State Bank of India', accountNumber: 'XXXX-XXXX-1234', depositSlipNumber: 'SLP-001', amount: 25000, depositedBy: 'Rajesh Kumar', createdAt: '2026-06-15', status: 'Cleared' },
  { id: '2', sessionNumber: 'CSH-26-00001', bankName: 'HDFC Bank', accountNumber: 'XXXX-XXXX-5678', depositSlipNumber: 'SLP-002', amount: 18000, depositedBy: 'Priya Sharma', createdAt: '2026-06-14', status: 'Cleared' },
  { id: '3', sessionNumber: 'CSH-26-00002', bankName: 'ICICI Bank', accountNumber: 'XXXX-XXXX-9012', depositSlipNumber: 'SLP-003', amount: 32000, depositedBy: 'Amit Patel', createdAt: '2026-06-13', status: 'Pending' },
  { id: '4', sessionNumber: 'CSH-26-00001', bankName: 'State Bank of India', accountNumber: 'XXXX-XXXX-1234', depositSlipNumber: 'SLP-004', amount: 15000, depositedBy: 'Sneha Reddy', createdAt: '2026-06-12', status: 'Cleared' },
  { id: '5', sessionNumber: 'CSH-26-00002', bankName: 'Axis Bank', accountNumber: 'XXXX-XXXX-3456', depositSlipNumber: 'SLP-005', amount: 22000, depositedBy: 'Vikram Singh', createdAt: '2026-06-11', status: 'Pending' },
  { id: '6', sessionNumber: 'CSH-26-00001', bankName: 'HDFC Bank', accountNumber: 'XXXX-XXXX-5678', depositSlipNumber: 'SLP-006', amount: 28000, depositedBy: 'Anita Gupta', createdAt: '2026-06-10', status: 'Failed' },
];

const statusColors: Record<string, string> = {
  Cleared: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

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

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <Skeleton />;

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
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {deposits.map((deposit) => (
              <tr key={deposit.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">{deposit.sessionNumber}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{deposit.bankName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{deposit.accountNumber}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{deposit.depositSlipNumber}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium tabular-nums text-foreground">
                  ₹{deposit.amount.toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{deposit.depositedBy}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{deposit.createdAt}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    statusColors[deposit.status],
                  )}>
                    {deposit.status}
                  </span>
                </td>
              </tr>
            ))}
            {deposits.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-muted-foreground">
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
