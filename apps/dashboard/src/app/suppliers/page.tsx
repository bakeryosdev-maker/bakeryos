import { getSuppliers } from '@/lib/supabase/queries';
import SuppliersList from './suppliers-list';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function SuppliersPage() {
  const suppliers = await safe(() => getSuppliers(), []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Suppliers</h2>
      <SuppliersList suppliers={suppliers} />
    </div>
  );
}
