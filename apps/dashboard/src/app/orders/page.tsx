import { getOrders } from '@/lib/supabase/queries';
import OrdersList from './orders-list';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function OrdersPage() {
  const orders = await safe(() => getOrders(), []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Orders</h1>
        <p className="mt-1 text-muted-foreground">View and manage customer orders.</p>
      </div>

      <OrdersList orders={orders} />
    </div>
  );
}
