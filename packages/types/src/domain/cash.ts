export type CashTransactionType = 'opening' | 'expense' | 'withdrawal' | 'bank_deposit' | 'closing' | 'adjustment';
export type SessionStatus = 'open' | 'closed';

export interface CashRegister {
  id: string;
  storeId: string;
  storeName?: string;
  name: string;
  registerNumber?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface CashSession {
  id: string;
  registerId: string;
  registerName?: string;
  storeId: string;
  storeName?: string;
  sessionNumber: string;
  openedAt: string;
  closedAt?: string;
  openingBalance: number;
  closingBalance?: number;
  expectedBalance?: number;
  status: SessionStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface CashTransaction {
  id: string;
  sessionId: string;
  transactionType: CashTransactionType;
  amount: number;
  direction: 'in' | 'out';
  balanceBefore: number;
  balanceAfter: number;
  description?: string;
  referenceId?: string;
  referenceType?: string;
  createdAt: string;
  createdBy?: string;
}

export interface CashExpense {
  id: string;
  transactionId: string;
  expenseCategory: string;
  vendorName?: string;
  receiptNumber?: string;
  notes?: string;
  createdAt: string;
  createdBy?: string;
}

export interface BankDeposit {
  id: string;
  transactionId: string;
  bankName: string;
  accountNumber?: string;
  depositSlipNumber?: string;
  depositedBy?: string;
  notes?: string;
  createdAt: string;
  createdBy?: string;
}

export interface CashDifference {
  id: string;
  sessionId: string;
  sessionNumber?: string;
  expectedAmount: number;
  actualAmount: number;
  difference: number;
  reason?: string;
  createdAt: string;
  createdBy?: string;
}
