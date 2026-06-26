import {
  getDashboardSummary, getWeeklySalesData, getWeeklyCashFlowData,
  getTopProducts, getStoreRankings, getDashboardAlerts, getProductionStats,
  getStores,
} from '@/lib/supabase/queries';
import { DashboardContent } from './dashboard-content';

export const dynamic = 'force-dynamic';

export default async function OwnerDashboardPage() {
  const [
    summary, weeklySales, weeklyCashFlow, topProducts,
    storeRankings, alerts, productionStats, stores,
  ] = await Promise.all([
    getDashboardSummary(),
    getWeeklySalesData(),
    getWeeklyCashFlowData(),
    getTopProducts(),
    getStoreRankings(),
    getDashboardAlerts(),
    getProductionStats(),
    getStores(),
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
