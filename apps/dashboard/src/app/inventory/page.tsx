import {
  getInventoryItems, getInventoryMovements, getInventoryTransfers,
  getInventoryCounts, getStores, getInventoryItemsByIds,
} from '@/lib/supabase/queries';
import { InventoryContent } from './inventory-content';

export const dynamic = 'force-dynamic';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function InventoryPage() {
  const [rawItems, rawMovements, rawTransfers, rawCounts, rawStores] = await Promise.all([
    safe(() => getInventoryItems(), []),
    safe(() => getInventoryMovements(), []),
    safe(() => getInventoryTransfers(), []),
    safe(() => getInventoryCounts(), []),
    safe(() => getStores(), []),
  ]);

  const inventoryItems = (rawItems ?? []).map((item) => {
    const masterItem = item.master_item as unknown as { code: string; name: string; category: string } | null;
    const product = item.product as unknown as { name: string; sku: string } | null;
    return {
      id: item.id,
      product: masterItem?.name ?? product?.name ?? 'Unknown',
      sku: masterItem?.code ?? product?.sku ?? '',
      batch: item.batch_number ?? '',
      category: masterItem?.category ?? item.category ?? '',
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
    };
  });

  // Collect inventory_ids from movements and transfer items for name resolution
  const allInvIds = new Set<string>();
  for (const m of (rawMovements ?? [])) {
    const invId = (m as unknown as { inventory_id: string | null }).inventory_id;
    if (invId) allInvIds.add(invId);
  }
  for (const t of (rawTransfers ?? [])) {
    for (const i of ((t.items as unknown as { inventory_id: string | null }[] | null) ?? [])) {
      if (i.inventory_id) allInvIds.add(i.inventory_id);
    }
  }

  const invNameMap = new Map<string, string>();
  if (allInvIds.size > 0) {
    const invItems = await safe(() => getInventoryItemsByIds([...allInvIds]), []);
    for (const inv of invItems) {
      const masterItem = inv.master_item as unknown as { name: string } | null;
      const product = inv.product as unknown as { name: string } | null;
      invNameMap.set(inv.id, masterItem?.name ?? product?.name ?? 'Unknown');
    }
  }

  const movements = (rawMovements ?? []).map((m) => {
    const invId = (m as unknown as { inventory_id: string | null }).inventory_id;
    return {
      id: m.id,
      date: m.created_at?.split('T')[0] ?? '',
      product: invNameMap.get(invId ?? '') ?? 'Unknown',
      type: m.movement_type ?? '',
      quantity: m.quantity ?? 0,
      before: m.quantity_before ?? 0,
      after: m.quantity_after ?? 0,
      reference: m.reference_type ?? '',
      reason: m.reason ?? '',
    };
  });

  const transfers = (rawTransfers ?? []).map((t) => {
    const items = (t.items as unknown as { quantity: number; unit: string; batch_number: string | null; inventory_id: string | null }[] | null) ?? [];
    return {
      id: t.id,
      transferNo: t.transfer_number ?? '',
      fromStore: (t.from_store as unknown as { name: string })?.name ?? '',
      toStore: (t.to_store as unknown as { name: string })?.name ?? '',
      items: items.map((item) => ({
        product: invNameMap.get(item.inventory_id ?? '') ?? 'Unknown',
        batch: item.batch_number ?? '',
        quantity: item.quantity ?? 0,
        unit: item.unit ?? 'unit',
      })),
      totalQty: items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
      status: t.status ?? 'Draft',
      date: t.created_at?.split('T')[0] ?? '',
    };
  });

  const counts = (rawCounts ?? []).map((c) => {
    const countItems = (c.count_items as unknown as { variance: number }[] | null) ?? [];
    const varianceItems = countItems.filter((item) => item.variance !== 0).length;
    return {
      id: c.id,
      date: c.count_date ?? c.created_at?.split('T')[0] ?? '',
      store: (c.store as unknown as { name: string })?.name ?? '',
      status: c.status ?? 'Draft',
      countedBy: c.counted_by ?? '',
      verifiedBy: c.verified_by ?? '—',
      varianceItems,
    };
  });

  const stores = (rawStores ?? []).map((s) => s.name);

  return (
    <InventoryContent
      inventoryItems={inventoryItems}
      movements={movements}
      transfers={transfers}
      counts={counts}
      stores={stores}
    />
  );
}
