import { getStores, getMasterInventoryItems } from '@/lib/supabase/queries';
import { InventoryForm } from './inventory-form';

export const dynamic = 'force-dynamic';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function NewInventoryPage() {
  const [rawItems, rawStores] = await Promise.all([
    safe(() => getMasterInventoryItems(), []),
    safe(() => getStores(), []),
  ]);

  const items = (rawItems ?? []).map((i) => ({
    id: i.id,
    code: i.code,
    name: i.name,
    unit: i.unit,
    category: i.category,
  }));

  const stores = (rawStores ?? []).map((s) => ({
    id: s.id,
    name: s.name,
  }));

  return <InventoryForm items={items} stores={stores} />;
}
