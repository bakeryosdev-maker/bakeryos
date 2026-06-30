export type ReconciliationStatus = 'draft' | 'completed' | 'verified';
export type AnalysisStatus = 'open' | 'resolved';
export type RCACategory = 'stock_variance' | 'cash_variance' | 'waste' | 'theft' | 'damage' | 'system_error' | 'other';

export interface DailyReconciliation {
  id: string;
  storeId: string;
  storeName?: string;
  reconciliationDate: string;
  status: ReconciliationStatus;

  openingStockValue: number;
  receivedValue: number;
  salesValue: number;
  transferOutValue: number;
  transferInValue: number;
  wasteValue: number;
  staffConsumptionValue: number;
  freeItemsValue: number;
  expectedClosingValue: number;
  actualClosingValue: number;
  stockVariance: number;

  cashExpected: number;
  cashActual: number;
  cashVariance: number;

  healthScore: number;
  notes?: string;
  reconciledAt?: string;
  verifiedAt?: string;
  verifiedBy?: string;

  stockItems?: ReconciliationStockItem[];
  waste?: ReconciliationWaste[];
  consumption?: ReconciliationConsumption[];
  freebies?: ReconciliationFreebie[];
  cash?: ReconciliationCash;
  analyses?: RootCauseAnalysis[];

  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface ReconciliationStockItem {
  id: string;
  reconciliationId: string;
  productId: string;
  productName?: string;
  sku?: string;
  unit: string;
  openingStock: number;
  received: number;
  sold: number;
  transferred: number;
  wasted: number;
  staffConsumed: number;
  freeItems: number;
  expectedClosing: number;
  actualClosing: number;
  variance: number;
  unitCost: number;
  notes?: string;
  createdAt: string;
}

export interface ReconciliationWaste {
  id: string;
  reconciliationId: string;
  productId: string;
  productName?: string;
  quantity: number;
  unit: string;
  reason: string;
  notes?: string;
  createdAt: string;
}

export interface ReconciliationConsumption {
  id: string;
  reconciliationId: string;
  productId: string;
  productName?: string;
  quantity: number;
  unit: string;
  consumedBy?: string;
  notes?: string;
  createdAt: string;
}

export interface ReconciliationFreebie {
  id: string;
  reconciliationId: string;
  productId: string;
  productName?: string;
  quantity: number;
  unit: string;
  reason?: string;
  notes?: string;
  createdAt: string;
}

export interface ReconciliationCash {
  id: string;
  reconciliationId: string;
  denominations: Record<string, number>;
  cashTotal: number;
  cardTotal: number;
  upiTotal: number;
  totalCollections: number;
  notes?: string;
  createdAt: string;
}

export interface RootCauseAnalysis {
  id: string;
  reconciliationId: string;
  category: RCACategory;
  issueDescription: string;
  rootCause?: string;
  impactAmount: number;
  actionTaken?: string;
  actionOwner?: string;
  status: AnalysisStatus;
  resolutionDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HealthScoreLog {
  id: string;
  storeId: string;
  storeName?: string;
  reconciliationId?: string;
  reconciliationDate: string;
  healthScore: number;
  stockVariancePct: number;
  cashVariancePct: number;
  wastePct: number;
  createdAt: string;
}
