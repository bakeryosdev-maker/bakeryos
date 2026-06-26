import Link from 'next/link';
import { ArrowLeft, Mail, Phone, ShoppingBag, DollarSign } from 'lucide-react';
import { getCustomer, getOrders } from '@/lib/supabase/queries';

export const dynamic = 'force-dynamic';

export default async function CustomerDetailPage({ params }: { params: { id: string } }) {
  const [customer, orders] = await Promise.all([
    getCustomer(params.id),
    getOrders(),
  ]);

  const customerOrders = orders.filter((o) => o.customer_id === params.id);
  const totalSpent = customerOrders.reduce((sum, o) => sum + (o.total ?? 0), 0);

  if (!customer) {
    return (
      <div className="space-y-6">
        <Link href="/customers" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Customers
        </Link>
        <div className="rounded-xl border bg-card p-12 text-center">
          <p className="text-muted-foreground">Customer not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/customers" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to Customers
      </Link>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{customer.full_name}</h1>
            <p className="mt-1 text-muted-foreground">Customer since {customer.created_at ? new Date(customer.created_at).getFullYear() : '2024'}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <Mail className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium text-foreground">{customer.email ?? '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <Phone className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium text-foreground">{customer.phone ?? '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <ShoppingBag className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="font-medium text-foreground">{customerOrders.length}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-lg border p-4">
          <DollarSign className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Total Spent</p>
            <p className="font-medium text-foreground">₹{totalSpent.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
