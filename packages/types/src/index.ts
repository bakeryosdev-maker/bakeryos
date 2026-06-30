// Domain types
export type { User, UserRole, Session, Permissions } from './domain/auth';
export type { Product, ProductCategory, InventoryItem, InventoryBatch, InventoryMovement, InventoryTransfer, InventoryTransferItem, InventoryCount, InventoryCountItem, InventoryClosingStock, MovementType } from './domain/products';
export type { Order, OrderItem, OrderStatus } from './domain/orders';
export type { Customer, CustomerAddress, CustomerGroup } from './domain/customers';
export type { Employee, EmployeeRole, EmployeeShift, EmployeeStatus, EmployeeCreate, EmployeeUpdate } from './domain/employees';
export type { Organization, OrganizationSettings, OrganizationCreate, OrganizationUpdate } from './domain/organizations';
export type { Store, StoreHours, StoreSettings } from './domain/stores';
export type { Supplier, SupplierContact, SupplierOrder } from './domain/suppliers';
export type { Recipe, RecipeIngredient, Ingredient, RecipeStep } from './domain/recipes';
export type { ProductionBatch, BatchIngredient, ProductionCost, ProductionVariance, Dispatch, DispatchItem, DispatchReceipt, ProductionStatus, DispatchStatus, ReceiptStatus, VarianceType } from './domain/production';
export type { Metric, Report, Dashboard } from './domain/analytics';
export type { CashRegister, CashSession, CashTransaction, CashExpense, BankDeposit, CashDifference, CashTransactionType, SessionStatus } from './domain/cash';
export type { DailyReconciliation, ReconciliationStockItem, ReconciliationWaste, ReconciliationConsumption, ReconciliationFreebie, ReconciliationCash, RootCauseAnalysis, HealthScoreLog, ReconciliationStatus, AnalysisStatus, RCACategory } from './domain/reconciliation';
export type { Notification, NotificationPreference, NotificationTemplate, NotificationType, NotificationSeverity, NotificationChannel } from './domain/notification';
export type { Permission, Role, RolePermission, AuditLog, TaxRate, BackupConfig, BackupRecord, BackupStatus, BackupType } from './domain/settings';

// Utility types
export type { Database, Json } from './database';
export type Brand<T, B extends string> = T & { __brand: B };
export type DeepPartial<T> = T extends object ? { [P in keyof T]?: DeepPartial<T[P]> } : T;

export type ID = Brand<string, 'ID'>;
export type Timestamp = Brand<string, 'Timestamp'>;
