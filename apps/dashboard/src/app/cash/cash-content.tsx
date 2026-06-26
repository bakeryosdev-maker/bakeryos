'use client';

import Link from 'next/link';
import {
  Clock,
  Receipt,
  ArrowUpFromLine,
  Landmark,
  BookOpen,
  AlertTriangle,
  Wallet,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';

interface CashContentProps {
  stats: {
    openSessions: number;
    todayCashFlow: number;
    todayExpenses: number;
    pendingDeposits: number;
    cashDifference: number;
    registersActive: number;
  };
  recentTransactions: {
    id: string;
    type: 'sale' | 'expense' | 'deposit' | 'withdrawal';
    description: string;
    amount: number;
    balance: number;
    time: string;
  }[];
}

const typeColors: Record<string, string> = {
  sale: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  expense: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  deposit: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  withdrawal: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const typeLabels: Record<string, string> = {
  sale: 'Sale',
  expense: 'Expense',
  deposit: 'Deposit',
  withdrawal: 'Withdrawal',
};

function StatCard({ icon: Icon, label, value }: { icon: typeof Wallet; label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function formatCurrency(value: number): string {
  return `₹${Math.abs(value).toLocaleString('en-IN')}`;
}

function formatTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toISOString().split('T')[0] === now.toISOString().split('T')[0];
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  if (isToday) return time;
  return `${d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} ${time}`;
}

export function CashContent({ stats, recentTransactions }: CashContentProps) {
  const statCards = [
    { icon: Wallet, label: 'Open Sessions', value: String(stats.openSessions) },
    { icon: Wallet, label: "Today's Cash Flow", value: formatCurrency(stats.todayCashFlow) },
    { icon: Wallet, label: "Today's Expenses", value: formatCurrency(stats.todayExpenses) },
    { icon: Wallet, label: 'Pending Deposits', value: formatCurrency(stats.pendingDeposits) },
    { icon: Wallet, label: 'Cash Difference Today', value: formatCurrency(stats.cashDifference) },
    { icon: Wallet, label: 'Registers Active', value: String(stats.registersActive) },
  ];

  const navCards = [
    { href: '/cash/sessions', icon: Clock, title: 'Sessions', desc: 'Open and manage cash register sessions' },
    { href: '/cash/expenses', icon: Receipt, title: 'Expenses', desc: 'Record and track cash expenses' },
    { href: '/cash/withdrawals/new', icon: ArrowUpFromLine, title: 'Withdrawals', desc: 'Process cash withdrawals from registers' },
    { href: '/cash/deposits', icon: Landmark, title: 'Bank Deposits', desc: 'Record bank deposit transactions' },
    { href: '/cash/ledger', icon: BookOpen, title: 'Cash Ledger', desc: 'View detailed cash movement log' },
    { href: '/cash/differences', icon: AlertTriangle, title: 'Differences', desc: 'Resolve cash register discrepancies' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((s, i) => (
          <StatCard key={i} icon={s.icon} label={s.label} value={s.value} />
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {navCards.map((card) => (
          <Link key={card.href} href={card.href} className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <card.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{card.title}</p>
                <p className="text-sm text-muted-foreground">{card.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Transactions</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Description</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Amount</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Balance</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentTransactions.map((txn) => (
                <tr key={txn.id} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', typeColors[txn.type])}>
                      {typeLabels[txn.type]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-foreground">{txn.description}</td>
                  <td className={cn('whitespace-nowrap px-6 py-4 text-right font-medium', txn.amount > 0 ? 'text-green-600' : 'text-red-600')}>
                    {txn.amount > 0 ? '+' : ''}{formatCurrency(txn.amount)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-muted-foreground">{formatCurrency(txn.balance)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{formatTime(txn.time)}</td>
                </tr>
              ))}
              {recentTransactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted-foreground">No recent transactions.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
