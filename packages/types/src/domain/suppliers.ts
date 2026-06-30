export type PaymentTerms = 'immediate' | 'net_15' | 'net_30' | 'net_60' | 'due_on_receipt';
export type SupplierCategory = 'ingredient' | 'packaging' | 'equipment' | 'other';

export interface Supplier {
  id: string;
  supplierCode: string;
  name: string;
  organizationId?: string;
  category?: SupplierCategory;
  gstNumber?: string;
  panNumber?: string;
  contactName?: string;
  contactNameSecondary?: string;
  email?: string;
  emailSecondary?: string;
  phone?: string;
  phoneSecondary?: string;
  website?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country: string;
  latitude?: number;
  longitude?: number;
  paymentTerms: PaymentTerms;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankAccountHolder?: string;
  creditLimit?: number;
  outstandingBalance: number;
  totalPurchases: number;
  totalOrders: number;
  avgLeadTimeDays?: number;
  rating?: number;
  tags?: string[];
  notes?: string;
  lastOrderDate?: string;
  isActive: boolean;
  contacts?: SupplierContact[];
  createdAt: string;
  updatedAt: string;
}

export interface SupplierContact {
  id: string;
  supplierId: string;
  fullName: string;
  designation?: string;
  email?: string;
  phone?: string;
  isPrimary: boolean;
  notes?: string;
}

export interface SupplierRating {
  id: string;
  supplierId: string;
  rating: number;
  comment?: string;
  ratedBy?: string;
  createdAt: string;
}

export interface SupplierCreate {
  name: string;
  category?: SupplierCategory;
  gstNumber?: string;
  panNumber?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  paymentTerms?: PaymentTerms;
  notes?: string;
}

export interface SupplierUpdate {
  name?: string;
  category?: SupplierCategory;
  gstNumber?: string;
  panNumber?: string;
  contactName?: string;
  contactNameSecondary?: string;
  email?: string;
  emailSecondary?: string;
  phone?: string;
  phoneSecondary?: string;
  website?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  paymentTerms?: PaymentTerms;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankAccountHolder?: string;
  creditLimit?: number;
  tags?: string[];
  notes?: string;
  isActive?: boolean;
}

export interface SupplierOrder {
  id: string;
  supplierId: string;
  storeId: string;
  storeName?: string;
  status: 'draft' | 'pending' | 'approved' | 'shipped' | 'received' | 'cancelled';
  total: number;
  notes?: string;
  orderedDate: string;
  expectedDate?: string;
  deliveredDate?: string;
  items?: SupplierOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SupplierOrderItem {
  id: string;
  supplierOrderId: string;
  productId?: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
  receivedQuantity: number;
}
