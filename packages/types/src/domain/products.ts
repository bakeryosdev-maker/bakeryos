export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  icon?: string;
  imageUrl?: string;
  displayOnPos: boolean;
  taxCategory?: string;
  sortOrder: number;
  isActive: boolean;
  children?: ProductCategory[];
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  storeId: string;
  categoryId?: string;
  categoryName?: string;
  name: string;
  slug: string;
  description?: string;
  sku?: string;
  barcode?: string;
  productCode?: string;
  gstRate: number;
  hsnCode?: string;
  price: number;
  cost?: number;
  unit: string;
  weight?: number;
  weightUnit?: string;
  shelfLifeDays?: number;
  isTaxable: boolean;
  taxInclusive: boolean;
  tags?: string[];
  imageUrl?: string;
  images?: ProductImage[];
  nutrition?: ProductNutrition;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  minOrderQty: number;
  maxOrderQty?: number;
  preparationTime?: number;
  calorieInfo?: string;
  allergenInfo?: string;
  dietaryInfo?: string[];
  availableFrom?: string;
  availableTo?: string;
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  sku?: string;
  priceAdjustment: number;
  costAdjustment: number;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  alt?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductNutrition {
  id: string;
  productId: string;
  servingSize?: string;
  servingSizeUnit?: string;
  calories?: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
  fiberG?: number;
  sugarG?: number;
  sodiumMg?: number;
  cholesterolMg?: number;
}

export interface ProductCreate {
  storeId: string;
  categoryId?: string;
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  gstRate?: number;
  hsnCode?: string;
  price: number;
  cost?: number;
  unit?: string;
  weight?: number;
  weightUnit?: string;
  shelfLifeDays?: number;
  isTaxable?: boolean;
  taxInclusive?: boolean;
  tags?: string[];
  isFeatured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
  minOrderQty?: number;
  maxOrderQty?: number;
  preparationTime?: number;
  calorieInfo?: string;
  allergenInfo?: string;
  dietaryInfo?: string[];
}

export interface ProductUpdate {
  categoryId?: string;
  name?: string;
  description?: string;
  sku?: string;
  barcode?: string;
  gstRate?: number;
  hsnCode?: string;
  price?: number;
  cost?: number;
  unit?: string;
  weight?: number;
  weightUnit?: string;
  shelfLifeDays?: number;
  isTaxable?: boolean;
  taxInclusive?: boolean;
  tags?: string[];
  isFeatured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
  minOrderQty?: number;
  maxOrderQty?: number;
  preparationTime?: number;
  calorieInfo?: string;
  allergenInfo?: string;
  dietaryInfo?: string[];
  imageUrl?: string;
}

export interface ProductSearchParams {
  query?: string;
  categoryId?: string;
  storeId?: string;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  tags?: string[];
  dietaryInfo?: string[];
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export type MovementType = 'opening' | 'received' | 'sold' | 'transferred' | 'transferred_in' | 'transferred_out' | 'adjusted' | 'damaged' | 'wasted' | 'returned' | 'expired' | 'counted';

export interface InventoryItem {
  id: string;
  storeId: string;
  productId: string;
  productName?: string;
  variantId?: string;
  variantName?: string;
  batchNumber?: string;
  quantity: number;
  unit: string;
  unitCost?: number;
  totalCost?: number;
  location?: string;
  expiryDate?: string;
  manufacturedDate?: string;
  receivedDate?: string;
  lowStockThreshold: number;
  minStockLevel?: number;
  maxStockLevel?: number;
  reorderPoint?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryBatch {
  id: string;
  inventoryId: string;
  storeId: string;
  productId: string;
  productName?: string;
  batchNumber: string;
  quantity: number;
  unit: string;
  unitCost?: number;
  totalCost?: number;
  manufacturedDate?: string;
  expiryDate?: string;
  receivedDate: string;
  supplierId?: string;
  supplierName?: string;
  supplierOrderId?: string;
  notes?: string;
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  inventoryId: string;
  storeId: string;
  productId: string;
  productName?: string;
  variantId?: string;
  movementType: MovementType;
  quantity: number;
  quantityBefore: number;
  quantityAfter: number;
  referenceType?: string;
  referenceId?: string;
  reason?: string;
  createdBy?: string;
  createdAt: string;
}

export interface InventoryTransfer {
  id: string;
  transferNumber: string;
  fromStoreId: string;
  fromStoreName?: string;
  toStoreId: string;
  toStoreName?: string;
  status: 'draft' | 'pending' | 'approved' | 'in_transit' | 'completed' | 'cancelled';
  totalItems: number;
  totalQuantity: number;
  notes?: string;
  requestedBy?: string;
  approvedBy?: string;
  approvedAt?: string;
  completedAt?: string;
  items?: InventoryTransferItem[];
  createdAt: string;
  updatedAt: string;
}

export interface InventoryTransferItem {
  id: string;
  transferId: string;
  inventoryId?: string;
  productId: string;
  productName?: string;
  variantId?: string;
  batchNumber?: string;
  quantity: number;
  unit: string;
  unitCost?: number;
}

export interface InventoryCount {
  id: string;
  storeId: string;
  storeName?: string;
  countDate: string;
  status: 'draft' | 'in_progress' | 'completed' | 'verified';
  notes?: string;
  countedBy?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  items?: InventoryCountItem[];
  createdAt: string;
  updatedAt: string;
}

export interface InventoryCountItem {
  id: string;
  countId: string;
  inventoryId: string;
  productId: string;
  productName?: string;
  variantId?: string;
  expectedQuantity: number;
  countedQuantity: number;
  variance: number;
  notes?: string;
}

export interface InventoryClosingStock {
  id: string;
  storeId: string;
  productId: string;
  productName?: string;
  variantId?: string;
  snapshotDate: string;
  openingQuantity: number;
  quantityReceived: number;
  quantitySold: number;
  quantityTransferredIn: number;
  quantityTransferredOut: number;
  quantityAdjusted: number;
  quantityWasted: number;
  closingQuantity: number;
  unitCost?: number;
  totalValue?: number;
}
