'use client';

import { useState, useEffect } from 'react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';


interface CashTransaction {
  id: string;
  time: string;
  type: 'opening' | 'expense' | 'withdrawal' | 'bank_deposit';
  description: string;
  amount: number;
  balance: number;
}

interface CashDifference {
  id: string;
  type: 'surplus' | 'shortage';
  expected: number;
  actual: number;
  difference: number;
  notes: string;
  recordedAt: string;
}

interface SessionDetail {
  id: string;
  sessionNumber: string;
  registerName: string;
  storeName: string;
  openingBalance: number;
  closingBalance: number | null;
  expectedBalance: number;
  status: 'open' | 'closed';
  openedAt: string;
  closedAt: string | null;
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

const mockSessions: Record<string, SessionDetail> = {
  '1': {
    id: '1', sessionNumber: 'CSH-26-00001', registerName: 'Main Counter', storeName: 'Downtown Bakery',
    openingBalance: 5000, closingBalance: null, expectedBalance: 12450, status: 'open',
    openedAt: '2026-06-21 08:00', closedAt: null,
    transactions: [
      { id: 't1', time: '08:00', type: 'opening', description: 'Opening balance', amount: 5000, balance: 5000 },
      { id: 't2', time: '09:15', type: 'expense', description: 'Purchase of wrapping paper', amount: -150, balance: 4850 },
      { id: 't3', time: '10:30', type: 'withdrawal', description: 'Cash drop to safe', amount: -2000, balance: 2850 },
      { id: 't4', time: '11:45', type: 'expense', description: 'Cleaning supplies', amount: -85, balance: 2765 },
      { id: 't5', time: '12:00', type: 'bank_deposit', description: 'Deposit to HDFC', amount: -5000, balance: -2235 },
      { id: 't6', time: '12:30', type: 'opening', description: 'Additional float added', amount: 2000, balance: -235 },
      { id: 't7', time: '14:00', type: 'expense', description: 'POS receipt rolls', amount: -45, balance: -280 },
      { id: 't8', time: '15:00', type: 'withdrawal', description: 'Cash drop to safe', amount: -1500, balance: -1780 },
    ],
    differences: [
      { id: 'd1', type: 'shortage', expected: 12450, actual: 12420, difference: -30, notes: 'Minor cash shortage', recordedAt: '2026-06-21 18:00' },
    ],
  },
  '2': {
    id: '2', sessionNumber: 'CSH-26-00002', registerName: 'Register 2', storeName: 'Downtown Bakery',
    openingBalance: 3000, closingBalance: 8750, expectedBalance: 8720, status: 'closed',
    openedAt: '2026-06-20 08:00', closedAt: '2026-06-20 18:30',
    transactions: [
      { id: 't9', time: '08:00', type: 'opening', description: 'Opening balance', amount: 3000, balance: 3000 },
      { id: 't10', time: '10:00', type: 'expense', description: 'Pastry boxes', amount: -200, balance: 2800 },
      { id: 't11', time: '11:30', type: 'withdrawal', description: 'Cash drop to safe', amount: -3000, balance: -200 },
      { id: 't12', time: '13:00', type: 'bank_deposit', description: 'Deposit to SBI', amount: -4000, balance: -4200 },
      { id: 't13', time: '14:30', type: 'expense', description: 'Display trays', amount: -120, balance: -4320 },
      { id: 't14', time: '16:00', type: 'opening', description: 'Additional float', amount: 1000, balance: -3320 },
      { id: 't15', time: '17:00', type: 'withdrawal', description: 'Cash drop to safe', amount: -2000, balance: -5320 },
      { id: 't16', time: '18:30', type: 'opening', description: 'Closing count adjustment', amount: 500, balance: -4820 },
    ],
    differences: [],
  },
  '4': {
    id: '4', sessionNumber: 'CSH-26-00004', registerName: 'Kiosk', storeName: 'Mall Kiosk',
    openingBalance: 1500, closingBalance: null, expectedBalance: 3200, status: 'open',
    openedAt: '2026-06-21 10:00', closedAt: null,
    transactions: [
      { id: 't17', time: '10:00', type: 'opening', description: 'Opening balance', amount: 1500, balance: 1500 },
      { id: 't18', time: '11:00', type: 'expense', description: 'Ice cream cups', amount: -80, balance: 1420 },
      { id: 't19', time: '12:30', type: 'withdrawal', description: 'Cash drop', amount: -1000, balance: 420 },
      { id: 't20', time: '14:00', type: 'bank_deposit', description: 'Deposit to ICICI', amount: -2000, balance: -1580 },
    ],
    differences: [],
  },
};

function SessionDetailPage({ params }: { params: { id: string } }) {
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setSession(mockSessions[params.id] || null);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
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

  if (!session) {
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
              <h2 className="text-2xl font-bold text-foreground">{session.sessionNumber}</h2>
              <span className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                statusBadge[session.status],
              )}>
                {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
              <span>Register: <span className="font-medium text-foreground">{session.registerName}</span></span>
              <span>Store: <span className="font-medium text-foreground">{session.storeName}</span></span>
              <span>Opened: <span className="font-medium text-foreground">{session.openedAt}</span></span>
              <span>Opening: <span className="font-medium tabular-nums text-foreground">₹{session.openingBalance.toLocaleString('en-IN')}</span></span>
            </div>
          </div>
          {session.status === 'open' && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => showToast('success', 'Expense added')} className="rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                Add Expense
              </button>
              <button onClick={() => showToast('success', 'Withdrawal recorded')} className="rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                Add Withdrawal
              </button>
              <button onClick={() => showToast('success', 'Bank deposit recorded')} className="rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                Add Bank Deposit
              </button>
              <button onClick={() => showToast('success', 'Session closed successfully')} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">
                Close Session
              </button>
            </div>
          )}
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
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{tx.time}</td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                            typeBadge[tx.type],
                          )}>
                            {typeLabels[tx.type]}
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
                          ₹{tx.balance.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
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
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Notes</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Recorded</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {session.differences.map((diff) => (
                        <tr key={diff.id} className="hover:bg-muted/30">
                          <td className="whitespace-nowrap px-4 py-3">
                            <span className={cn(
                              'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                              diff.type === 'surplus'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                            )}>
                              {diff.type.charAt(0).toUpperCase() + diff.type.slice(1)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">
                            ₹{diff.expected.toLocaleString('en-IN')}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">
                            ₹{diff.actual.toLocaleString('en-IN')}
                          </td>
                          <td className={cn(
                            'whitespace-nowrap px-4 py-3 text-right tabular-nums font-medium',
                            diff.difference >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
                          )}>
                            {diff.difference >= 0 ? '+' : ''}₹{diff.difference.toLocaleString('en-IN')}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-foreground">{diff.notes}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{diff.recordedAt}</td>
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
