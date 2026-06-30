import { getStores, getSuppliers, getMasterInventoryItems } from '@/lib/supabase/queries';
import { ReceiveForm } from './receive-form';

export const dynamic = 'force-dynamic';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function ReceivePage() {
  const [rawStores, rawSuppliers, rawItems] = await Promise.all([
    safe(() => getStores(), []),
    safe(() => getSuppliers(), []),
    safe(() => getMasterInventoryItems(), []),
  ]);

  const stores = (rawStores ?? []).map((s) => ({ id: s.id, name: s.name }));
  const suppliers = (rawSuppliers ?? []).map((s) => ({ id: s.id, name: s.name }));
  const items = (rawItems ?? []).map((i) => ({
    id: i.id,
    code: i.code,
    name: i.name,
    unit: i.unit,
    category: i.category,
  }));

  return <ReceiveForm stores={stores} suppliers={suppliers} items={items} />;
}
