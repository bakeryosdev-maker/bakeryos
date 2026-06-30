export type ProductionStatus = 'planned' | 'in_progress' | 'completed' | 'cancelled';
export type DispatchStatus = 'pending' | 'dispatched' | 'in_transit' | 'delivered' | 'cancelled';
export type ReceiptStatus = 'received' | 'partially_received' | 'damaged';
export type VarianceType = 'ingredient' | 'labor' | 'overhead' | 'yield';

export interface ProductionBatch {
  id: string;
  storeId: string;
  storeName?: string;
  recipeId?: string;
  recipeName?: string;
  batchNumber: string;
  productionDate: string;
  quantity: number;
  yieldQuantity?: number;
  yieldUnit?: string;
  status: ProductionStatus;
  startedAt?: string;
  completedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface BatchIngredient {
  id: string;
  batchId: string;
  ingredientId: string;
  ingredientName?: string;
  plannedQuantity: number;
  actualQuantity: number;
  unit: string;
  costPerUnit: number;
  createdAt: string;
}

export interface ProductionCost {
  id: string;
  batchId: string;
  batchNumber?: string;
  ingredientCost: number;
  laborCost: number;
  overheadCost: number;
  totalCost: number;
  costPerUnit: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductionVariance {
  id: string;
  batchId: string;
  batchNumber?: string;
  varianceType: VarianceType;
  expectedValue: number;
  actualValue: number;
  varianceAmount: number;
  variancePercentage: number;
  reason?: string;
  createdAt: string;
  createdBy?: string;
}

export interface Dispatch {
  id: string;
  storeId: string;
  storeName?: string;
  destinationStoreId: string;
  destinationStoreName?: string;
  dispatchNumber: string;
  status: DispatchStatus;
  dispatchedAt?: string;
  notes?: string;
  items: DispatchItem[];
  receipt?: DispatchReceipt;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface DispatchItem {
  id: string;
  dispatchId: string;
  productId: string;
  productName?: string;
  batchId?: string;
  batchNumber?: string;
  quantity: number;
  createdAt: string;
}

export interface DispatchReceipt {
  id: string;
  dispatchId: string;
  receivedBy?: string;
  receivedByName?: string;
  receivedAt: string;
  status: ReceiptStatus;
  notes?: string;
  createdAt: string;
}
