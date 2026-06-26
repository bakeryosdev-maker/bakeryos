import Link from 'next/link';
import { ArrowLeft, Clock, User, Package, DollarSign } from 'lucide-react';
import { getOrder } from '@/lib/supabase/queries';

const statusColors: Record<string, string> = {
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

export const dynamic = 'force-dynamic';

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const order = await getOrder(params.id);

  if (!order) {
    return (
      <div className="space-y-6">
        <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Orders
        </Link>
        <div className="rounded-xl border bg-card p-12 text-center">
          <p className="text-muted-foreground">Order not found.</p>
        </div>
      </div>
    );
  }

  const customer = order.customer as unknown as { full_name: string } | null;
  const store = order.store as unknown as { name: string } | null;

  return (
    <div className="space-y-6">
      <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to Orders
      </Link>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Order #{order.id.slice(0, 8)}</h1>
            <p className="mt-1 text-muted-foreground">{new Date(order.created_at).toLocaleDateString('en-IN')}</p>
          </div>
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${statusColors[order.status] ?? ''}`}>
            {order.status}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <User className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Customer</p>
              <p className="font-medium text-foreground">{customer?.full_name ?? 'Walk-in'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <Package className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Store</p>
              <p className="font-medium text-foreground">{store?.name ?? '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="font-medium text-foreground">₹{(order.total ?? 0).toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-lg border p-4">
          <Clock className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Date</p>
            <p className="font-medium text-foreground">{new Date(order.created_at).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>

        {order.items && order.items.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Order Items</h3>
            <div className="overflow-x-auto rounded-lg border">
              <table className="min-w-full divide-y divide-border text-sm">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                    <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Qty</th>
                    <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Price</th>
                    <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(order.items as unknown as { product_name: string; quantity: number; unit_price: number; subtotal: number }[]).map((item, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-medium text-foreground">{item.product_name}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-foreground">{item.quantity}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-foreground">₹{(item.unit_price ?? 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-right tabular-nums font-medium text-foreground">₹{(item.subtotal ?? 0).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
