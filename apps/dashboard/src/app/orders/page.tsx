import { getOrders } from '@/lib/supabase/queries';
import OrdersList from './orders-list';

export default async function OrdersPage() {
  const orders = await getOrders();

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
