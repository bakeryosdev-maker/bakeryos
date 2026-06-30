export type UserRole = 'admin' | 'manager' | 'staff';

export interface User {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  role: UserRole;
  storeId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: User;
}

export interface Permissions {
  canManageProducts: boolean;
  canManageOrders: boolean;
  canManageEmployees: boolean;
  canManageStores: boolean;
  canManageSuppliers: boolean;
  canViewAnalytics: boolean;
  canManageSettings: boolean;
}
