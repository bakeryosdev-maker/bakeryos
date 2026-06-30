// Re-export all types from the shared types package
export type {
  User,
  UserRole,
  Session,
  Permissions,
  Product,
  ProductCategory,
  Order,
  OrderItem,
  OrderStatus,
  Customer,
  CustomerAddress,
  Employee,
  EmployeeRole,
  EmployeeShift as Shift,
  Store,
  StoreHours,
  Supplier,
  SupplierOrder,
  Recipe,
  RecipeIngredient,
  RecipeStep,
  Metric,
  Report,
  Dashboard,
  Json,
  Brand,
  DeepPartial,
  ID,
  Timestamp,
} from '@bakeryos/types';

// Local web-specific types
export type PageProps<T = never> = {
  params: T;
  searchParams?: Record<string, string | string[] | undefined>;
};

export type LayoutProps<T = never> = {
  children: React.ReactNode;
  params: T;
};
