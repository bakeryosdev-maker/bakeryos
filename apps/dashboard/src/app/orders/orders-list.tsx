'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Order } from '@/app/orders/types';

const tabs = ['All', 'pending', 'confirmed', 'preparing', 'completed', 'cancelled'] as const;
type Tab = (typeof tabs)[number];

const statusColors: Record<string, string> = {
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  preparing: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  ready: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function OrdersList({ orders }: { orders: Order[] }) {
  const [activeTab, setActiveTab] = useState<Tab>('All');

  const filtered = activeTab === 'All' ? orders : orders.filter((o) => o.status === activeTab);

  return (
    <>
      <div className="flex gap-1 rounded-lg bg-muted p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab === 'All' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab !== 'All' && (
              <span className="ml-1.5 rounded-full bg-muted-foreground/20 px-1.5 py-0.5 text-xs">
                {orders.filter((o) => o.status === tab).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-muted-foreground">
              <th className="px-6 py-4 font-medium">Order ID</th>
              <th className="px-6 py-4 font-medium">Customer</th>
              <th className="px-6 py-4 font-medium">Store</th>
              <th className="px-6 py-4 font-medium">Total</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-6 py-4 font-medium text-foreground">
                  <Link href={`/orders/${encodeURIComponent(order.id)}`} className="hover:text-primary transition-colors">
                    {order.id.slice(0, 8)}...
                  </Link>
                </td>
                <td className="px-6 py-4 text-muted-foreground">
                  {order.customer?.full_name ?? '—'}
                </td>
                <td className="px-6 py-4 text-muted-foreground">
                  {order.store?.name ?? '—'}
                </td>
                <td className="px-6 py-4 font-medium text-foreground">${Number(order.total).toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusColors[order.status] ?? ''}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-muted-foreground">{formatDate(order.created_at)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
