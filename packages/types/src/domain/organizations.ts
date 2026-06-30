export interface Organization {
  id: string;
  name: string;
  slug: string;
  businessName?: string;
  gstNumber?: string;
  panNumber?: string;
  financialYearStart: number;
  financialYearEnd: number;
  timezone: string;
  currency: string;
  dateFormat: string;
  timeFormat: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  defaultTaxRate: number;
  defaultDiscount: number;
  settings: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface OrganizationSettings {
  invoicePrefix: string;
  receiptFooter: string;
  autoLowStockAlerts: boolean;
  enableLoyaltyProgram: boolean;
  orderConfirmationSms: boolean;
  businessHours: {
    monday: { open: string; close: string };
    tuesday: { open: string; close: string };
    wednesday: { open: string; close: string };
    thursday: { open: string; close: string };
    friday: { open: string; close: string };
    saturday: { open: string; close: string };
    sunday: { open: string; close: string; closed: boolean };
  };
}

export interface OrganizationCreate {
  name: string;
  slug: string;
  businessName?: string;
  gstNumber?: string;
  panNumber?: string;
  timezone?: string;
  currency?: string;
  address?: string;
  phone?: string;
  email?: string;
}

export interface OrganizationUpdate {
  name?: string;
  businessName?: string;
  gstNumber?: string;
  panNumber?: string;
  financialYearStart?: number;
  financialYearEnd?: number;
  timezone?: string;
  currency?: string;
  dateFormat?: string;
  timeFormat?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  defaultTaxRate?: number;
  defaultDiscount?: number;
  settings?: Record<string, unknown>;
  isActive?: boolean;
}
