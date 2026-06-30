'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface ExpenseData {
  id: string;
  session_number: string;
  register_name: string;
  expense_category: string;
  vendor_name: string | null;
  amount: number;
  receipt_number: string | null;
  description: string;
  created_at: string;
}

const categories = ['All', 'Supplies', 'Maintenance', 'Utilities', 'Cleaning', 'Marketing', 'Ingredients', 'Other'];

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
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-20 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
              <div className="h-10 w-16 flex-1 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ExpenseListPage() {
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<ExpenseData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    const supabase = createClient();
    async function fetchExpenses() {
      const { data, error } = await supabase
        .from('cash_expenses')
        .select('id, expense_category, vendor_name, receipt_number, created_at, amount:cash_transactions(amount, description), session_number:cash_transactions!inner(cash_sessions(session_number, cash_registers(name)))')
        .order('created_at', { ascending: false });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      const mapped: ExpenseData[] = (data ?? []).map((e: any) => ({
        id: e.id,
        session_number: e.cash_transactions?.cash_sessions?.session_number ?? '—',
        register_name: e.cash_transactions?.cash_sessions?.cash_registers?.name ?? '—',
        expense_category: e.expense_category,
        vendor_name: e.vendor_name,
        amount: Math.abs(e.cash_transactions?.amount ?? 0),
        receipt_number: e.receipt_number,
        description: e.cash_transactions?.description ?? '',
        created_at: e.created_at,
      }));
      setExpenses(mapped);
      setLoading(false);
    }
    fetchExpenses();
  }, []);

  const filtered = expenses.filter((e) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      e.description.toLowerCase().includes(q) ||
      (e.vendor_name ?? '').toLowerCase().includes(q);
    const matchCategory = categoryFilter === 'All' || e.expense_category === categoryFilter;
    return matchSearch && matchCategory;
  });

  if (loading) return <Skeleton />;

  if (error) {
    return <div className="py-12 text-center text-destructive">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-foreground">Expenses</h2>
        <Link
          href="/cash/expenses/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </Link>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by description or vendor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Session</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Vendor</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Amount (₹)</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Receipt #</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((expense) => (
              <tr key={expense.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3">
                  <p className="text-sm font-medium text-foreground">{expense.session_number}</p>
                  <p className="text-xs text-muted-foreground">{expense.register_name}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {expense.expense_category}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{expense.vendor_name ?? '—'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium tabular-nums text-foreground">
                  ₹{expense.amount.toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{expense.receipt_number ?? '—'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {new Date(expense.created_at).toLocaleString('en-IN', { dateStyle: 'medium' })}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-muted-foreground">
                  No expenses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p>Showing {filtered.length} expense{filtered.length !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  return <ExpenseListPage />;
}
