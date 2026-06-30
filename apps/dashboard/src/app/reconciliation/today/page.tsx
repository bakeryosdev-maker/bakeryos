import { getProducts, getStores } from '@/lib/supabase/queries';
import { ReconciliationContent } from './reconciliation-content';

export const dynamic = 'force-dynamic';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function TodayReconciliationPage() {
  const [products, stores] = await Promise.all([
    safe(() => getProducts(), []),
    safe(() => getStores(), []),
  ]);

  const transformedProducts = products.map((p) => ({
    id: p.id,
    productName: p.name,
    sku: p.sku ?? '',
    unit: 'unit',
    openingStock: 0,
    unitCost: p.cost_price ?? 0,
    received: 0,
    sold: 0,
  }));

  const storeOptions = stores.map((s) => ({ value: s.slug ?? s.id, label: s.name }));

  return (
    <ReconciliationContent
      products={transformedProducts}
      stores={storeOptions}
    />
  );
}
