export type StoreType = 'retail' | 'warehouse' | 'kiosk' | 'food_truck' | 'popup';

export interface Store {
  id: string;
  name: string;
  slug: string;
  organizationId?: string;
  managerId?: string;
  storeType: StoreType;
  address?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  phoneSecondary?: string;
  emergencyPhone?: string;
  email?: string;
  emailSecondary?: string;
  website?: string;
  timezone: string;
  openingDate?: string;
  features: StoreFeatures;
  seatingCapacity?: number;
  rating?: number;
  imageUrl?: string;
  settings: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface StoreFeatures {
  hasDineIn: boolean;
  hasTakeaway: boolean;
  hasDelivery: boolean;
  hasDriveThrough: boolean;
  hasParking: boolean;
}

export interface StoreHours {
  id?: string;
  storeId?: string;
  day: number;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface StoreSettings {
  currency: string;
  taxRate: number;
  orderPrefix: string;
  receiptFooter: string;
  lowStockThreshold: number;
  enableAutoReorder: boolean;
  defaultOrderStatus: string;
}

export interface StoreCreate {
  name: string;
  slug: string;
  organizationId?: string;
  managerId?: string;
  storeType?: StoreType;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  phone?: string;
  email?: string;
  timezone?: string;
  openingDate?: string;
}

export interface StoreUpdate {
  name?: string;
  managerId?: string;
  storeType?: StoreType;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  phoneSecondary?: string;
  emergencyPhone?: string;
  email?: string;
  emailSecondary?: string;
  website?: string;
  timezone?: string;
  openingDate?: string;
  hasDineIn?: boolean;
  hasTakeaway?: boolean;
  hasDelivery?: boolean;
  hasDriveThrough?: boolean;
  hasParking?: boolean;
  seatingCapacity?: number;
  imageUrl?: string;
  settings?: Record<string, unknown>;
  isActive?: boolean;
}
