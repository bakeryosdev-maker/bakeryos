import Link from 'next/link';
import { getCustomers } from '@/lib/supabase/queries';

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Customers</h1>
        <p className="mt-1 text-muted-foreground">View your bakery&apos;s customer base.</p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-muted-foreground">
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Email</th>
              <th className="px-6 py-4 font-medium">Phone</th>
              <th className="px-6 py-4 font-medium">Group</th>
              <th className="px-6 py-4 font-medium">Orders</th>
              <th className="px-6 py-4 font-medium">Total Spent</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-6 py-4 font-medium text-foreground">
                  <Link href={`/customers/${customer.id}`} className="hover:text-primary transition-colors">
                    {customer.full_name}
                  </Link>
                </td>
                <td className="px-6 py-4 text-muted-foreground">{customer.email ?? '—'}</td>
                <td className="px-6 py-4 text-muted-foreground">{customer.phone ?? '—'}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                    {customer.customer_group}
                  </span>
                </td>
                <td className="px-6 py-4 text-foreground">{customer.total_orders}</td>
                <td className="px-6 py-4 font-medium text-foreground">${Number(customer.total_spent).toFixed(2)}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
