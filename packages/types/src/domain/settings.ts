export type BackupStatus = 'pending' | 'in_progress' | 'completed' | 'failed';
export type BackupType = 'full' | 'partial' | 'config_only';

export interface Permission {
  id: string;
  code: string;
  name: string;
  description?: string;
  module: string;
  isSystem: boolean;
  createdAt: string;
  deletedAt?: string;
}

export interface Role {
  id: string;
  organizationId?: string;
  name: string;
  slug: string;
  description?: string;
  isSystem: boolean;
  priority: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  createdAt: string;
  createdBy?: string;
}

export interface AuditLog {
  id: string;
  organizationId?: string;
  storeId?: string;
  storeName?: string;
  userId?: string;
  userName?: string;
  action: string;
  entityType: string;
  entityId?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface TaxRate {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  rate: number;
  type: string;
  isDefault: boolean;
  isCompound: boolean;
  appliesTo: string;
  description?: string;
  isActive: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface BackupConfig {
  id: string;
  organizationId: string;
  frequency: string;
  retentionDays: number;
  backupType: BackupType;
  includeMedia: boolean;
  timeOfDay: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  lastRunAt?: string;
  nextRunAt?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface BackupRecord {
  id: string;
  organizationId: string;
  configId?: string;
  backupType: BackupType;
  status: BackupStatus;
  fileSize?: number;
  filePath?: string;
  fileUrl?: string;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
  createdBy?: string;
  createdAt: string;
}
