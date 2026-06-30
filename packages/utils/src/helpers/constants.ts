export const APP_NAME = 'BakeryOS';

export const PAGINATION = {
  defaultPageSize: 20,
  maxPageSize: 100,
} as const;

export const ROLES = ['admin', 'manager', 'staff'] as const;

export const LIMITS = {
  maxFileSize: 10 * 1024 * 1024, // 10 MB
  maxUploadFiles: 10,
  maxLoginAttempts: 5,
  sessionTimeout: 60 * 60 * 24 * 7, // 7 days
} as const;
