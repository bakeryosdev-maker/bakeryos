'use client';

import Link from 'next/link';
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  Package,
  Banknote,
  Store,
  Users,
  ShoppingBag,
  FlaskConical,
  Trash2,
  TrendingUp,
} from 'lucide-react';

const reportCategories = [
  {
    title: 'Period Reports',
    reports: [
      { name: 'Daily Report', desc: 'Today\'s operational summary with revenue, cash, and stock', icon: Calendar, href: '/reports/daily' },
      { name: 'Weekly Report', desc: '7-day trends with daily comparisons and aggregates', icon: CalendarDays, href: '/reports/weekly' },
      { name: 'Monthly Report', desc: 'Month-over-month performance with category breakdowns', icon: CalendarRange, href: '/reports/monthly' },
    ],
  },
  {
    title: 'Operations Reports',
    reports: [
      { name: 'Inventory', desc: 'Stock levels, valuations, movements, and low-stock alerts', icon: Package, href: '/reports/inventory' },
      { name: 'Cash', desc: 'Cash flow, session summaries, expenses, and bank deposits', icon: Banknote, href: '/reports/cash' },
      { name: 'Stores', desc: 'Multi-store comparison with KPIs and health scores', icon: Store, href: '/reports/stores' },
      { name: 'Employees', desc: 'Staff hours, shifts, and performance metrics', icon: Users, href: '/reports/employees' },
      { name: 'Products', desc: 'Top sellers, margins, and product-wise performance', icon: ShoppingBag, href: '/reports/products' },
      { name: 'Production', desc: 'Batch yields, costs, and production efficiency', icon: FlaskConical, href: '/reports/production' },
      { name: 'Waste', desc: 'Waste analysis by category, product, and cost impact', icon: Trash2, href: '/reports/waste' },
    ],
  },
  {
    title: 'Financial Reports',
    reports: [
      { name: 'Profit & Loss', desc: 'Revenue, COGS, expenses, and net profit analysis', icon: TrendingUp, href: '/reports/profit' },
    ],
  },
];

export default function ReportsPage() {
  return (
    <div className="space-y-10">
      {reportCategories.map((category) => (
        <div key={category.title}>
          <h2 className="mb-4 text-lg font-semibold text-foreground">{category.title}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {category.reports.map((report) => {
              const Icon = report.icon;
              return (
                <Link
                  key={report.href}
                  href={report.href}
                  className="group rounded-xl border bg-card p-5 shadow-sm transition-all hover:border-primary/50 hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{report.name}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{report.desc}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
