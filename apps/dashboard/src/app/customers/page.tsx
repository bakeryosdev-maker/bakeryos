import CustomersList from './customers-list';

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Customers</h1>
        <p className="mt-1 text-muted-foreground">Manage your bakery&apos;s customer base.</p>
      </div>
      <CustomersList />
    </div>
  );
}
