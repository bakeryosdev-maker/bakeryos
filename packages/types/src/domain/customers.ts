export interface Customer {
  id: string;
  email?: string;
  phone?: string;
  fullName: string;
  notes?: string;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerAddress {
  id: string;
  customerId: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
}

export type CustomerGroup = 'regular' | 'vip' | 'wholesale' | 'new';
