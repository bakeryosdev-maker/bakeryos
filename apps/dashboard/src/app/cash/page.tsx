import {
  getCashSessions, getCashTransactions, getCashExpenses, getStores,
} from '@/lib/supabase/queries';
import { CashContent } from './cash-content';

export const dynamic = 'force-dynamic';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function CashPage() {
  const [sessions, transactions, expenses, stores] = await Promise.all([
    safe(() => getCashSessions(), []),
    safe(() => getCashTransactions(), []),
    safe(() => getCashExpenses(), []),
    safe(() => getStores(), []),
  ]);

  const today = new Date().toISOString().split('T')[0];

  const openSessions = sessions.filter((s) => s.status === 'open');
  const todayTransactions = transactions.filter((t) => t.created_at?.startsWith(today));
  const todayExpenses = todayTransactions.filter((t) => t.transaction_type === 'expense');

  const todayCashFlow = todayTransactions.reduce((sum, t) => {
    return sum + (t.direction === 'in' ? (t.amount ?? 0) : -(t.amount ?? 0));
  }, 0);

  const todayExpenseTotal = todayExpenses.reduce((sum, t) => sum + (t.amount ?? 0), 0);

  const recentTransactions = transactions.slice(0, 6).map((t) => ({
    id: t.id,
    type: t.transaction_type as 'sale' | 'expense' | 'deposit' | 'withdrawal',
    description: t.description ?? '',
    amount: t.direction === 'in' ? (t.amount ?? 0) : -(t.amount ?? 0),
    balance: t.balance_after ?? 0,
    time: t.created_at ?? '',
  }));

  const stats = {
    openSessions: openSessions.length,
    todayCashFlow,
    todayExpenses: todayExpenseTotal,
    pendingDeposits: 0,
    cashDifference: 0,
    registersActive: stores.length,
  };

  return (
    <CashContent stats={stats} recentTransactions={recentTransactions} />
  );
}
