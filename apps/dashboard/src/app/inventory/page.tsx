import {
  getInventoryItems, getInventoryMovements, getInventoryTransfers,
  getInventoryCounts, getStores,
} from '@/lib/supabase/queries';
import { InventoryContent } from './inventory-content';

export const dynamic = 'force-dynamic';

export default async function InventoryPage() {
  const [inventoryItems, movements, transfers, counts, stores] = await Promise.all([
    getInventoryItems(),
    getInventoryMovements(),
    getInventoryTransfers(),
    getInventoryCounts(),
    getStores(),
  ]);

  const transformedItems = inventoryItems.map((item) => ({
    id: item.id,
    product: (item.product as unknown as { name: string })?.name ?? 'Unknown',
    sku: (item.product as unknown as { sku: string })?.sku ?? '',
    batch: item.batch_number ?? '',
    category: item.category ?? '',
    store: (item.store as unknown as { name: string })?.name ?? '',
    quantity: item.quantity ?? 0,
    unit: item.unit ?? 'unit',
    location: item.location ?? '',
    unitCost: item.unit_cost ?? 0,
    totalCost: (item.quantity ?? 0) * (item.unit_cost ?? 0),
    expiryDate: item.expiry_date ?? '',
    status: item.quantity === 0 ? 'Out of Stock' as const
      : item.quantity <= (item.low_stock_threshold ?? 10) ? 'Low Stock' as const
      : 'In Stock' as const,
  }));

  const transformedMovements = movements.map((m) => ({
    id: m.id,
    date: m.created_at?.split('T')[0] ?? '',
    product: (m.product as unknown as { name: string })?.name ?? 'Unknown',
    type: m.movement_type ?? '',
    quantity: m.quantity ?? 0,
    before: m.quantity_before ?? 0,
    after: m.quantity_after ?? 0,
    reference: m.reference_type ?? '',
    reason: m.reason ?? '',
  }));

  const transformedTransfers = transfers.map((t) => ({
    id: t.id,
    transferNo: t.transfer_number ?? '',
    fromStore: (t.from_store as unknown as { name: string })?.name ?? '',
    toStore: (t.to_store as unknown as { name: string })?.name ?? '',
    items: [],
    totalQty: 0,
    status: t.status ?? 'Draft',
    date: t.created_at?.split('T')[0] ?? '',
  }));

  const transformedCounts = counts.map((c) => ({
    id: c.id,
    date: c.count_date ?? c.created_at?.split('T')[0] ?? '',
    store: (c.store as unknown as { name: string })?.name ?? '',
    status: c.status ?? 'Draft',
    countedBy: c.counted_by ?? '',
    verifiedBy: c.verified_by ?? '—',
    varianceItems: 0,
  }));

  const storeList = stores.map((s) => s.name);

  return (
    <InventoryContent
      inventoryItems={transformedItems}
      movements={transformedMovements}
      transfers={transformedTransfers}
      counts={transformedCounts}
      stores={storeList}
    />
  );
}
