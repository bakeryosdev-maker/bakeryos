import { getMasterInventoryItems, checkMasterInventoryTableExists } from '@/lib/supabase/actions';
import { InventoryItemsContent } from './inventory-items-content';

export const dynamic = 'force-dynamic';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function InventoryItemsPage() {
  const [items, tableExists] = await Promise.all([
    safe(() => getMasterInventoryItems(), []),
    checkMasterInventoryTableExists(),
  ]);
  return <InventoryItemsContent items={items ?? []} needsMigration={!tableExists} />;
}
