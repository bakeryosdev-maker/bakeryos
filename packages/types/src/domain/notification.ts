export type NotificationType = 'low_stock' | 'cash_difference' | 'stock_difference' | 'expiry' | 'production_delay';
export type NotificationSeverity = 'info' | 'warning' | 'critical';
export type NotificationChannel = 'dashboard' | 'push' | 'mobile';

export interface Notification {
  id: string;
  storeId?: string;
  storeName?: string;
  organizationId?: string;
  type: NotificationType;
  severity: NotificationSeverity;
  channel: NotificationChannel;
  title: string;
  message?: string;
  link?: string;
  metadata?: Record<string, unknown>;
  read: boolean;
  readAt?: string;
  dismissed: boolean;
  dismissedAt?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface NotificationPreference {
  id: string;
  userId: string;
  storeId?: string;
  type: NotificationType;
  channel: NotificationChannel;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface NotificationTemplate {
  id: string;
  type: NotificationType;
  channel: NotificationChannel;
  titleTemplate: string;
  bodyTemplate: string;
  severity: NotificationSeverity;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}
