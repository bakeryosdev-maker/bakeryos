'use client';

import { useState, useEffect } from 'react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { createClient } from '@/lib/supabase/client';

interface CashTransaction {
  id: string;
  created_at: string;
  transaction_type: 'opening' | 'expense' | 'withdrawal' | 'bank_deposit';
  description: string;
  amount: number;
  balance_after: number | null;
}

interface CashDifference {
  id: string;
  expected_amount: number;
  actual_amount: number;
  difference: number;
  reason: string;
  created_at: string;
}

interface SessionDetail {
  id: string;
  session_number: string;
  register_name: string;
  store_name: string;
  opening_balance: number;
  closing_balance: number | null;
  expected_balance: number;
  status: 'open' | 'closed';
  opened_at: string;
  closed_at: string | null;
  transactions: CashTransaction[];
  differences: CashDifference[];
}

const typeBadge: Record<string, string> = {
  opening: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  expense: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  withdrawal: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  bank_deposit: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
};

const typeLabels: Record<string, string> = {
  opening: 'Opening',
  expense: 'Expense',
  withdrawal: 'Withdrawal',
  bank_deposit: 'Bank Deposit',
};

const statusBadge: Record<string, string> = {
  open: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  closed: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
};

function SessionDetailPage({ params }: { params: { id: string } }) {
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    async function fetchSession() {
      const { data: sData, error: sErr } = await supabase
        .from('cash_sessions')
        .select('id, session_number, opening_balance, closing_balance, expected_balance, status, opened_at, closed_at, cash_registers(name), stores(name)')
        .eq('id', params.id)
        .single();
      if (sErr || !sData) {
        setError(sErr?.message || 'Session not found');
        setLoading(false);
        return;
      }

      const [txRes, diffRes] = await Promise.all([
        supabase
          .from('cash_transactions')
          .select('id, created_at, transaction_type, description, amount, balance_after')
          .eq('session_id', params.id)
          .order('created_at', { ascending: true }),
        supabase
          .from('cash_differences')
          .select('id, expected_amount, actual_amount, difference, reason, created_at')
          .eq('session_id', params.id)
          .order('created_at', { ascending: true }),
      ]);

      setSession({
        id: sData.id,
        session_number: sData.session_number,
        register_name: (sData as any).cash_registers?.name ?? '—',
        store_name: (sData as any).stores?.name ?? '—',
        opening_balance: sData.opening_balance,
        closing_balance: sData.closing_balance,
        expected_balance: sData.expected_balance,
        status: sData.status,
        opened_at: sData.opened_at,
        closed_at: sData.closed_at,
        transactions: (txRes.data ?? []) as CashTransaction[],
        differences: (diffRes.data ?? []) as CashDifference[],
      });
      setLoading(false);
    }
    fetchSession();
  }, [params.id]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-40 rounded-xl bg-muted" />
        <div className="h-10 w-64 rounded bg-muted" />
        <div className="h-64 rounded-xl bg-muted" />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Session not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-foreground">{session.session_number}</h2>
              <span className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                statusBadge[session.status],
              )}>
                {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
              <span>Register: <span className="font-medium text-foreground">{session.register_name}</span></span>
              <span>Store: <span className="font-medium text-foreground">{session.store_name}</span></span>
              <span>Opened: <span className="font-medium text-foreground">{new Date(session.opened_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></span>
              <span>Opening: <span className="font-medium tabular-nums text-foreground">₹{session.opening_balance.toLocaleString('en-IN')}</span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <Tabs defaultValue="ledger">
          <div className="border-b border-border px-6 pt-4">
            <TabList>
              <Tab value="ledger">Ledger</Tab>
              <Tab value="differences">Differences</Tab>
            </TabList>
          </div>

          <div className="p-6">
            <TabPanel value="ledger">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border text-sm">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Time</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Description</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Amount</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {session.transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-muted/30">
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                          {new Date(tx.created_at).toLocaleString('en-IN', { timeStyle: 'short' })}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                            typeBadge[tx.transaction_type] ?? '',
                          )}>
                            {typeLabels[tx.transaction_type] ?? tx.transaction_type}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-foreground">{tx.description}</td>
                        <td className={cn(
                          'whitespace-nowrap px-4 py-3 text-right tabular-nums font-medium',
                          tx.amount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
                        )}>
                          {tx.amount >= 0 ? '+' : ''}₹{tx.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">
                          {tx.balance_after !== null ? `₹${tx.balance_after.toLocaleString('en-IN')}` : '—'}
                        </td>
                      </tr>
                    ))}
                    {session.transactions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-muted-foreground">No transactions recorded.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabPanel>

            <TabPanel value="differences">
              {session.differences.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-border text-sm">
                    <thead>
                      <tr className="bg-muted/50">
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
                        <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Expected</th>
                        <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actual</th>
                        <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Difference</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Recorded</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {session.differences.map((diff) => (
                        <tr key={diff.id} className="hover:bg-muted/30">
                          <td className="whitespace-nowrap px-4 py-3">
                            <span className={cn(
                              'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                              diff.difference >= 0
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                            )}>
                              {diff.difference >= 0 ? 'Surplus' : 'Shortage'}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">
                            ₹{diff.expected_amount.toLocaleString('en-IN')}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">
                            ₹{diff.actual_amount.toLocaleString('en-IN')}
                          </td>
                          <td className={cn(
                            'whitespace-nowrap px-4 py-3 text-right tabular-nums font-medium',
                            diff.difference >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
                          )}>
                            {diff.difference >= 0 ? '+' : ''}₹{diff.difference.toLocaleString('en-IN')}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-foreground">{diff.reason}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                            {new Date(diff.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-8 text-center text-muted-foreground">No differences recorded for this session.</p>
              )}
            </TabPanel>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

export default function SessionDetailWrapper({ params }: { params: { id: string } }) {
  return <SessionDetailPage params={params} />;
}
