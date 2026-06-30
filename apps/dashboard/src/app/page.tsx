import {
  getDashboardSummary, getWeeklySalesData, getWeeklyCashFlowData,
  getTopProducts, getStoreRankings, getDashboardAlerts, getProductionStats,
  getStores,
} from '@/lib/supabase/queries';
import { DashboardContent } from './dashboard-content';
import type { DashboardSummary, WeeklySalesData, TopProduct, StoreRanking, Alert } from '@/lib/data/types';

export const dynamic = 'force-dynamic';

const EMPTY_SUMMARY: DashboardSummary = {
  totalSales: 0, totalOrders: 0, cashInHand: 0, cashExpenses: 0,
  batchesActive: 0, batchesCompleted: 0, stockAlerts: 0, pendingReconciliation: 0,
};
const EMPTY_WEEKLY: WeeklySalesData[] = [];
const EMPTY_PRODUCTS: TopProduct[] = [];
const EMPTY_RANKINGS: StoreRanking[] = [];
const EMPTY_ALERTS: Alert[] = [];
const EMPTY_PRODUCTION = { activeBatches: 0, completedToday: 0, totalOutput: 0, yieldRate: 0, wastage: 0, costs: 0 };

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.error(`[Dashboard query failed]:`, e);
    return fallback;
  }
}

export default async function OwnerDashboardPage() {
  const [
    summary, weeklySales, weeklyCashFlow, topProducts,
    storeRankings, alerts, productionStats, stores,
  ] = await Promise.all([
    safe(getDashboardSummary, EMPTY_SUMMARY),
    safe(getWeeklySalesData, EMPTY_WEEKLY),
    safe(getWeeklyCashFlowData, EMPTY_WEEKLY),
    safe(getTopProducts, EMPTY_PRODUCTS),
    safe(getStoreRankings, EMPTY_RANKINGS),
    safe(getDashboardAlerts, EMPTY_ALERTS),
    safe(getProductionStats, EMPTY_PRODUCTION),
    safe(getStores, []),
  ]);

  const storeOptions = stores.map((s) => ({ value: s.slug ?? s.id, label: s.name }));

  return (
    <DashboardContent
      summary={summary}
      weeklySales={weeklySales}
      weeklyCashFlow={weeklyCashFlow}
      topProducts={topProducts}
      storeRankings={storeRankings}
      alerts={alerts}
      productionStats={productionStats}
      storeOptions={storeOptions}
    />
  );
}
