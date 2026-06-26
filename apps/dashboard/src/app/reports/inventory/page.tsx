'use client';

import { useState, useEffect } from 'react';
import {
  Package,
  IndianRupee,
  AlertTriangle,
  ShoppingCart,
  Download,
  FileText,
  ArrowUpDown,
} from 'lucide-react';
import { formatCurrency, BarChart, FilterBar, exportToCSV, exportToPDF } from '@/lib/reports';
import { useToast } from '@/components/ui/toast';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '@/components/ui/skeleton';

const stores = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'mall', label: 'Mall Kiosk' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'foodtruck', label: 'Food Truck' },
];

const categoryData = [
  { label: 'Raw Materials', value: 98 },
  { label: 'Packaging', value: 56 },
  { label: 'Finished Goods', value: 64 },
  { label: 'Cleaning Supplies', value: 27 },
];

const lowStockItems = [
  { product: 'All-Purpose Flour', sku: 'RM-FL-001', current: 8, min: 25, reorder: 50, status: 'Critical' as const },
  { product: 'Butter Unsalted', sku: 'RM-BT-012', current: 12, min: 20, reorder: 30, status: 'Critical' as const },
  { product: 'Caster Sugar', sku: 'RM-SG-008', current: 15, min: 30, reorder: 60, status: 'Critical' as const },
  { product: 'Baking Paper', sku: 'PK-BP-023', current: 5, min: 10, reorder: 25, status: 'Critical' as const },
  { product: 'Eggs (Tray)', sku: 'RM-EG-004', current: 6, min: 15, reorder: 30, status: 'Critical' as const },
  { product: 'Cardboard Boxes', sku: 'PK-CB-045', current: 20, min: 30, reorder: 100, status: 'Low' as const },
  { product: 'Vanilla Extract', sku: 'RM-VE-009', current: 8, min: 12, reorder: 20, status: 'Low' as const },
  { product: 'Chocolate Chips', sku: 'RM-CC-015', current: 10, min: 15, reorder: 25, status: 'Low' as const },
  { product: 'Plastic Containers', sku: 'PK-PC-067', current: 18, min: 25, reorder: 50, status: 'Low' as const },
  { product: 'Cream Cheese', sku: 'RM-CQ-022', current: 14, min: 20, reorder: 35, status: 'Low' as const },
];

const stockMovements = [
  { product: 'All-Purpose Flour', opening: 50, received: 30, sold: 18, transferred: 4, closing: 58, variance: 0 },
  { product: 'Butter Unsalted', opening: 25, received: 20, sold: 15, transferred: 2, closing: 27, variance: -1 },
  { product: 'Caster Sugar', opening: 40, received: 25, sold: 20, transferred: 0, closing: 45, variance: 0 },
  { product: 'Eggs (Tray)', opening: 20, received: 15, sold: 12, transferred: 3, closing: 20, variance: 0 },
  { product: 'Baking Powder', opening: 15, received: 10, sold: 6, transferred: 1, closing: 17, variance: -1 },
  { product: 'Vanilla Extract', opening: 10, received: 12, sold: 8, transferred: 0, closing: 13, variance: -1 },
  { product: 'Chocolate Chips', opening: 18, received: 10, sold: 9, transferred: 2, closing: 16, variance: -1 },
  { product: 'Cardboard Boxes', opening: 80, received: 50, sold: 35, transferred: 10, closing: 85, variance: 0 },
];

const statusStyles: Record<string, string> = {
  Critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  Low: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  OK: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
};

function InventoryReportContent() {
  const [loaded, setLoaded] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [store, setStore] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!loaded) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <SkeletonChart />
        <SkeletonTable rows={5} />
        <SkeletonTable rows={5} />
    </div>
  );
}

  const statCards = [
    { label: 'Total Items', value: '245', icon: Package, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
    { label: 'Stock Value', value: formatCurrency(1245800), icon: IndianRupee, color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400' },
    { label: 'Low Stock Items', value: '12', icon: AlertTriangle, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400' },
    { label: 'Items to Order', value: '8', icon: ShoppingCart, color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Inventory Report</h2>
        <div className="flex gap-2">
          <button
            onClick={() => {
              exportToCSV('inventory-report', ['Section', 'Detail'], [['Stock Value', formatCurrency(1245800)]]);
              showToast('success', 'CSV exported successfully');
            }}
            className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={() => {
              exportToPDF('inventory-report');
              showToast('success', 'PDF exported successfully');
            }}
            className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <FileText className="h-4 w-4" />
            Export PDF
          </button>
        </div>
      </div>

      <FilterBar
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
        store={store}
        onStoreChange={setStore}
        stores={stores}
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-b p-6">
          <h3 className="text-lg font-semibold">Stock by Category</h3>
        </div>
        <div className="p-6">
          <BarChart data={categoryData} height={200} color="bg-primary" />
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="flex items-center justify-between border-b p-6">
          <h3 className="text-lg font-semibold">Low Stock Alerts</h3>
          <span className="text-sm text-muted-foreground">{lowStockItems.length} items</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">SKU</th>
                <th className="p-4 font-medium">Current Stock</th>
                <th className="p-4 font-medium">Min Stock</th>
                <th className="p-4 font-medium">Reorder Qty</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.map((item) => (
                <tr key={item.sku} className="border-b last:border-0">
                  <td className="p-4 font-medium">{item.product}</td>
                  <td className="p-4 text-muted-foreground">{item.sku}</td>
                  <td className="p-4">{item.current}</td>
                  <td className="p-4">{item.min}</td>
                  <td className="p-4">{item.reorder}</td>
                  <td className="p-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[item.status]}`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="flex items-center justify-between border-b p-6">
          <h3 className="text-lg font-semibold">Stock Movement Summary</h3>
          <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Opening</th>
                <th className="p-4 font-medium">Received</th>
                <th className="p-4 font-medium">Sold</th>
                <th className="p-4 font-medium">Transferred</th>
                <th className="p-4 font-medium">Closing</th>
                <th className="p-4 font-medium">Variance</th>
              </tr>
            </thead>
            <tbody>
              {stockMovements.map((row) => (
                <tr key={row.product} className="border-b last:border-0">
                  <td className="p-4 font-medium">{row.product}</td>
                  <td className="p-4">{row.opening}</td>
                  <td className="p-4 text-green-600 dark:text-green-400">+{row.received}</td>
                  <td className="p-4 text-red-600 dark:text-red-400">-{row.sold}</td>
                  <td className="p-4">{row.transferred > 0 ? `-${row.transferred}` : row.transferred}</td>
                  <td className="p-4 font-medium">{row.closing}</td>
                  <td className="p-4">
                    <span className={row.variance === 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                      {row.variance > 0 ? `+${row.variance}` : row.variance}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function InventoryReportPage() {
  return <InventoryReportContent />;
}
