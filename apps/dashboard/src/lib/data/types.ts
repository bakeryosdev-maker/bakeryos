export interface DashboardSummary {
  totalSales: number;
  totalOrders: number;
  cashInHand: number;
  cashExpenses: number;
  batchesActive: number;
  batchesCompleted: number;
  stockAlerts: number;
  pendingReconciliation: number;
}

export interface WeeklySalesData {
  label: string;
  value: number;
}

export interface TopProduct {
  name: string;
  sold: number;
  revenue: number;
  growth: number;
}

export interface StoreRanking {
  name: string;
  revenue: number;
  orders: number;
  growth: number;
  health: number;
  rank: number;
}

export interface Alert {
  type: 'critical' | 'warning' | 'info';
  message: string;
  icon: string;
}
