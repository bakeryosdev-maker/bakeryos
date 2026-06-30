-- Migration: 00010_cash_management
-- Description: Cash management — registers, sessions, transactions, expenses, deposits, differences
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. ENUMS
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE cash_transaction_type AS ENUM ('opening', 'expense', 'withdrawal', 'bank_deposit', 'closing', 'adjustment');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE session_status AS ENUM ('open', 'closed');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. SEQUENCE
-- ─────────────────────────────────────────────────────────────────────────────

CREATE SEQUENCE IF NOT EXISTS seq_session_number START 1 INCREMENT 1;

-- ============================================================================
-- 3. TABLES
-- ============================================================================

-- 3.1. Cash Registers
CREATE TABLE IF NOT EXISTS cash_registers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id        UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  register_number TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ
);

-- 3.2. Cash Sessions
CREATE TABLE IF NOT EXISTS cash_sessions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  register_id      UUID NOT NULL REFERENCES cash_registers(id) ON DELETE CASCADE,
  store_id         UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  session_number   TEXT NOT NULL,
  opened_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at        TIMESTAMPTZ,
  opening_balance  DECIMAL(12,2) NOT NULL DEFAULT 0,
  closing_balance  DECIMAL(12,2),
  expected_balance DECIMAL(12,2),
  status           session_status NOT NULL DEFAULT 'open',
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES auth.users(id),
  updated_by       UUID REFERENCES auth.users(id),
  deleted_at       TIMESTAMPTZ
);

-- 3.3. Cash Transactions (unified ledger)
CREATE TABLE IF NOT EXISTS cash_transactions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       UUID NOT NULL REFERENCES cash_sessions(id) ON DELETE CASCADE,
  transaction_type cash_transaction_type NOT NULL,
  amount           DECIMAL(12,2) NOT NULL,
  direction        TEXT NOT NULL DEFAULT 'in',
  balance_before   DECIMAL(12,2) NOT NULL,
  balance_after    DECIMAL(12,2) NOT NULL,
  description      TEXT,
  reference_id     UUID,
  reference_type   TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES auth.users(id)
);

-- 3.4. Cash Expenses
CREATE TABLE IF NOT EXISTS cash_expenses (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id   UUID NOT NULL REFERENCES cash_transactions(id) ON DELETE CASCADE UNIQUE,
  expense_category TEXT NOT NULL,
  vendor_name      TEXT,
  receipt_number   TEXT,
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES auth.users(id)
);

-- 3.5. Bank Deposits
CREATE TABLE IF NOT EXISTS bank_deposits (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id    UUID NOT NULL REFERENCES cash_transactions(id) ON DELETE CASCADE UNIQUE,
  bank_name         TEXT NOT NULL,
  account_number    TEXT,
  deposit_slip_number TEXT,
  deposited_by      TEXT,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by        UUID REFERENCES auth.users(id)
);

-- 3.6. Cash Differences
CREATE TABLE IF NOT EXISTS cash_differences (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       UUID NOT NULL REFERENCES cash_sessions(id) ON DELETE CASCADE,
  expected_amount  DECIMAL(12,2) NOT NULL DEFAULT 0,
  actual_amount    DECIMAL(12,2) NOT NULL DEFAULT 0,
  difference       DECIMAL(12,2) NOT NULL DEFAULT 0,
  reason           TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES auth.users(id)
);

-- ============================================================================
-- 4. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_cash_registers_store ON cash_registers(store_id);
CREATE INDEX IF NOT EXISTS idx_cash_registers_active ON cash_registers(is_active) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_cash_sessions_register ON cash_sessions(register_id);
CREATE INDEX IF NOT EXISTS idx_cash_sessions_store ON cash_sessions(store_id);
CREATE INDEX IF NOT EXISTS idx_cash_sessions_status ON cash_sessions(status);
CREATE INDEX IF NOT EXISTS idx_cash_sessions_opened ON cash_sessions(opened_at DESC);

CREATE INDEX IF NOT EXISTS idx_cash_transactions_session ON cash_transactions(session_id);
CREATE INDEX IF NOT EXISTS idx_cash_transactions_type ON cash_transactions(transaction_type);
CREATE INDEX IF NOT EXISTS idx_cash_transactions_created ON cash_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cash_transactions_reference ON cash_transactions(reference_id) WHERE reference_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_cash_expenses_transaction ON cash_expenses(transaction_id);
CREATE INDEX IF NOT EXISTS idx_cash_expenses_category ON cash_expenses(expense_category);

CREATE INDEX IF NOT EXISTS idx_bank_deposits_transaction ON bank_deposits(transaction_id);
CREATE INDEX IF NOT EXISTS idx_bank_deposits_bank ON bank_deposits(bank_name);

CREATE INDEX IF NOT EXISTS idx_cash_diff_session ON cash_differences(session_id);

-- ============================================================================
-- 5. TRIGGER FUNCTIONS
-- ============================================================================

-- 5.1. Auto-generate session number
CREATE OR REPLACE FUNCTION fn_set_session_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.session_number IS NULL THEN
    NEW.session_number := 'CSH-' || TO_CHAR(NOW(), 'YY') || '-' || LPAD(NEXTVAL('seq_session_number')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_cash_sessions_before_insert_code ON cash_sessions;
CREATE TRIGGER trg_cash_sessions_before_insert_code
  BEFORE INSERT ON cash_sessions FOR EACH ROW
  EXECUTE FUNCTION fn_set_session_number();

-- 5.2. Updated_at triggers
DROP TRIGGER IF EXISTS trg_cash_registers_before_update ON cash_registers;
CREATE TRIGGER trg_cash_registers_before_update
  BEFORE UPDATE ON cash_registers FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

DROP TRIGGER IF EXISTS trg_cash_sessions_before_update ON cash_sessions;
CREATE TRIGGER trg_cash_sessions_before_update
  BEFORE UPDATE ON cash_sessions FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

-- ============================================================================
-- 6. ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE cash_registers ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_differences ENABLE ROW LEVEL SECURITY;

-- Cash Registers
DROP POLICY IF EXISTS cash_registers_select ON cash_registers;
CREATE POLICY cash_registers_select ON cash_registers FOR SELECT
  USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS cash_registers_insert ON cash_registers;
CREATE POLICY cash_registers_insert ON cash_registers FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS cash_registers_update ON cash_registers;
CREATE POLICY cash_registers_update ON cash_registers FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS cash_registers_delete ON cash_registers;
CREATE POLICY cash_registers_delete ON cash_registers FOR DELETE
  USING (authorize_role('admin'));

-- Cash Sessions
DROP POLICY IF EXISTS cash_sessions_select ON cash_sessions;
CREATE POLICY cash_sessions_select ON cash_sessions FOR SELECT
  USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS cash_sessions_insert ON cash_sessions;
CREATE POLICY cash_sessions_insert ON cash_sessions FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS cash_sessions_update ON cash_sessions;
CREATE POLICY cash_sessions_update ON cash_sessions FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS cash_sessions_delete ON cash_sessions;
CREATE POLICY cash_sessions_delete ON cash_sessions FOR DELETE
  USING (authorize_role('admin'));

-- Cash Transactions
DROP POLICY IF EXISTS cash_transactions_select ON cash_transactions;
CREATE POLICY cash_transactions_select ON cash_transactions FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS cash_transactions_insert ON cash_transactions;
CREATE POLICY cash_transactions_insert ON cash_transactions FOR INSERT
  WITH CHECK (authorize_role('manager'));

-- Cash Expenses
DROP POLICY IF EXISTS cash_expenses_select ON cash_expenses;
CREATE POLICY cash_expenses_select ON cash_expenses FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS cash_expenses_insert ON cash_expenses;
CREATE POLICY cash_expenses_insert ON cash_expenses FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS cash_expenses_update ON cash_expenses;
CREATE POLICY cash_expenses_update ON cash_expenses FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

-- Bank Deposits
DROP POLICY IF EXISTS bank_deposits_select ON bank_deposits;
CREATE POLICY bank_deposits_select ON bank_deposits FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS bank_deposits_insert ON bank_deposits;
CREATE POLICY bank_deposits_insert ON bank_deposits FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS bank_deposits_update ON bank_deposits;
CREATE POLICY bank_deposits_update ON bank_deposits FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

-- Cash Differences
DROP POLICY IF EXISTS cash_differences_select ON cash_differences;
CREATE POLICY cash_differences_select ON cash_differences FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS cash_differences_insert ON cash_differences;
CREATE POLICY cash_differences_insert ON cash_differences FOR INSERT
  WITH CHECK (authorize_role('manager'));
