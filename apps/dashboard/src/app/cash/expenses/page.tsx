'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
interface ExpenseData {
  id: string;
  sessionNumber: string;
  registerName: string;
  expenseCategory: string;
  vendorName: string;
  amount: number;
  receiptNumber: string;
  description: string;
  createdAt: string;
}

const expenses: ExpenseData[] = [
  { id: '1', sessionNumber: 'CSH-26-00001', registerName: 'Main Counter', expenseCategory: 'Supplies', vendorName: 'BakePro Supplies', amount: 2500, receiptNumber: 'RCP-001', description: 'Parchment paper and piping bags', createdAt: '2026-06-15' },
  { id: '2', sessionNumber: 'CSH-26-00001', registerName: 'Main Counter', expenseCategory: 'Maintenance', vendorName: 'CoolTech Services', amount: 4500, receiptNumber: 'RCP-002', description: 'Walk-in cooler repair', createdAt: '2026-06-14' },
  { id: '3', sessionNumber: 'CSH-26-00002', registerName: 'Register 2', expenseCategory: 'Utilities', vendorName: 'Tata Power', amount: 3200, receiptNumber: 'RCP-003', description: 'Monthly electricity bill', createdAt: '2026-06-13' },
  { id: '4', sessionNumber: 'CSH-26-00001', registerName: 'Main Counter', expenseCategory: 'Cleaning', vendorName: 'EcoClean Solutions', amount: 1800, receiptNumber: 'RCP-004', description: 'Cleaning supplies and sanitizers', createdAt: '2026-06-12' },
  { id: '5', sessionNumber: 'CSH-26-00002', registerName: 'Register 2', expenseCategory: 'Marketing', vendorName: 'PrintPro Media', amount: 5000, receiptNumber: 'RCP-005', description: 'Flyers and menu cards printing', createdAt: '2026-06-11' },
  { id: '6', sessionNumber: 'CSH-26-00001', registerName: 'Main Counter', expenseCategory: 'Supplies', vendorName: 'BoxIt Corrugated', amount: 2200, receiptNumber: 'RCP-006', description: 'Takeaway boxes and bags', createdAt: '2026-06-10' },
  { id: '7', sessionNumber: 'CSH-26-00002', registerName: 'Register 2', expenseCategory: 'Other', vendorName: 'Local Municipality', amount: 1500, receiptNumber: 'RCP-007', description: 'Waste disposal fee', createdAt: '2026-06-09' },
  { id: '8', sessionNumber: 'CSH-26-00001', registerName: 'Main Counter', expenseCategory: 'Supplies', vendorName: 'Golden Fields Flour', amount: 6800, receiptNumber: 'RCP-008', description: 'Flour and sugar bulk order', createdAt: '2026-06-08' },
];

const categories = ['All', 'Supplies', 'Maintenance', 'Utilities', 'Cleaning', 'Marketing', 'Other'];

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
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filtered = expenses.filter((e) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      e.description.toLowerCase().includes(q) ||
      e.vendorName.toLowerCase().includes(q);
    const matchCategory = categoryFilter === 'All' || e.expenseCategory === categoryFilter;
    return matchSearch && matchCategory;
  });

  if (loading) return <Skeleton />;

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
                  <p className="text-sm font-medium text-foreground">{expense.sessionNumber}</p>
                  <p className="text-xs text-muted-foreground">{expense.registerName}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {expense.expenseCategory}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{expense.vendorName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium tabular-nums text-foreground">
                  ₹{expense.amount.toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{expense.receiptNumber}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{expense.createdAt}</td>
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
