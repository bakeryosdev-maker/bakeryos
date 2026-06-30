import { getStores, getInventoryItems } from '@/lib/supabase/queries';
import { WasteForm } from './waste-form';

export const dynamic = 'force-dynamic';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function WastePage() {
  const [rawStores, rawInventory] = await Promise.all([
    safe(() => getStores(), []),
    safe(() => getInventoryItems(), []),
  ]);

  const stores = (rawStores ?? []).map((s) => ({ id: s.id, name: s.name }));
  const inventoryItems = (rawInventory ?? []).map((i) => ({
    id: i.id,
    store_id: i.store_id,
    product_id: i.product_id,
    variant_id: i.variant_id,
    product_name: (i.product as unknown as { name: string })?.name ?? '',
    master_item_name: (i.master_item as unknown as { name: string })?.name ?? null,
    batch_number: i.batch_number,
    expiry_date: i.expiry_date,
    quantity: i.quantity,
    unit: i.unit,
    store_name: (i.store as unknown as { name: string })?.name ?? 'Unknown',
  }));

  return <WasteForm stores={stores} inventoryItems={inventoryItems} />;
}
