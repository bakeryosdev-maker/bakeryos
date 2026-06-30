import type { UserRole } from './auth';

export type EmployeeStatus = 'pending' | 'invited' | 'active' | 'suspended';

export interface Employee {
  id: string;
  profileId: string;
  storeId: string;
  employeeCode: string;
  role: UserRole;
  jobTitle?: string;
  phone?: string;
  email?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  dateOfBirth?: string;
  address?: string;
  photoUrl?: string;
  notes?: string;
  hourlyRate?: number;
  salary?: number;
  hireDate?: string;
  invitationStatus: EmployeeStatus;
  invitationToken?: string;
  invitationSentAt?: string;
  invitationAcceptedAt?: string;
  passwordResetAt?: string;
  lastLoginAt?: string;
  isActive: boolean;
  stores?: EmployeeStore[];
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeStore {
  employeeId: string;
  storeId: string;
  isPrimary: boolean;
  storeName?: string;
}

export interface EmployeeCreate {
  profileId?: string;
  storeId: string;
  role?: UserRole;
  jobTitle?: string;
  phone?: string;
  email?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  dateOfBirth?: string;
  address?: string;
  hourlyRate?: number;
  salary?: number;
  hireDate?: string;
  notes?: string;
  sendInvitation?: boolean;
  storeIds?: string[];
}

export interface EmployeeUpdate {
  storeId?: string;
  role?: UserRole;
  jobTitle?: string;
  phone?: string;
  email?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  dateOfBirth?: string;
  address?: string;
  photoUrl?: string;
  notes?: string;
  hourlyRate?: number;
  salary?: number;
  hireDate?: string;
  isActive?: boolean;
  invitationStatus?: EmployeeStatus;
  storeIds?: string[];
}

export interface EmployeeShift {
  id: string;
  employeeId: string;
  storeId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
}

export interface EmployeeTimeEntry {
  id: string;
  employeeId: string;
  storeId: string;
  clockIn: string;
  clockOut?: string;
  notes?: string;
  duration?: number;
}

export type EmployeeRole = UserRole;
