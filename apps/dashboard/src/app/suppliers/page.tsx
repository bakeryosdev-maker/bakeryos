import { getSuppliers } from '@/lib/supabase/queries';
import SuppliersList from './suppliers-list';

export default async function SuppliersPage() {
  const suppliers = await getSuppliers();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Suppliers</h2>
      <SuppliersList suppliers={suppliers} />
    </div>
  );
}
